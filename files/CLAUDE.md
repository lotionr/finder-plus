# Finder+ — Project Context for Claude Code

This file is read automatically by Claude Code at the start of every session.

## What is this project?

**Finder+** is a macOS Electron app that overlays Finder with a smarter file 
browser and a Claude-powered natural language search bar. Target user: people who 
don't organize their files and struggle to find things.

## How to work on this project

This project uses a **two-agent harness** for long-running development:

1. **First session only**: Use `INITIALIZER_PROMPT.md`
2. **All subsequent sessions**: Use `CODING_AGENT_PROMPT.md`

**Always start every session by running:**
```bash
bash init.sh
```

## Key files

| File | Purpose |
|------|---------|
| `feature_list.json` | Single source of truth for all 35 features. Only change `passes` field. |
| `claude-progress.txt` | Session-by-session log. Read at start, update at end of every session. |
| `init.sh` | Starts dev environment and runs a smoke test. Always run first. |
| `CODING_AGENT_PROMPT.md` | Full instructions for coding sessions. |

## Critical rules

- Work on **one feature at a time**
- **Never mark a feature as passing without testing it** in the running app
- Always end a session with a **git commit** and a **progress log update**
- Never edit `feature_list.json` except to flip `"passes": false` → `"passes": true`
- The app must **not be in a broken state** at the end of a session

## Tech Stack

- Electron + React (Vite)
- Anthropic SDK (`claude-sonnet-4-20250514`)
- electron-store (persistence)
- chokidar (file watching)
- keytar (secure API key storage in macOS Keychain)
