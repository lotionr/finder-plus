// Preload script — exposes safe IPC bridge to renderer
import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('api', {
  // File operations
  getFiles: () => ipcRenderer.invoke('files:getAll'),
  searchFiles: (query) => ipcRenderer.invoke('files:search', query),
  openFile: (filePath) => ipcRenderer.invoke('files:open', filePath),
  revealFile: (filePath) => ipcRenderer.invoke('files:reveal', filePath),
  pinFile: (filePath, pinned) => ipcRenderer.invoke('files:pin', filePath, pinned),
  tagFile: (filePath, tags) => ipcRenderer.invoke('files:tag', filePath, tags),

  // Preferences
  getWatchedDirs: () => ipcRenderer.invoke('prefs:getWatchedDirs'),
  addWatchedDir: (dir) => ipcRenderer.invoke('prefs:addWatchedDir', dir),
  pickDir: () => ipcRenderer.invoke('prefs:pickDir'),
  setApiKey: (key) => ipcRenderer.invoke('prefs:setApiKey', key),
  getApiKey: () => ipcRenderer.invoke('prefs:getApiKey'),

  // Real-time file updates (F005)
  onFilesUpdated: (cb) => ipcRenderer.on('files:updated', (_, files) => cb(files)),

  // Store reads
  getPinnedFiles: () => ipcRenderer.invoke('store:getPinnedFiles'),
  getTags: () => ipcRenderer.invoke('store:getTags'),

  // Open preferences from tray menu (F003)
  onOpenPreferences: (cb) => ipcRenderer.on('open:preferences', () => cb()),
});
