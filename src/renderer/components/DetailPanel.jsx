// F011/F012/F023/F024/F025/F026 — file detail panel
import { useState } from 'react';

function formatSize(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`;
}

function formatDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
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

export default function DetailPanel({ file, onClose, tags, onTagsChange }) {
  const [newTag, setNewTag] = useState('');
  const [aiSummary, setAiSummary] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!file) return null;

  const fileTags = tags?.[file.path] || [];

  async function handleAddTag(e) {
    e.preventDefault();
    const t = newTag.trim();
    if (!t || fileTags.includes(t)) { setNewTag(''); return; }
    const updated = [...fileTags, t];
    await window.api.tagFile(file.path, updated);
    onTagsChange(file.path, updated);
    setNewTag('');
  }

  async function handleRemoveTag(tag) {
    const updated = fileTags.filter((t) => t !== tag);
    await window.api.tagFile(file.path, updated);
    onTagsChange(file.path, updated);
  }

  async function handleCopyPath() {
    await navigator.clipboard.writeText(file.path);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  // F023 — AI summarize
  async function handleAiSummarize() {
    setAiLoading(true);
    setAiSummary('');
    try {
      const result = await window.api.searchFiles(
        `Describe this file in one sentence based on its name, type, size, and date: name="${file.name}", type="${file.type}", size=${file.size} bytes, modified="${file.modified}". Respond with only a plain JSON {"paths":[],"message":"<one sentence summary>"}`
      );
      setAiSummary(result.message || 'No summary available.');
    } catch (err) {
      setAiSummary(`Error: ${err.message}`);
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <div className="detail-panel">
      <button className="detail-close" onClick={onClose}>×</button>

      {/* File icon */}
      <div className={`detail-file-icon file-icon type-${file.type || 'other'}`}>
        {TYPE_ICONS[file.type] || '···'}
      </div>

      {/* F011 — name */}
      <div className="detail-name">{file.name}</div>

      {/* F011 — metadata */}
      <div className="detail-meta">
        <div className="detail-meta-row">
          <span className="detail-meta-label">Size</span>
          <span>{formatSize(file.size)}</span>
        </div>
        <div className="detail-meta-row">
          <span className="detail-meta-label">Type</span>
          <span>{file.type || 'other'}</span>
        </div>
        <div className="detail-meta-row">
          <span className="detail-meta-label">Modified</span>
          <span>{formatDate(file.modified)}</span>
        </div>
        <div style={{ marginTop: 4, wordBreak: 'break-all', color: 'rgba(255,255,255,0.35)', fontSize: '10px' }}>
          {file.path}
        </div>
      </div>

      {/* F012 — quick actions */}
      <div className="detail-actions">
        <div className="detail-section-title">Actions</div>
        <button className="detail-action-btn" onClick={() => window.api.openFile(file.path)}>
          Open in Finder
        </button>
        <button className="detail-action-btn" onClick={handleCopyPath}>
          {copied ? '✓ Copied!' : 'Copy Path'}
        </button>
        <button className="detail-action-btn" onClick={() => window.api.revealFile(file.path)}>
          Reveal in Finder
        </button>
        {/* F023 — AI summarize */}
        <button className="detail-action-btn ai-btn" onClick={handleAiSummarize} disabled={aiLoading}>
          {aiLoading ? '⏳ Summarizing...' : '✦ AI Summarize'}
        </button>
        {aiSummary && (
          <div className="ai-summary-box">{aiSummary}</div>
        )}
      </div>

      {/* F024/F025/F026 — tags */}
      <div>
        <div className="detail-section-title">Tags</div>
        <div className="tag-list">
          {fileTags.map((t) => (
            <span key={t} className="tag-chip-removable">
              {t}
              <button className="tag-remove-btn" onClick={() => handleRemoveTag(t)}>×</button>
            </span>
          ))}
        </div>
        <form onSubmit={handleAddTag}>
          <input
            className="tag-add-input"
            type="text"
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            placeholder="Add tag and press Enter..."
          />
        </form>
      </div>
    </div>
  );
}
