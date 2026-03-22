// TODO: Implement file detail panel (right side)
// - Show: name, size, full path, modified date, tags
// - Actions: Open in Finder, Copy Path, Reveal in Finder, AI Summarize
// - Add/remove tags
export default function DetailPanel({ file, onClose }) {
  if (!file) return null;
  return (
    <div className="detail-panel">
      <button onClick={onClose}>×</button>
      <h3>{file.name}</h3>
      <p>Path: {file.path}</p>
      {/* TODO: add all detail fields and actions */}
    </div>
  );
}
