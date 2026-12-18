@echo off
REM Windows: double-click this file.
cd /d "%~dp0"
if not exist .venv (
  echo First run: installing ^(5-15 min, one time only^)...
  py -3.11 -m venv .venv 2>nul || python -m venv .venv
  .venv\Scripts\python -m pip install --upgrade pip
  where nvidia-smi >nul 2>nul && (
    echo NVIDIA card found: installing the GPU version of PyTorch...
    .venv\Scripts\pip install torch==2.6.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cu124
  )
  .venv\Scripts\pip install -r requirements.txt
)
.venv\Scripts\python app.py %*
pause
