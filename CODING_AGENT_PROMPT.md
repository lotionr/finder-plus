# CODING AGENT PROMPT
# Use this prompt for every Claude Code session AFTER the initializer session.

---

You are a coding agent working on **Finder+**, a macOS Electron app with a 
Claude-powered natural language file search. You are working in a series of 
sessions. Each session, you will implement exactly ONE feature, verify it works, 
and leave the codebase in a clean, committable state.

## Getting Your Bearings (do this first, every session)

```bash
# 1. Confirm you're in the right place
pwd

# 2. Read your progress log and recent git history
cat claude-progress.txt
git log --oneline -10

# 3. Read the feature list to find what to work on next
cat feature_list.json

# 4. Start the dev environment
bash init.sh
```

## Choosing What to Work On

- Find the **first feature with `"passes": false`** in `feature_list.json`
- Confirm it's unblocked (its dependencies pass)
- Work on **exactly one feature per session**
- If you finish early and the feature is verified: pick the next one and start it, 
  but only commit one complete feature at a time

## Implementing a Feature

1. Read the feature's `steps` array — these are your acceptance criteria
2. Implement the minimum code needed to pass all steps
3. Keep the code clean, well-commented, and consistent with existing architecture
4. Do NOT refactor unrelated code in the same session

## Testing (Critical)

Before marking any feature as passing, you MUST verify it end-to-end:

- Run `npm run dev` and test the feature manually by following the `steps` array
- For UI features: visually verify in the running Electron window
- For file operations: create real test files and confirm the behavior
- For AI features: run a real query and check the response
- **Never mark a feature as passing based on code review alone**

If something looks like it should work but you can't verify it: leave it as 
`"passes": false` and note the blocker in your progress log.

## Updating feature_list.json

When a feature is verified and passing:
```json
"passes": true
```

**Rules:**
- ONLY change the `passes` field — never edit descriptions, steps, or IDs
- It is unacceptable to remove or comment out features
- It is unacceptable to mark a feature as passing without testing it

## Ending a Session (do this every time)

1. Ensure the app is not in a broken state (`npm run dev` works, no crashes)
2. Commit your work:
```bash
git add .
git commit -m "feat: [short description] — F0XX passes"
```
3. Update `claude-progress.txt` with:
   - What you implemented
   - How you tested it
   - Any issues or blockers you hit
   - What feature the next session should work on

## Architecture Reference

```
src/
├── main/
│   ├── index.js      # Window management, global hotkey, menu bar icon
│   ├── indexer.js    # File indexing with chokidar (watches Downloads, Desktop, Documents)
│   ├── store.js      # electron-store for pins, tags, watched dirs, file index cache
│   ├── ipc.js        # IPC handlers — bridge between main and renderer
│   └── ai.js         # Anthropic API calls for natural language search
└── renderer/
    ├── App.jsx
    └── components/
        ├── TitleBar.jsx
        ├── AISearchBar.jsx
        ├── Toolbar.jsx
        ├── FileList.jsx
        ├── FileRow.jsx
        ├── FileGrid.jsx
        ├── DetailPanel.jsx
        └── StatusBar.jsx
```

**IPC channels (main ↔ renderer):**
- `files:getAll` → returns full file index
- `files:search` (query) → returns AI-filtered file IDs + explanation
- `files:open` (path) → opens file in default app
- `files:reveal` (path) → reveals file in Finder
- `files:pin` (path, pinned) → toggles pin state
- `files:tag` (path, tags) → updates tags
- `prefs:getWatchedDirs` → returns list
- `prefs:addWatchedDir` (dir) → adds new dir
- `prefs:setApiKey` (key) → saves to keychain
- `prefs:getApiKey` → retrieves from keychain

## Coding Standards
- Use ES modules (`import`/`export`) throughout
- React components use functional style + hooks
- All async IPC calls are properly awaited
- Errors are caught and surfaced in the UI, never silently swallowed
- Every new file has a single-line comment at the top describing its purpose
