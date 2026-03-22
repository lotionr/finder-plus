// TODO: Implement Claude API integration for natural language file search
// - Accept a query string and file index
// - Send to Claude claude-sonnet-4-20250514 with structured prompt
// - Return list of matching file paths + explanation message

const Anthropic = require('@anthropic-ai/sdk');

async function searchWithClaude(query, fileIndex, apiKey) {
  // TODO: implement real AI search
  console.log('[ai] searchWithClaude stub — query:', query);
  return {
    matchedPaths: [],
    message: 'AI search not yet implemented. Add your API key in Preferences.',
  };
}

module.exports = { searchWithClaude };
