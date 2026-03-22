// F027/F028/F029 — Preferences modal panel
import { useState, useEffect } from 'react';

export default function PreferencesWindow({ onClose }) {
  const [watchedDirs, setWatchedDirs] = useState([]);
  const [apiKey, setApiKey] = useState('');
  const [apiKeySaved, setApiKeySaved] = useState(false);
  const [dirSaved, setDirSaved] = useState(false);

  useEffect(() => {
    // Load current watched dirs
    window.api.getWatchedDirs().then(setWatchedDirs).catch(() => {});
    // Load masked API key placeholder
    window.api.getApiKey().then((key) => {
      if (key) setApiKey(key);
    }).catch(() => {});
  }, []);

  async function handleAddDir() {
    try {
      const dir = await window.api.pickDir();
      if (!dir) return;
      const updated = await window.api.addWatchedDir(dir);
      setWatchedDirs(updated);
      setDirSaved(true);
      setTimeout(() => setDirSaved(false), 2000);
    } catch (err) {
      console.error('[prefs] add dir error:', err);
    }
  }

  async function handleSaveApiKey() {
    try {
      await window.api.setApiKey(apiKey.trim());
      setApiKeySaved(true);
      setTimeout(() => setApiKeySaved(false), 2000);
    } catch (err) {
      console.error('[prefs] save api key error:', err);
    }
  }

  return (
    <div className="prefs-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="prefs-panel">
        <div className="prefs-title">Preferences</div>

        {/* F027 — watched folders */}
        <div>
          <div className="prefs-section-title">Watched Folders</div>
          <div className="prefs-dir-list">
            {watchedDirs.map((d) => (
              <div key={d} className="prefs-dir-row">
                <span className="prefs-dir-path">{d}</span>
              </div>
            ))}
          </div>
          <button className="prefs-add-btn" onClick={handleAddDir}>
            + Add Folder
          </button>
          {dirSaved && <div className="success-notice" style={{ marginTop: 6 }}>Folder added!</div>}
        </div>

        {/* F028 — API key input */}
        <div>
          <div className="prefs-section-title">Anthropic API Key</div>
          <input
            className="prefs-api-input"
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-ant-..."
          />
          <div className="prefs-notice">
            F029: Your API key is stored securely in the macOS Keychain, not in any config file.
          </div>
          <button className="prefs-save-btn" onClick={handleSaveApiKey} style={{ marginTop: 10 }}>
            Save API Key
          </button>
          {apiKeySaved && <div className="success-notice" style={{ marginTop: 6 }}>Saved to Keychain!</div>}
        </div>

        <button className="prefs-close-btn" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
