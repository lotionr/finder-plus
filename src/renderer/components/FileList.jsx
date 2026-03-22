// TODO: Implement scrollable file list showing all indexed files
// - Each row: icon, name, size, path, modified date
// - Click to open detail panel
// - Hover to show pin button
export default function FileList({ files = [], onFileClick }) {
  if (files.length === 0) {
    return <div className="empty-state">No files indexed yet. Loading...</div>;
  }
  return (
    <ul className="file-list">
      {files.map(f => (
        <li key={f.path || f.id} onClick={() => onFileClick?.(f)}>
          {f.name}
        </li>
      ))}
    </ul>
  );
}
