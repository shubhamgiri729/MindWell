# MindWell

A mental-wellness web platform for higher-education students. Students can track their mood, journal, take a self-assessment and chat with an AI support assistant. Counselors get a risk queue and appointment tools, and admins get anonymised analytics.

> **Academic project.** MindWell is not a medical device and does not provide diagnosis or treatment. If you or someone you know is in crisis, contact your local emergency services or a crisis helpline.

## Features

**Students**
- Mood check-ins and a private journal
- Self-assessment with server-side risk scoring (Low / Moderate / High)
- AI support chat (Google Gemini) with private history
- Stress analysis using a fine-tuned RoBERTa text classifier
- Counselor directory, appointment booking and cancellation
- Emergency support button that alerts counselors
- Progress and rewards based on consistent use

**Counselors**
- Risk queue of students ordered by latest assessment
- Appointment dashboard
- Emergency alert review and resolution

**Admins**
- Aggregate analytics (risk distribution, weekly check-ins, alert summary) without exposing journal or chat text
- User list with roles and status

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, Recharts |
| Backend | Django 5.2, Django REST Framework (token auth) |
| Database | MariaDB 10.5+ or MySQL 8+ (via PyMySQL) |
| AI | Hugging Face Transformers + PyTorch (stress classifier), Google Gemini (chat) |

## Project structure

```
MindWell/
├── backend/            Django project (apps: accounts, students, counseling,
│                       chatbot, ai_engine, adminpanel, rewards)
│   └── ml_models/      Stress model files (weights are not in Git, see setup)
├── frontend/           React + Vite app
├── database/           SQL schema with demo data
├── scripts/            One-click start scripts for Windows
└── docs/               Extra notes
```

## Prerequisites

- Python 3.13 (3.12+ should also work)
- Node.js 18 or newer
- **MariaDB 10.5+ or MySQL 8+**. XAMPP's bundled MariaDB 10.4 is too old for Django 5.2.
- A Google Gemini API key
- About 3 GB of free disk space (PyTorch and the model)

## Setup

### 1. Get the code

```powershell
git clone <your-repo-url> MindWell
cd MindWell
```

### 2. Download the stress model

The model weights (about 1.4 GB) are too large for GitHub. Download `model.safetensors` from **<add your Google Drive or Hugging Face link here>** and place it at:

```
backend/ml_models/student_stress_model/model.safetensors
```

The small files in that folder (`config.json`, `tokenizer.json`, `tokenizer_config.json`) are already in the repository. The backend will not start without the weights.

### 3. Create the database

Create an empty database. Adjust the port (3306 is the default; use whatever your server uses):

```powershell
mysql -u root -p -h 127.0.0.1 -P 3306 -e "CREATE DATABASE mindwell CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
```

The start script in step 5 creates all tables automatically through Django migrations.

Alternatively, import `database/mindwell_combined.sql`, which contains the schema plus three demo counselors.

### 4. Configure the environment

```powershell
copy backend\.env.example backend\.env
copy frontend\.env.example frontend\.env
```

Edit `backend\.env`:

```
GEMINI_API_KEY=your_gemini_key
DJANGO_SECRET_KEY=any-long-random-string
DB_NAME=mindwell
DB_USER=root
DB_PASSWORD=your_database_password
DB_HOST=127.0.0.1
DB_PORT=3306
```

Never commit `.env` files. They are listed in `.gitignore`.

### 5. Run

Open two PowerShell windows in the project root.

```powershell
.\scripts\start_backend.bat
```
```powershell
.\scripts\start_frontend.bat
```

The first backend run creates a virtual environment and installs the dependencies, which takes a few minutes. Then open the URL printed by the frontend (normally http://localhost:5173). The API runs at http://127.0.0.1:8000/api/.

To run things manually instead:

```powershell
# backend
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver

# frontend (new terminal)
cd frontend
npm install
npm run dev
```

## Demo accounts

Create demo counselors with:

```powershell
cd backend
.\.venv\Scripts\activate
python manage.py seed_counselors
```

Logins: `sharma@mindwell.local`, `mehta@mindwell.local`, `patil@mindwell.local`, all with the password `counselor123`. Change these before any real deployment.

Students and counselors can sign up from the login screen. To create an admin, make a superuser with `python manage.py createsuperuser`, open `/admin/`, and set the role to **Admin** on that user's Profile.

## Tests

```powershell
cd backend
python manage.py test
```

## Troubleshooting

| Problem | Fix |
|---|---|
| `MariaDB 10.5 or later is required` | Install a newer MariaDB or MySQL 8+. XAMPP's 10.4 is not supported by Django 5.2. |
| `Access denied for user 'root'` | `DB_PASSWORD` in `backend/.env` does not match your database password. |
| `Can't connect to MySQL server` | The database is not running, or `DB_PORT` is wrong. |
| Backend fails while loading the model | `model.safetensors` is missing from `backend/ml_models/student_stress_model/`. |
| PowerShell blocks `activate` | Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once. |
| Moved the project folder and the backend breaks | Delete `backend/.venv` and run the start script again. Virtual environments store absolute paths. |

## Authors
Shubham Giri

