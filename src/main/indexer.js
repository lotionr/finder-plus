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
  }

  _loadFromStore() {
    const saved = this.store.get('fileIndex', []);
    for (const entry of saved) {
      this._fileMap.set(entry.path, entry);
    }
  }

  _saveToStore() {
    this.store.set('fileIndex', Array.from(this._fileMap.values()));
  }

  _notify() {
    const files = this.getFiles();
    if (this.onChange) this.onChange(files);
  }

  start(onChange) {
    this.onChange = onChange;
    // Load persisted index immediately (F006)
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
        this._saveToStore();
        this._notify();
      }
    });

    this.watcher.on('change', (filePath) => {
      const entry = buildFileEntry(filePath);
      if (entry) {
        this._fileMap.set(filePath, entry);
        this._saveToStore();
        this._notify();
      }
    });

    this.watcher.on('unlink', (filePath) => {
      if (this._fileMap.has(filePath)) {
        this._fileMap.delete(filePath);
        this._saveToStore();
        this._notify();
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
