// TODO: Implement persistent storage with electron-store
// - Store file index, pinned files, tags, watched directories, and settings

const Store = require('electron-store');

const store = new Store({
  defaults: {
    fileIndex: [],
    pinnedFiles: [],
    tags: {},
    watchedDirs: [],
    settings: {
      apiKey: null,
    },
  },
});

module.exports = store;
