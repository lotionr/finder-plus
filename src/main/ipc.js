import { ipcMain, shell, dialog } from 'electron';
import { searchWithClaude } from './ai.js';

let _keytar = null;
async function getKeytar() {
  if (!_keytar) {
    // keytar is CommonJS
    const { createRequire } = await import('node:module');
    const require = createRequire(import.meta.url);
    _keytar = require('keytar');
  }
  return _keytar;
}

export function registerIpcHandlers(indexer, store) {
  // F004/F006 — get all indexed files
  ipcMain.handle('files:getAll', async () => {
    return indexer.getFiles();
  });

  // F017-F022 — AI search
  ipcMain.handle('files:search', async (_, query) => {
    const keytar = await getKeytar();
    const apiKey = await keytar.getPassword('finder-plus', 'api-key');
    const files = indexer.getFiles();
    return searchWithClaude(query, files, apiKey);
  });

  // F012 — open file
  ipcMain.handle('files:open', async (_, filePath) => {
    return shell.openPath(filePath);
  });

  // F012 — reveal in Finder
  ipcMain.handle('files:reveal', async (_, filePath) => {
    shell.showItemInFolder(filePath);
  });

  // F013/F014 — pin/unpin
  ipcMain.handle('files:pin', async (_, filePath, pinned) => {
    let pins = store.get('pinnedFiles', []);
    if (pinned) {
      if (!pins.includes(filePath)) pins.push(filePath);
    } else {
      pins = pins.filter((p) => p !== filePath);
    }
    store.set('pinnedFiles', pins);
    return pins;
  });

  // F024/F025/F026 — tag files
  ipcMain.handle('files:tag', async (_, filePath, tags) => {
    const tagsMap = store.get('tags', {});
    tagsMap[filePath] = tags;
    store.set('tags', tagsMap);
    return tagsMap;
  });

  // F027 — get watched dirs
  ipcMain.handle('prefs:getWatchedDirs', async () => {
    return store.get('watchedDirs', []);
  });

  // F027 — add watched dir
  ipcMain.handle('prefs:addWatchedDir', async (_, dir) => {
    const dirs = store.get('watchedDirs', []);
    if (!dirs.includes(dir)) {
      dirs.push(dir);
      store.set('watchedDirs', dirs);
      indexer.addWatchedDir(dir);
    }
    return dirs;
  });

  // F027 — open dir picker dialog
  ipcMain.handle('prefs:pickDir', async (event) => {
    const { BrowserWindow } = await import('electron');
    const win = BrowserWindow.fromWebContents(event.sender);
    const result = await dialog.showOpenDialog(win, {
      properties: ['openDirectory'],
    });
    if (result.canceled || result.filePaths.length === 0) return null;
    return result.filePaths[0];
  });

  // F028/F029 — API key (stored securely in keychain)
  ipcMain.handle('prefs:setApiKey', async (_, key) => {
    const keytar = await getKeytar();
    await keytar.setPassword('finder-plus', 'api-key', key);
    return true;
  });

  ipcMain.handle('prefs:getApiKey', async () => {
    const keytar = await getKeytar();
    return keytar.getPassword('finder-plus', 'api-key');
  });

  console.log('[ipc] IPC handlers registered');
}
