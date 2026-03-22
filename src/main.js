import { app, BrowserWindow } from 'electron';
// TODO: F002 — import globalShortcut when implementing hotkey
import path from 'node:path';
import started from 'electron-squirrel-startup';

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
  app.quit();
}

// TODO: Import real modules once implemented
// import store from './main/store.js';
// import { FileIndexer } from './main/indexer.js';
// import { registerIpcHandlers } from './main/ipc.js';

let mainWindow;
// let tray;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 620,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    title: 'Finder+',
    // TODO: F035 — add vibrancy: 'under-window' for frosted glass effect
  });

  // Vite template uses these constants (injected by @electron-forge/plugin-vite)
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  // TODO: F002 — register global hotkey Cmd+Shift+Space using globalShortcut
  // TODO: F003 — create menu bar Tray icon

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
