#!/bin/bash
# ─────────────────────────────────────────────
# ESOF Client Master — Quick Start Script
# ─────────────────────────────────────────────

set -e

echo ""
echo "╔══════════════════════════════════════════╗"
echo "║       ESOF Client Master — Startup       ║"
echo "╚══════════════════════════════════════════╝"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
  echo "❌  Node.js not found."
  echo "    Download and install from: https://nodejs.org (v16 or higher)"
  exit 1
fi

NODE_VER=$(node -v)
echo "✅  Node.js $NODE_VER detected"

# Check npm
if ! command -v npm &> /dev/null; then
  echo "❌  npm not found. Please reinstall Node.js."
  exit 1
fi

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
  echo ""
  echo "📦  Installing dependencies (first run — takes ~1 min)..."
  npm install --legacy-peer-deps
  echo "✅  Dependencies installed"
else
  echo "✅  node_modules found — skipping install"
fi

echo ""
echo "🚀  Starting ESOF Client Master..."
echo "    App will open at: http://localhost:3000"
echo ""
echo "    Press Ctrl+C to stop the server."
echo ""

npm start
