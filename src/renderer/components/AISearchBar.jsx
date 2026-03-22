import { useState } from 'react';

// F017-F022
export default function AISearchBar({ onResults, onClear, aiActive, aiMessage }) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSearch(e) {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    try {
      const result = await window.api.searchFiles(query.trim());
      onResults(result);
    } catch (err) {
      onResults({ matchedPaths: [], message: `Error: ${err.message}` });
    } finally {
      setLoading(false);
    }
  }

  function handleClear() {
    setQuery('');
    onClear();
  }

  return (
    <div className="ai-search-section">
      <form className="ai-search-row" onSubmit={handleSearch}>
        <input
          className="ai-search-input"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask AI: find my tax documents from last year..."
        />
        <button className="ai-search-btn" type="submit" disabled={loading || !query.trim()}>
          {loading ? <span className="ai-spinner" /> : '✦ Search'}
        </button>
        {aiActive && (
          <button className="ai-clear-btn" type="button" onClick={handleClear}>
            Clear
          </button>
        )}
      </form>
      {/* F018 — show AI result message */}
      {aiMessage && (
        <div className="ai-result-row">
          <span>✦ {aiMessage}</span>
        </div>
      )}
    </div>
  );
}
