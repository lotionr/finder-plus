import Store from 'electron-store';
import path from 'node:path';
import os from 'node:os';

const store = new Store({
  defaults: {
    fileIndex: [],
    pinnedFiles: [],
    tags: {},
    watchedDirs: [
      path.join(os.homedir(), 'Downloads'),
      path.join(os.homedir(), 'Desktop'),
      path.join(os.homedir(), 'Documents'),
    ],
    settings: {},
  },
});

export default store;
