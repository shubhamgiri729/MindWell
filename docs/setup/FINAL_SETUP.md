# MindWell Final Setup

## Active project
The active application is this folder's `backend/` + `frontend/`.

## Database
Use the supplied `mindwell.sql` with XAMPP/phpMyAdmin. The backend defaults to:

- Database: `mindwell`
- User: `root`
- Password: empty
- Host: `127.0.0.1`
- Port: `3306`

If your XAMPP MySQL root password is not empty, set `DB_PASSWORD` before starting Django. See `backend/XAMPP_MINDWELL_SETUP.md`.

## First run
1. Start MySQL in XAMPP.
2. Make sure the `mindwell` database has been imported from `mindwell.sql`.
3. Run `START_BACKEND_XAMPP.bat`.
4. In a second terminal run `START_FRONTEND.bat`.
5. Open the Vite URL, normally `http://localhost:5173`.

## Existing data
The imported database contains the existing student account/data. Do not delete the database if you want to preserve it.

## New merged features
`python manage.py migrate` creates the missing counseling/chatbot tables needed by the merged project. Rewards and admin analytics do not require separate database tables because they are computed from existing activity.

## Team member source
`team_member_wellmind_source/` contains the original teammate project for reference. It is not a second backend that should be started alongside the active backend.
