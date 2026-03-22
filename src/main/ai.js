import Anthropic from '@anthropic-ai/sdk';

export async function searchWithClaude(query, fileIndex, apiKey) {
  if (!apiKey) {
    return {
      matchedPaths: [],
      message: 'Add your Anthropic API key in Preferences to use AI search.',
    };
  }

  try {
    const client = new Anthropic({ apiKey });

    // Limit to 500 files to avoid token overflow
    const fileSummary = fileIndex
      .slice(0, 500)
      .map((f) => `${f.name} | ${f.path} | ${f.type} | ${f.size} | ${f.modified}`)
      .join('\n');

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `You are a file search assistant. Given a list of files and a natural language query, return a JSON object with two fields: "paths" (array of matching file paths, most relevant first) and "message" (one sentence explaining the results).

Files:
${fileSummary}

Query: "${query}"

Respond with ONLY valid JSON, no markdown.`,
        },
      ],
    });

    const result = JSON.parse(response.content[0].text);
    return {
      matchedPaths: result.paths || [],
      message: result.message || '',
    };
  } catch (err) {
    console.error('[ai] searchWithClaude error:', err.message);
    return {
      matchedPaths: [],
      message: `AI search error: ${err.message}`,
    };
  }
}
