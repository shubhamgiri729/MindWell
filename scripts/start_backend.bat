@echo off
cd /d "%~dp0..\backend"
if not exist .venv (
  python -m venv .venv
  call .venv\Scripts\activate
  python -m pip install -r requirements.txt
) else (
  call .venv\Scripts\activate
)
python manage.py migrate
python manage.py runserver
pause
