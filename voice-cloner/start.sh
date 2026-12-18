#!/usr/bin/env bash
# Mac / Linux: double-click (Mac: rename to start.command) or run ./start.sh
set -e
cd "$(dirname "$0")"
PY=$(command -v python3.11 || command -v python3.12 || command -v python3.10 || command -v python3)
if [ ! -d .venv ]; then
  echo "First run: installing (5-15 min, one time only)..."
  "$PY" -m venv .venv
  .venv/bin/pip install --upgrade pip
  .venv/bin/pip install -r requirements.txt
fi
.venv/bin/python app.py "$@"
