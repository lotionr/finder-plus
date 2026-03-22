// F007/F008/F013/F015/F030/F031 — scrollable file list
import FileRow from './FileRow';

export default function FileList({ files = [], onFileClick, selectedFile, onPin, pinnedFiles = [], tags = {} }) {
  if (files.length === 0) {
    return (
      <div className="file-list-container">
        <div className="empty-state">
          <div className="empty-icon">📂</div>
          <div>No files found</div>
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.2)' }}>
            Try a different filter or wait for indexing to complete
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="file-list-container">
      {files.map((f) => (
        <FileRow
          key={f.path}
          file={f}
          selected={selectedFile?.path === f.path}
          onSelect={onFileClick}
          onPin={onPin}
          pinned={pinnedFiles.includes(f.path)}
          tags={tags}
        />
      ))}
    </div>
  );
}
