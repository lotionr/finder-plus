// TODO: Implement IPC handlers to bridge main process and renderer
// - Handle file indexing queries
// - Handle pin/unpin actions
// - Handle tag CRUD
// - Handle AI search requests

const { ipcMain } = require('electron');

function registerIpcHandlers(indexer, store) {
  // TODO: Implement handlers
  ipcMain.handle('files:getAll', async () => {
    return indexer.getFiles();
  });

  ipcMain.handle('files:pin', async (_, filePath) => {
    // TODO: implement pin logic
    console.log('[ipc] pin stub:', filePath);
  });

  ipcMain.handle('files:unpin', async (_, filePath) => {
    // TODO: implement unpin logic
    console.log('[ipc] unpin stub:', filePath);
  });

  ipcMain.handle('ai:search', async (_, query) => {
    // TODO: implement AI search
    console.log('[ipc] ai:search stub:', query);
    return { files: [], message: 'AI search not yet implemented' };
  });

  console.log('[ipc] IPC handlers registered (stubs)');
}

module.exports = { registerIpcHandlers };
