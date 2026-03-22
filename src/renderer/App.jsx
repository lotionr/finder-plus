import { useState, useEffect, useRef, useCallback } from 'react';
import TitleBar from './components/TitleBar';
import AISearchBar from './components/AISearchBar';
import Toolbar from './components/Toolbar';
import FileList from './components/FileList';
import FileGrid from './components/FileGrid';
import DetailPanel from './components/DetailPanel';
import StatusBar from './components/StatusBar';
import PreferencesWindow from './components/PreferencesWindow';
import './styles/app.css';

export default function App() {
  // Core state
  const [files, setFiles] = useState([]);
  const [pinnedFiles, setPinnedFiles] = useState([]); // array of paths
  const [tags, setTags] = useState({}); // { path: [tag, ...] }

  // UI state
  const [activeTab, setActiveTab] = useState('All Files');
  const [view, setView] = useState('list');
  const [selectedFile, setSelectedFile] = useState(null);
  const [quickFilter, setQuickFilter] = useState('');

  // AI state
  const [aiMatchedPaths, setAiMatchedPaths] = useState(null); // null = not active
  const [aiMessage, setAiMessage] = useState('');

  // Preferences
  const [showPrefs, setShowPrefs] = useState(false);

  // Loading
  const [loading, setLoading] = useState(true);

  const filterRef = useRef(null);

  // Load data on mount
  useEffect(() => {
    async function loadInitialData() {
      try {
        const [allFiles, pins, tagsMap] = await Promise.all([
          window.api.getFiles(),
          window.api.getPinnedFiles ? window.api.getPinnedFiles() : Promise.resolve([]),
          window.api.getTags ? window.api.getTags() : Promise.resolve({}),
        ]);
        setFiles(allFiles || []);
        setPinnedFiles(pins || []);
        setTags(tagsMap || {});
      } catch (err) {
        console.error('[app] failed to load initial data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadInitialData();

    // F005 — real-time file updates
    if (window.api.onFilesUpdated) {
      window.api.onFilesUpdated((updatedFiles) => {
        setFiles(updatedFiles || []);
      });
    }

    // Listen for "open:preferences" from main process (tray menu)
    if (window.api.onOpenPreferences) {
      window.api.onOpenPreferences(() => setShowPrefs(true));
    }
  }, []);

  // F033 — Cmd+F focuses filter, F034 — Escape closes window
  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'f') {
        e.preventDefault();
        filterRef.current?.focus();
      }
      if (e.key === 'Escape') {
        if (showPrefs) {
          setShowPrefs(false);
          return;
        }
        if (selectedFile) {
          setSelectedFile(null);
          return;
        }
        // F034 — hide window via IPC is handled by the global hotkey in main
        // But we can also close via window.close() which will hide on macOS
        window.close?.();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [showPrefs, selectedFile]);

  // Compute displayed files
  const displayedFiles = useCallback(() => {
    let result = files;

    // Tab filter (F009)
    const now = Date.now();
    const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
    if (activeTab === 'Recent') {
      result = result.filter((f) => f.modified && new Date(f.modified).getTime() > sevenDaysAgo);
    } else if (activeTab === 'Pinned') {
      result = result.filter((f) => pinnedFiles.includes(f.path));
    } else if (activeTab === 'Downloads') {
      result = result.filter((f) => f.path && f.path.includes('/Downloads/'));
    }

    // AI filter (F017-F022)
    if (aiMatchedPaths !== null) {
      result = result.filter((f) => aiMatchedPaths.includes(f.path));
    }

    // Quick filter — name or tags (F015/F016)
    if (quickFilter.trim()) {
      const q = quickFilter.trim().toLowerCase();
      result = result.filter((f) => {
        if (f.name && f.name.toLowerCase().includes(q)) return true;
        const fileTags = tags?.[f.path] || [];
        if (fileTags.some((t) => t.toLowerCase().includes(q))) return true;
        return false;
      });
    }

    return result;
  }, [files, activeTab, pinnedFiles, aiMatchedPaths, quickFilter, tags]);

  const shown = displayedFiles();
  const aiActive = aiMatchedPaths !== null;

  // F013 — pin/unpin
  async function handlePin(filePath, pinned) {
    const updated = await window.api.pinFile(filePath, pinned);
    if (Array.isArray(updated)) {
      setPinnedFiles(updated);
    } else {
      setPinnedFiles((prev) => pinned ? [...prev, filePath] : prev.filter((p) => p !== filePath));
    }
  }

  // F024/F026 — update tags locally
  function handleTagsChange(filePath, newTags) {
    setTags((prev) => ({ ...prev, [filePath]: newTags }));
  }

  // AI search results (F017-F022)
  function handleAiResults(result) {
    setAiMatchedPaths(result.matchedPaths || []);
    setAiMessage(result.message || '');
  }

  function handleAiClear() {
    setAiMatchedPaths(null);
    setAiMessage('');
  }

  return (
    <div id="app-root" style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      {/* F035 — transparent background uses CSS + vibrancy from main.js */}
      <TitleBar />

      {/* F017-F022 — AI search */}
      <AISearchBar
        onResults={handleAiResults}
        onClear={handleAiClear}
        aiActive={aiActive}
        aiMessage={aiMessage}
      />

      {/* F009/F010/F015 — toolbar + quick filter */}
      <Toolbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        view={view}
        onViewChange={setView}
        quickFilter={quickFilter}
        onQuickFilterChange={setQuickFilter}
        filterRef={filterRef}
      />

      {/* Main area */}
      <div className="main-area">
        {/* F030 — loading / empty state */}
        {loading ? (
          <div className="file-list-container">
            <div className="empty-state">
              <div className="empty-icon">🔍</div>
              <div>Indexing your files...</div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.2)' }}>
                Scanning Downloads, Desktop, and Documents
              </div>
            </div>
          </div>
        ) : view === 'grid' ? (
          <FileGrid
            files={shown}
            onFileClick={setSelectedFile}
            selectedFile={selectedFile}
          />
        ) : (
          <FileList
            files={shown}
            onFileClick={setSelectedFile}
            selectedFile={selectedFile}
            onPin={handlePin}
            pinnedFiles={pinnedFiles}
            tags={tags}
          />
        )}

        {/* F011/F012/F023/F024/F025/F026 — detail panel */}
        {selectedFile && (
          <DetailPanel
            file={selectedFile}
            onClose={() => setSelectedFile(null)}
            tags={tags}
            onTagsChange={handleTagsChange}
          />
        )}
      </div>

      {/* F032 — status bar */}
      <StatusBar fileCount={shown.length} aiActive={aiActive} />

      {/* F027/F028/F029 — preferences */}
      {showPrefs && <PreferencesWindow onClose={() => setShowPrefs(false)} />}
    </div>
  );
}
