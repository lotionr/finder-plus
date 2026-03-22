#!/bin/bash
# init.sh — Finder+ dev environment startup
# Run this at the start of every coding session to verify the environment is healthy.

set -e

echo "=== Finder+ Init Script ==="
echo ""

# 1. Check we're in the right directory
if [ ! -f "package.json" ]; then
  echo "ERROR: Run this script from the finder-plus project root."
  exit 1
fi

# 2. Install dependencies if node_modules is missing
if [ ! -d "node_modules" ]; then
  echo "Installing dependencies..."
  npm install
fi

# 3. Check for required files
echo "Checking project structure..."
for f in "feature_list.json" "claude-progress.txt" "src/main/index.js" "src/renderer/App.jsx"; do
  if [ -f "$f" ]; then
    echo "  ✓ $f"
  else
    echo "  ✗ MISSING: $f"
  fi
done

echo ""

# 4. Run lint check
echo "Running lint..."
npm run lint --silent && echo "  ✓ Lint passed" || echo "  ✗ Lint errors found"

echo ""

# 5. Start the dev server in the background (non-blocking)
echo "Starting Electron dev server..."
npm run dev &
DEV_PID=$!
echo "  Dev server PID: $DEV_PID"
echo "  Waiting 5s for app to launch..."
sleep 5

echo ""
echo "=== Init complete. App should be running. ==="
echo "  - Press Cmd+Shift+Space to toggle the overlay"
echo "  - Press Escape inside the app to hide it"
echo "  - Kill dev server: kill $DEV_PID"
echo ""
echo "Smoke test checklist (verify manually or with Puppeteer):"
echo "  [ ] App window appears"
echo "  [ ] File list is populated"
echo "  [ ] Filter input responds to typing"
echo "  [ ] AI search bar is visible"
echo ""
