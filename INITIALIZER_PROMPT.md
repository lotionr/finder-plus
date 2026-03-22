# INITIALIZER AGENT PROMPT
# Use this prompt for the very first Claude Code session only.
# After this session, switch to CODING_AGENT_PROMPT.md for all subsequent sessions.

---

You are setting up a new software project called **Finder+** from scratch. 
Your job is NOT to implement features — it is to lay a clean foundation so that 
future coding agents can make incremental progress session by session.

## Project Summary

Finder+ is a **macOS Electron app** that replaces the default Finder experience 
with a smarter, more visual file browser. Its killer feature is a **Claude-powered 
natural language search bar** where users can type things like "find my tax documents 
from last year" and get relevant files back instantly.

Target user: People who don't organize files into folders and struggle to find things.

## Your Tasks (do these in order)

### 1. Read existing scaffolding
- Read `claude-progress.txt` to understand what's already done
- Read `feature_list.json` to understand all 35 features you need to build

### 2. Initialize the git repo
```bash
git init
git add .
git commit -m "chore: initial scaffolding — harness files added"
```

### 3. Scaffold the Electron + React project
Set up the full project using `electron-forge` with the Vite + React template:
```bash
npm init electron-app@latest . -- --template=vite-with-react
```
Then install required dependencies:
```bash
npm install @anthropic-ai/sdk electron-store chokidar keytar
npm install --save-dev eslint
```

Create the full directory structure as described in `claude-progress.txt`:
- `src/main/index.js` — Main process entry
- `src/main/indexer.js` — File indexer stub
- `src/main/store.js` — Persistent store stub  
- `src/main/ipc.js` — IPC handler stubs
- `src/main/ai.js` — Claude API stub
- `src/renderer/App.jsx` — Root React component (stub UI)
- `src/renderer/components/` — All component stubs

Each stub file should:
- Have correct imports
- Export the right function/class
- Have a TODO comment indicating what it needs to implement
- NOT crash when run

### 4. Make the app launch
The most important thing this session is: `npm run dev` should open an Electron 
window without crashing. The window can be empty or show "Finder+ loading..." — 
that's fine. Features come later.

### 5. Verify it works
Run `npm run dev`, confirm the window opens, then kill it.

### 6. Commit and update progress
```bash
git add .
git commit -m "chore: scaffold Electron+React app — window opens successfully"
```

Update `claude-progress.txt` with a session log entry describing:
- What you set up
- Any issues you hit
- What the next session should work on (F001 — Electron app fully launches)

## Rules
- Do NOT implement any features from feature_list.json in this session
- Do NOT leave the app in a broken state (it must launch)
- Do NOT invent new architecture — follow the structure in claude-progress.txt exactly
- Commit at the end with a meaningful message
- Mark nothing as passing in feature_list.json — that's for coding agents
