import { app, BrowserWindow, globalShortcut, Tray, Menu, nativeImage } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import started from 'electron-squirrel-startup';

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
  app.quit();
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let mainWindow;
let tray;

// F003 — Small 16x16 template PNG (dark circle) encoded as base64
// This is a valid minimal 16x16 black square PNG
const TRAY_ICON_B64 =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAH0lEQVQ4T2NkYGD4z8BQDwMNAAIIAY0GKRikYBgCAAAIAAFpkHnRAAAAAElFTkSuQmCC';

async function createWindow() {
  const { default: store } = await import('./main/store.js');
  const { FileIndexer } = await import('./main/indexer.js');
  const { registerIpcHandlers } = await import('./main/ipc.js');

  const indexer = new FileIndexer(store);

  // Register extra store IPC handlers
  const { ipcMain } = await import('electron');
  ipcMain.handle('store:getPinnedFiles', () => store.get('pinnedFiles', []));
  ipcMain.handle('store:getTags', () => store.get('tags', {}));

  registerIpcHandlers(indexer, store);

  mainWindow = new BrowserWindow({
    width: 900,
    height: 620,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    title: 'Finder+',
    vibrancy: 'under-window', // F035 frosted glass
    visualEffectState: 'active',
    backgroundColor: '#00000000',
    titleBarStyle: 'hiddenInset',
  });

  // Vite template uses these constants (injected by @electron-forge/plugin-vite)
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`));
  }

  // Intercept close to hide instead (keeps app alive in tray — F034)
  mainWindow.on('close', (e) => {
    if (!app.isQuitting) {
      e.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Start indexer — sends real-time updates to renderer (F005)
  indexer.start((updatedFiles) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('files:updated', updatedFiles);
    }
  });

  return { store, indexer };
}

function createTray() {
  // F003 — menu bar tray icon using embedded base64 PNG
  const icon = nativeImage.createFromDataURL(TRAY_ICON_B64);
  icon.setTemplateImage(true); // adapts to light/dark menu bar
  tray = new Tray(icon);

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Open Finder+',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
        }
      },
    },
    {
      label: 'Preferences',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
          mainWindow.webContents.send('open:preferences');
        }
      },
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => app.quit(),
    },
  ]);

  tray.setToolTip('Finder+');
  tray.setContextMenu(contextMenu);
  tray.on('click', () => {
    if (!mainWindow) return;
    if (mainWindow.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow.show();
      mainWindow.focus();
    }
  });
}

app.whenReady().then(async () => {
  await createWindow();

  // F002 — global hotkey Cmd+Shift+Space to toggle show/hide
  globalShortcut.register('CommandOrControl+Shift+Space', () => {
    if (!mainWindow) return;
    if (mainWindow.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow.show();
      mainWindow.focus();
    }
  });

  // F003 — tray icon (gracefully handle any error)
  try {
    createTray();
  } catch (e) {
    console.warn('[tray] Could not create tray icon:', e.message);
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', () => {
  app.isQuitting = true;
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});
