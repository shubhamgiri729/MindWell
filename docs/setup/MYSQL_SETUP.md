# Switching the backend from SQLite to MySQL

You've been running on SQLite so far (Django's default, zero setup — fine
for solo testing). This is how to point the same app at MySQL instead,
which is what your project spec asks for.

One requirement worth knowing up front: the `Assessment.answers_json`
field needs MySQL 5.7.8+ or MariaDB 10.2.7+ (for native JSON column
support). Any MySQL Installer download from the last several years
satisfies this — just flagging it in case anyone on the team is on an
old install.

## 1. Install MySQL (skip if you already have it)
Download MySQL Community Server / MySQL Installer from
https://dev.mysql.com/downloads/installer/ and install it. During setup
it'll ask you to set a root password — remember it, you'll need it below.

## 2. Create the database and a user for this project
Open a terminal and log into MySQL as root:
```powershell
mysql -u root -p
```
Then run:
```sql
CREATE DATABASE mindwell CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'mindwell_user'@'localhost' IDENTIFIED BY 'choose-a-password-here';
GRANT ALL PRIVILEGES ON mindwell.* TO 'mindwell_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```
(`schema.sql` in this folder shows what the tables will look like once
Django creates them — see the note at the top of that file. You don't
need to run it by hand.)

## 3. Install the MySQL driver
With your venv active:
```powershell
pip install PyMySQL
```
`PyMySQL` is used instead of the more common `mysqlclient` because
`mysqlclient` needs a C compiler on Windows, which is a whole extra
install. `PyMySQL` is pure Python — no compiler needed, works the same
way from Django's point of view.

Tell Django to use it by adding these two lines to the very top of
`backend\config\__init__.py` (create the file if it's empty/doesn't have
this already):
```python
import pymysql
pymysql.install_as_MySQLdb()
```

## 4. Point settings.py at MySQL
In `backend\config\settings.py`, replace the `DATABASES` block:
```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': 'mindwell',
        'USER': 'mindwell_user',
        'PASSWORD': 'choose-a-password-here',   # what you set in step 2
        'HOST': 'localhost',
        'PORT': '3306',
        'OPTIONS': {
            'charset': 'utf8mb4',
        },
    }
}
```
Don't leave your real password committed anywhere shared (a `.env` file
+ `python-decouple` or `django-environ` is the usual fix, but plain
hardcoding is fine for now while you're the only one running this).

## 5. Migrate and test
```powershell
python manage.py migrate
python manage.py createsuperuser
python manage.py test students
```
The 10 tests should pass exactly like they did on SQLite — nothing about
the app's logic changes, only where the data is stored.

## 6. Verify it's really MySQL
```powershell
mysql -u mindwell_user -p mindwell
SHOW TABLES;
```
You should see `students_moodentry`, `students_journalentry`,
`students_assessment`, `auth_user`, and Django's other built-in tables
(`django_migrations`, `auth_group`, etc).

## Switching back to SQLite later
If MySQL ever gets in your way while developing, you can always switch
`DATABASES` back to the SQLite block from before — nothing else in the
app cares which database is backing it.
