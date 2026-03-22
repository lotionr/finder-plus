// TODO: Implement file indexing using chokidar
// - Index ~/Downloads, ~/Desktop, ~/Documents on first launch
// - Watch for file changes and update index in real time
// - Persist index to electron-store

const chokidar = require('chokidar');
const path = require('path');
const os = require('os');

const DEFAULT_DIRS = [
  path.join(os.homedir(), 'Downloads'),
  path.join(os.homedir(), 'Desktop'),
  path.join(os.homedir(), 'Documents'),
];

class FileIndexer {
  constructor(store) {
    this.store = store;
    this.watcher = null;
  }

  // TODO: Implement full indexing logic
  start() {
    console.log('[indexer] FileIndexer started (stub)');
  }

  stop() {
    if (this.watcher) this.watcher.close();
  }

  getFiles() {
    return this.store.get('fileIndex', []);
  }
}

module.exports = { FileIndexer, DEFAULT_DIRS };
