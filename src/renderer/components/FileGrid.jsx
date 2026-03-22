// TODO: Implement grid view for files with larger icons
export default function FileGrid({ files = [], onFileClick }) {
  return (
    <div className="file-grid">
      {files.map(f => (
        <div key={f.path || f.id} className="file-grid-item" onClick={() => onFileClick?.(f)}>
          {f.name}
        </div>
      ))}
    </div>
  );
}
