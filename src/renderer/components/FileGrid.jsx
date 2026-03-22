// F010 — grid view with larger icons
const TYPE_ICONS = {
  pdf: 'PDF',
  image: 'IMG',
  doc: 'DOC',
  sheet: 'XLS',
  zip: 'ZIP',
  audio: '♫',
  video: '▶',
  disk: 'DMG',
  figma: 'FIG',
  other: '···',
};

export default function FileGrid({ files = [], onFileClick, selectedFile }) {
  if (files.length === 0) {
    return (
      <div className="file-list-container">
        <div className="empty-state">
          <div className="empty-icon">📂</div>
          <div>No files found</div>
        </div>
      </div>
    );
  }

  return (
    <div className="file-list-container">
      <div className="file-grid">
        {files.map((f) => (
          <div
            key={f.path}
            className={`file-grid-item ${selectedFile?.path === f.path ? 'selected' : ''}`}
            onClick={() => onFileClick(f)}
          >
            <div className={`grid-icon file-icon type-${f.type || 'other'}`}>
              {TYPE_ICONS[f.type] || '···'}
            </div>
            <div className="grid-name">{f.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
