# MindWell + XAMPP Database Setup

This project is configured for the existing `mindwell` database supplied with the project.
The supplied SQL dump already contains the Django `auth_user`, `accounts_profile`,
`students_assessment`, `students_journalentry`, and `students_moodentry` tables and data.

## 1. Start XAMPP

Open XAMPP Control Panel and start:

- Apache (only needed if you use phpMyAdmin)
- MySQL

Make sure MySQL/MariaDB is running on port `3306`.

## 2. Import the supplied database

In phpMyAdmin:

1. Open `http://localhost/phpmyadmin/`
2. Create/select database `mindwell`
3. Import the supplied `mindwell.sql` file

If you already imported it, **do not import it again**.

## 3. Python environment

From the `backend` folder:

```powershell
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements-addition.txt
```

The project uses PyMySQL, so no MySQL C compiler is required.

## 4. Database credentials

By default the project now connects as:

```text
database: mindwell
user: root
password: (empty)
host: 127.0.0.1
port: 3306
```

This matches the common XAMPP configuration. If your XAMPP root account has a password, set these environment variables before starting Django:

```powershell
$env:DB_NAME='mindwell'
$env:DB_USER='root'
$env:DB_PASSWORD='YOUR_XAMPP_MYSQL_PASSWORD'
$env:DB_HOST='127.0.0.1'
$env:DB_PORT='3306'
```

## 5. Apply only the new MindWell feature migrations

The supplied SQL dump already contains the migrations for the existing `accounts` and `students` tables.
The merged project adds migrations for counseling and chatbot tables. Run:

```powershell
python manage.py migrate
```

Django will not recreate tables whose migrations are already recorded as applied. It will add the missing feature tables.

## 6. Check the database

```powershell
python manage.py showmigrations
```

You should see the existing migrations marked `[X]`, plus the merged project's counseling/chatbot migrations after `migrate`.

## 7. Start backend

```powershell
python manage.py runserver
```

Backend: `http://127.0.0.1:8000/`

## 8. Start frontend in another terminal

```powershell
cd ..\frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173/`

## Important

Do not delete the existing `mindwell` database. The project is designed to use it as the starting database.
Do not run the old teammate `core` Django project separately. Its models/auth structure is different from the active Member 1 project.
