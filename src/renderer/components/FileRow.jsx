// F007/F008/F013 — file row with icon, metadata, pin
function formatSize(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`;
}

function formatDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return '';
  }
}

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

export default function FileRow({ file, selected, onSelect, onPin, pinned, tags }) {
  const fileTags = tags?.[file.path] || [];

  return (
    <div
      className={`file-row ${selected ? 'selected' : ''}`}
      onClick={() => onSelect(file)}
    >
      {/* F008 — color-coded icon */}
      <div className={`file-icon type-${file.type || 'other'}`}>
        {TYPE_ICONS[file.type] || '···'}
      </div>

      <div className="file-info">
        {/* F007 — name */}
        <div className="file-name">{file.name}</div>
        {/* F007 — size, path, modified */}
        <div className="file-meta">
          <span>{formatSize(file.size)}</span>
          <span>{file.path}</span>
          <span>{formatDate(file.modified)}</span>
        </div>
        {fileTags.length > 0 && (
          <div className="file-tags">
            {fileTags.map((t) => (
              <span key={t} className="tag-chip">{t}</span>
            ))}
          </div>
        )}
      </div>

      {/* F013 — pin button */}
      <button
        className={`pin-btn ${pinned ? 'pinned' : ''}`}
        title={pinned ? 'Unpin' : 'Pin'}
        onClick={(e) => {
          e.stopPropagation();
          onPin(file.path, !pinned);
        }}
      >
        {pinned ? '📌' : '📍'}
      </button>
    </div>
  );
}
