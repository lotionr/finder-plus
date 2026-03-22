// TODO: Implement AI-powered natural language search bar
// - Text input with placeholder "Search your files with AI..."
// - On submit, call ipcRenderer.invoke('ai:search', query)
// - Show loading state while waiting
// - Display result message from Claude
export default function AISearchBar({ onResults }) {
  return (
    <div className="ai-search-bar">
      <input
        type="text"
        placeholder="Search your files with AI... (e.g. 'find my tax documents')"
        disabled
      />
      {/* TODO: implement submit and loading state */}
    </div>
  );
}
