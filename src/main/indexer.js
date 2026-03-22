import chokidar from 'chokidar';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const DEFAULT_DIRS = [
  path.join(os.homedir(), 'Downloads'),
  path.join(os.homedir(), 'Desktop'),
  path.join(os.homedir(), 'Documents'),
];

const EXT_TYPE_MAP = {
  '.pdf': 'pdf',
  '.doc': 'doc',
  '.docx': 'doc',
  '.xls': 'sheet',
  '.xlsx': 'sheet',
  '.jpg': 'image',
  '.jpeg': 'image',
  '.png': 'image',
  '.gif': 'image',
  '.webp': 'image',
  '.heic': 'image',
  '.zip': 'zip',
  '.tar': 'zip',
  '.gz': 'zip',
  '.rar': 'zip',
  '.mp3': 'audio',
  '.m4a': 'audio',
  '.wav': 'audio',
  '.aac': 'audio',
  '.mp4': 'video',
  '.mov': 'video',
  '.avi': 'video',
  '.dmg': 'disk',
  '.fig': 'figma',
};

function getFileType(ext) {
  return EXT_TYPE_MAP[ext.toLowerCase()] || 'other';
}

function buildFileEntry(filePath) {
  try {
    const stats = fs.statSync(filePath);
    if (!stats.isFile()) return null;
    const ext = path.extname(filePath);
    return {
      name: path.basename(filePath),
      path: filePath,
      size: stats.size,
      modified: stats.mtime.toISOString(),
      ext: ext.toLowerCase(),
      type: getFileType(ext),
    };
  } catch {
    return null;
  }
}

export class FileIndexer {
  constructor(store) {
    this.store = store;
    this.watcher = null;
    this.onChange = null;
    this._fileMap = new Map(); // path -> entry
    this._flushTimer = null;
    this._dirty = false;
  }

  _loadFromStore() {
    const saved = this.store.get('fileIndex', []);
    for (const entry of saved) {
      this._fileMap.set(entry.path, entry);
    }
  }

  // Debounced save + notify — batches rapid filesystem events (e.g. initial scan)
  _scheduleFlush() {
    this._dirty = true;
    if (this._flushTimer) return;
    this._flushTimer = setTimeout(() => {
      this._flushTimer = null;
      if (!this._dirty) return;
      this._dirty = false;
      this.store.set('fileIndex', Array.from(this._fileMap.values()));
      if (this.onChange) this.onChange(this.getFiles());
    }, 500); // batch all changes within 500ms
  }

  start(onChange) {
    this.onChange = onChange;
    // Load persisted index immediately so renderer has data on first render (F006)
    this._loadFromStore();

    const watchedDirs = this.store.get('watchedDirs', DEFAULT_DIRS);

    this.watcher = chokidar.watch(watchedDirs, {
      depth: 3,
      ignoreInitial: false,
      persistent: true,
      ignorePermissionErrors: true,
    });

    this.watcher.on('add', (filePath) => {
      const entry = buildFileEntry(filePath);
      if (entry) {
        this._fileMap.set(filePath, entry);
        this._scheduleFlush();
      }
    });

    this.watcher.on('change', (filePath) => {
      const entry = buildFileEntry(filePath);
      if (entry) {
        this._fileMap.set(filePath, entry);
        this._scheduleFlush();
      }
    });

    this.watcher.on('unlink', (filePath) => {
      if (this._fileMap.has(filePath)) {
        this._fileMap.delete(filePath);
        this._scheduleFlush();
      }
    });

    this.watcher.on('error', (err) => {
      console.warn('[indexer] watcher error:', err.message);
    });

    console.log('[indexer] FileIndexer started, watching:', watchedDirs);
  }

  addWatchedDir(dir) {
    if (this.watcher) {
      this.watcher.add(dir);
    }
  }

  stop() {
    if (this._flushTimer) {
      clearTimeout(this._flushTimer);
      this._flushTimer = null;
    }
    if (this.watcher) {
      this.watcher.close();
      this.watcher = null;
    }
  }

  getFiles() {
    return Array.from(this._fileMap.values());
  }
}

export { DEFAULT_DIRS };
