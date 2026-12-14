-- =============================================================================
-- MindWell - DATABASE SCHEMA (single file)
--
-- Database : mindwell
-- Requires : MariaDB 10.5+ or MySQL 8+   (Django 5.2 does not support MariaDB 10.4,
--            which is what older XAMPP releases bundle)
-- Import   : mysql -u root -p < database/mindwell.sql
--            (or phpMyAdmin -> Import)
--
-- You can also skip this file: create an empty `mindwell` database and run
-- `python manage.py migrate`; Django creates the same tables.
--
-- This file is safe to run on an existing database and safe to run again:
--   * it never DROPs, TRUNCATEs, DELETEs or ALTERs anything
--   * every table is CREATE TABLE IF NOT EXISTS
--   * every INSERT is guarded with NOT EXISTS
--   * it does NOT create or change MySQL users / passwords / privileges
--
-- The table definitions were produced by running the real `python manage.py migrate`,
-- so they match what Django creates. Section 6 records the initial migrations as
-- applied. Later migrations (for example students.0002_stressresult, which adds the
-- table used for the chat stress results) are applied by `python manage.py migrate`,
-- which the start script runs automatically.
--
-- Sections 1-5 = schema, section 6 = migration bookkeeping,
-- section 7 = OPTIONAL demo counselors (password: counselor123). Delete it for a
-- real deployment. It contains NO real student data.
-- =============================================================================

CREATE DATABASE IF NOT EXISTS `mindwell` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `mindwell`;

SET NAMES utf8mb4;
SET @OLD_FOREIGN_KEY_CHECKS = @@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS = 0;

-- -----------------------------------------------------------------------------
-- 1. Django built-in tables (needed by BOTH projects: users, permissions, sessions, tokens, admin log)
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `django_content_type` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `app_label` varchar(100) NOT NULL,
  `model` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `django_content_type_app_label_model_76bd3d3b_uniq` (`app_label`,`model`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `auth_permission` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `content_type_id` int(11) NOT NULL,
  `codename` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `auth_permission_content_type_id_codename_01ab375a_uniq` (`content_type_id`,`codename`),
  CONSTRAINT `auth_permission_content_type_id_2f476e4b_fk_django_co` FOREIGN KEY (`content_type_id`) REFERENCES `django_content_type` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `auth_group` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `auth_group_permissions` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `group_id` int(11) NOT NULL,
  `permission_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `auth_group_permissions_group_id_permission_id_0cd325b0_uniq` (`group_id`,`permission_id`),
  KEY `auth_group_permissio_permission_id_84c5c92e_fk_auth_perm` (`permission_id`),
  CONSTRAINT `auth_group_permissio_permission_id_84c5c92e_fk_auth_perm` FOREIGN KEY (`permission_id`) REFERENCES `auth_permission` (`id`),
  CONSTRAINT `auth_group_permissions_group_id_b120cbf9_fk_auth_group_id` FOREIGN KEY (`group_id`) REFERENCES `auth_group` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `auth_user` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `password` varchar(128) NOT NULL,
  `last_login` datetime(6) DEFAULT NULL,
  `is_superuser` tinyint(1) NOT NULL,
  `username` varchar(150) NOT NULL,
  `first_name` varchar(150) NOT NULL,
  `last_name` varchar(150) NOT NULL,
  `email` varchar(254) NOT NULL,
  `is_staff` tinyint(1) NOT NULL,
  `is_active` tinyint(1) NOT NULL,
  `date_joined` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `auth_user_groups` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `group_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `auth_user_groups_user_id_group_id_94350c0c_uniq` (`user_id`,`group_id`),
  KEY `auth_user_groups_group_id_97559544_fk_auth_group_id` (`group_id`),
  CONSTRAINT `auth_user_groups_group_id_97559544_fk_auth_group_id` FOREIGN KEY (`group_id`) REFERENCES `auth_group` (`id`),
  CONSTRAINT `auth_user_groups_user_id_6a12ed8b_fk_auth_user_id` FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `auth_user_user_permissions` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `permission_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `auth_user_user_permissions_user_id_permission_id_14a6b632_uniq` (`user_id`,`permission_id`),
  KEY `auth_user_user_permi_permission_id_1fbb5f2c_fk_auth_perm` (`permission_id`),
  CONSTRAINT `auth_user_user_permi_permission_id_1fbb5f2c_fk_auth_perm` FOREIGN KEY (`permission_id`) REFERENCES `auth_permission` (`id`),
  CONSTRAINT `auth_user_user_permissions_user_id_a95ead1b_fk_auth_user_id` FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `authtoken_token` (
  `key` varchar(40) NOT NULL,
  `created` datetime(6) NOT NULL,
  `user_id` int(11) NOT NULL,
  PRIMARY KEY (`key`),
  UNIQUE KEY `user_id` (`user_id`),
  CONSTRAINT `authtoken_token_user_id_35299eff_fk_auth_user_id` FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `django_admin_log` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `action_time` datetime(6) NOT NULL,
  `object_id` longtext DEFAULT NULL,
  `object_repr` varchar(200) NOT NULL,
  `action_flag` smallint(5) unsigned NOT NULL CHECK (`action_flag` >= 0),
  `change_message` longtext NOT NULL,
  `content_type_id` int(11) DEFAULT NULL,
  `user_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `django_admin_log_content_type_id_c4bce8eb_fk_django_co` (`content_type_id`),
  KEY `django_admin_log_user_id_c564eba6_fk_auth_user_id` (`user_id`),
  CONSTRAINT `django_admin_log_content_type_id_c4bce8eb_fk_django_co` FOREIGN KEY (`content_type_id`) REFERENCES `django_content_type` (`id`),
  CONSTRAINT `django_admin_log_user_id_c564eba6_fk_auth_user_id` FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `django_session` (
  `session_key` varchar(40) NOT NULL,
  `session_data` longtext NOT NULL,
  `expire_date` datetime(6) NOT NULL,
  PRIMARY KEY (`session_key`),
  KEY `django_session_expire_date_a5c62663` (`expire_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `django_migrations` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `app` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `applied` datetime(6) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 2. accounts app  (member1-student-core)  - role: Student / Counselor / Admin for every login
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `accounts_profile` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `role` varchar(10) NOT NULL,
  `user_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`),
  CONSTRAINT `accounts_profile_user_id_49a85d32_fk_auth_user_id` FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 3. students app  (member1-student-core)  - mood check-ins, journal, self-assessment
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `students_moodentry` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `mood_value` int(11) NOT NULL,
  `date` date NOT NULL,
  `student_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `one_mood_entry_per_student_per_day` (`student_id`,`date`),
  CONSTRAINT `students_moodentry_student_id_bec73f3b_fk_auth_user_id` FOREIGN KEY (`student_id`) REFERENCES `auth_user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `students_journalentry` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `text` longtext NOT NULL,
  `mood_label` varchar(20) NOT NULL,
  `date` datetime(6) NOT NULL,
  `student_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `students_journalentry_student_id_26338062_fk_auth_user_id` (`student_id`),
  CONSTRAINT `students_journalentry_student_id_26338062_fk_auth_user_id` FOREIGN KEY (`student_id`) REFERENCES `auth_user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `students_assessment` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `answers_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`answers_json`)),
  `score` int(11) NOT NULL,
  `risk_level` varchar(10) NOT NULL,
  `date` datetime(6) NOT NULL,
  `student_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `students_assessment_student_id_5879bfc9_fk_auth_user_id` (`student_id`),
  CONSTRAINT `students_assessment_student_id_5879bfc9_fk_auth_user_id` FOREIGN KEY (`student_id`) REFERENCES `auth_user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 4. counseling app  (from welllmind_dj)  - counselor directory, appointments, emergency alerts
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `counseling_counselorprofile` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `specialization` varchar(120) NOT NULL,
  `available` tinyint(1) NOT NULL,
  `user_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`),
  CONSTRAINT `counseling_counselorprofile_user_id_a5bfa7b8_fk_auth_user_id` FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `counseling_appointment` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `appointment_date` date NOT NULL,
  `appointment_time` varchar(20) NOT NULL,
  `reason` longtext NOT NULL,
  `status` varchar(20) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `counselor_id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `counseling_appointment_counselor_id_f471cf49_fk_auth_user_id` (`counselor_id`),
  KEY `counseling_appointment_student_id_906f3996_fk_auth_user_id` (`student_id`),
  CONSTRAINT `counseling_appointment_counselor_id_f471cf49_fk_auth_user_id` FOREIGN KEY (`counselor_id`) REFERENCES `auth_user` (`id`),
  CONSTRAINT `counseling_appointment_student_id_906f3996_fk_auth_user_id` FOREIGN KEY (`student_id`) REFERENCES `auth_user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `counseling_emergencyalert` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `alert_type` varchar(30) NOT NULL,
  `message` longtext NOT NULL,
  `severity` varchar(20) NOT NULL,
  `status` varchar(20) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `resolved_at` datetime(6) DEFAULT NULL,
  `resolved_by_id` int(11) DEFAULT NULL,
  `student_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `counseling_emergency_resolved_by_id_ba67e03a_fk_auth_user` (`resolved_by_id`),
  KEY `counseling_emergencyalert_student_id_f42fcf68_fk_auth_user_id` (`student_id`),
  CONSTRAINT `counseling_emergency_resolved_by_id_ba67e03a_fk_auth_user` FOREIGN KEY (`resolved_by_id`) REFERENCES `auth_user` (`id`),
  CONSTRAINT `counseling_emergencyalert_student_id_f42fcf68_fk_auth_user_id` FOREIGN KEY (`student_id`) REFERENCES `auth_user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 5. chatbot app  (from welllmind_dj)  - private student <-> support-bot messages (admin panel and rewards need no tables)
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `chatbot_chatmessage` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `message` longtext NOT NULL,
  `response` longtext NOT NULL,
  `concern_level` varchar(20) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `student_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `chatbot_chatmessage_student_id_11c8d470_fk_auth_user_id` (`student_id`),
  CONSTRAINT `chatbot_chatmessage_student_id_11c8d470_fk_auth_user_id` FOREIGN KEY (`student_id`) REFERENCES `auth_user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 6. Tell Django these migrations are already applied (only added if missing)
-- -----------------------------------------------------------------------------
INSERT INTO `django_migrations` (`app`, `name`, `applied`) SELECT 'contenttypes', '0001_initial', UTC_TIMESTAMP(6) FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `django_migrations` WHERE `app` = 'contenttypes' AND `name` = '0001_initial');
INSERT INTO `django_migrations` (`app`, `name`, `applied`) SELECT 'auth', '0001_initial', UTC_TIMESTAMP(6) FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `django_migrations` WHERE `app` = 'auth' AND `name` = '0001_initial');
INSERT INTO `django_migrations` (`app`, `name`, `applied`) SELECT 'accounts', '0001_initial', UTC_TIMESTAMP(6) FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `django_migrations` WHERE `app` = 'accounts' AND `name` = '0001_initial');
INSERT INTO `django_migrations` (`app`, `name`, `applied`) SELECT 'admin', '0001_initial', UTC_TIMESTAMP(6) FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `django_migrations` WHERE `app` = 'admin' AND `name` = '0001_initial');
INSERT INTO `django_migrations` (`app`, `name`, `applied`) SELECT 'admin', '0002_logentry_remove_auto_add', UTC_TIMESTAMP(6) FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `django_migrations` WHERE `app` = 'admin' AND `name` = '0002_logentry_remove_auto_add');
INSERT INTO `django_migrations` (`app`, `name`, `applied`) SELECT 'admin', '0003_logentry_add_action_flag_choices', UTC_TIMESTAMP(6) FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `django_migrations` WHERE `app` = 'admin' AND `name` = '0003_logentry_add_action_flag_choices');
INSERT INTO `django_migrations` (`app`, `name`, `applied`) SELECT 'contenttypes', '0002_remove_content_type_name', UTC_TIMESTAMP(6) FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `django_migrations` WHERE `app` = 'contenttypes' AND `name` = '0002_remove_content_type_name');
INSERT INTO `django_migrations` (`app`, `name`, `applied`) SELECT 'auth', '0002_alter_permission_name_max_length', UTC_TIMESTAMP(6) FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `django_migrations` WHERE `app` = 'auth' AND `name` = '0002_alter_permission_name_max_length');
INSERT INTO `django_migrations` (`app`, `name`, `applied`) SELECT 'auth', '0003_alter_user_email_max_length', UTC_TIMESTAMP(6) FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `django_migrations` WHERE `app` = 'auth' AND `name` = '0003_alter_user_email_max_length');
INSERT INTO `django_migrations` (`app`, `name`, `applied`) SELECT 'auth', '0004_alter_user_username_opts', UTC_TIMESTAMP(6) FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `django_migrations` WHERE `app` = 'auth' AND `name` = '0004_alter_user_username_opts');
INSERT INTO `django_migrations` (`app`, `name`, `applied`) SELECT 'auth', '0005_alter_user_last_login_null', UTC_TIMESTAMP(6) FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `django_migrations` WHERE `app` = 'auth' AND `name` = '0005_alter_user_last_login_null');
INSERT INTO `django_migrations` (`app`, `name`, `applied`) SELECT 'auth', '0006_require_contenttypes_0002', UTC_TIMESTAMP(6) FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `django_migrations` WHERE `app` = 'auth' AND `name` = '0006_require_contenttypes_0002');
INSERT INTO `django_migrations` (`app`, `name`, `applied`) SELECT 'auth', '0007_alter_validators_add_error_messages', UTC_TIMESTAMP(6) FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `django_migrations` WHERE `app` = 'auth' AND `name` = '0007_alter_validators_add_error_messages');
INSERT INTO `django_migrations` (`app`, `name`, `applied`) SELECT 'auth', '0008_alter_user_username_max_length', UTC_TIMESTAMP(6) FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `django_migrations` WHERE `app` = 'auth' AND `name` = '0008_alter_user_username_max_length');
INSERT INTO `django_migrations` (`app`, `name`, `applied`) SELECT 'auth', '0009_alter_user_last_name_max_length', UTC_TIMESTAMP(6) FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `django_migrations` WHERE `app` = 'auth' AND `name` = '0009_alter_user_last_name_max_length');
INSERT INTO `django_migrations` (`app`, `name`, `applied`) SELECT 'auth', '0010_alter_group_name_max_length', UTC_TIMESTAMP(6) FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `django_migrations` WHERE `app` = 'auth' AND `name` = '0010_alter_group_name_max_length');
INSERT INTO `django_migrations` (`app`, `name`, `applied`) SELECT 'auth', '0011_update_proxy_permissions', UTC_TIMESTAMP(6) FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `django_migrations` WHERE `app` = 'auth' AND `name` = '0011_update_proxy_permissions');
INSERT INTO `django_migrations` (`app`, `name`, `applied`) SELECT 'auth', '0012_alter_user_first_name_max_length', UTC_TIMESTAMP(6) FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `django_migrations` WHERE `app` = 'auth' AND `name` = '0012_alter_user_first_name_max_length');
INSERT INTO `django_migrations` (`app`, `name`, `applied`) SELECT 'authtoken', '0001_initial', UTC_TIMESTAMP(6) FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `django_migrations` WHERE `app` = 'authtoken' AND `name` = '0001_initial');
INSERT INTO `django_migrations` (`app`, `name`, `applied`) SELECT 'authtoken', '0002_auto_20160226_1747', UTC_TIMESTAMP(6) FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `django_migrations` WHERE `app` = 'authtoken' AND `name` = '0002_auto_20160226_1747');
INSERT INTO `django_migrations` (`app`, `name`, `applied`) SELECT 'authtoken', '0003_tokenproxy', UTC_TIMESTAMP(6) FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `django_migrations` WHERE `app` = 'authtoken' AND `name` = '0003_tokenproxy');
INSERT INTO `django_migrations` (`app`, `name`, `applied`) SELECT 'authtoken', '0004_alter_tokenproxy_options', UTC_TIMESTAMP(6) FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `django_migrations` WHERE `app` = 'authtoken' AND `name` = '0004_alter_tokenproxy_options');
INSERT INTO `django_migrations` (`app`, `name`, `applied`) SELECT 'chatbot', '0001_initial', UTC_TIMESTAMP(6) FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `django_migrations` WHERE `app` = 'chatbot' AND `name` = '0001_initial');
INSERT INTO `django_migrations` (`app`, `name`, `applied`) SELECT 'counseling', '0001_initial', UTC_TIMESTAMP(6) FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `django_migrations` WHERE `app` = 'counseling' AND `name` = '0001_initial');
INSERT INTO `django_migrations` (`app`, `name`, `applied`) SELECT 'sessions', '0001_initial', UTC_TIMESTAMP(6) FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `django_migrations` WHERE `app` = 'sessions' AND `name` = '0001_initial');
INSERT INTO `django_migrations` (`app`, `name`, `applied`) SELECT 'students', '0001_initial', UTC_TIMESTAMP(6) FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `django_migrations` WHERE `app` = 'students' AND `name` = '0001_initial');

-- -----------------------------------------------------------------------------
-- 7. OPTIONAL - three DEMO counselor accounts (same as `python manage.py seed_counselors`)
--    Log in with the e-mail below and password:  counselor123
--    (Dr. Patil is deliberately marked unavailable, to show that state in the UI.)
--    Skip this section, or delete these users later, if you don't want demo data.
-- -----------------------------------------------------------------------------

INSERT INTO `auth_user` (`password`, `last_login`, `is_superuser`, `username`, `first_name`, `last_name`, `email`, `is_staff`, `is_active`, `date_joined`)
SELECT 'pbkdf2_sha256$1500000$xWNRw0BiP8KfuCm4FCQyLU$1dXNktXFHMFKqXj14iLtigh+AyAZEeYPSXnAZWVBpJg=', NULL, 0, 'sharma@mindwell.local', 'Dr. Sharma', '', 'sharma@mindwell.local', 0, 1, UTC_TIMESTAMP(6) FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `auth_user` WHERE `username` = 'sharma@mindwell.local');

INSERT INTO `accounts_profile` (`role`, `user_id`)
SELECT 'Counselor', u.`id` FROM `auth_user` u
WHERE u.`username` = 'sharma@mindwell.local' AND NOT EXISTS (SELECT 1 FROM `accounts_profile` p WHERE p.`user_id` = u.`id`);

INSERT INTO `counseling_counselorprofile` (`specialization`, `available`, `user_id`)
SELECT 'Student Wellness', 1, u.`id` FROM `auth_user` u
WHERE u.`username` = 'sharma@mindwell.local' AND NOT EXISTS (SELECT 1 FROM `counseling_counselorprofile` c WHERE c.`user_id` = u.`id`);

INSERT INTO `auth_user` (`password`, `last_login`, `is_superuser`, `username`, `first_name`, `last_name`, `email`, `is_staff`, `is_active`, `date_joined`)
SELECT 'pbkdf2_sha256$1500000$xWNRw0BiP8KfuCm4FCQyLU$1dXNktXFHMFKqXj14iLtigh+AyAZEeYPSXnAZWVBpJg=', NULL, 0, 'mehta@mindwell.local', 'Dr. Mehta', '', 'mehta@mindwell.local', 0, 1, UTC_TIMESTAMP(6) FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `auth_user` WHERE `username` = 'mehta@mindwell.local');

INSERT INTO `accounts_profile` (`role`, `user_id`)
SELECT 'Counselor', u.`id` FROM `auth_user` u
WHERE u.`username` = 'mehta@mindwell.local' AND NOT EXISTS (SELECT 1 FROM `accounts_profile` p WHERE p.`user_id` = u.`id`);

INSERT INTO `counseling_counselorprofile` (`specialization`, `available`, `user_id`)
SELECT 'Stress & Academic Support', 1, u.`id` FROM `auth_user` u
WHERE u.`username` = 'mehta@mindwell.local' AND NOT EXISTS (SELECT 1 FROM `counseling_counselorprofile` c WHERE c.`user_id` = u.`id`);

INSERT INTO `auth_user` (`password`, `last_login`, `is_superuser`, `username`, `first_name`, `last_name`, `email`, `is_staff`, `is_active`, `date_joined`)
SELECT 'pbkdf2_sha256$1500000$xWNRw0BiP8KfuCm4FCQyLU$1dXNktXFHMFKqXj14iLtigh+AyAZEeYPSXnAZWVBpJg=', NULL, 0, 'patil@mindwell.local', 'Dr. Patil', '', 'patil@mindwell.local', 0, 1, UTC_TIMESTAMP(6) FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `auth_user` WHERE `username` = 'patil@mindwell.local');

INSERT INTO `accounts_profile` (`role`, `user_id`)
SELECT 'Counselor', u.`id` FROM `auth_user` u
WHERE u.`username` = 'patil@mindwell.local' AND NOT EXISTS (SELECT 1 FROM `accounts_profile` p WHERE p.`user_id` = u.`id`);

INSERT INTO `counseling_counselorprofile` (`specialization`, `available`, `user_id`)
SELECT 'Psychological Support', 0, u.`id` FROM `auth_user` u
WHERE u.`username` = 'patil@mindwell.local' AND NOT EXISTS (SELECT 1 FROM `counseling_counselorprofile` c WHERE c.`user_id` = u.`id`);

SET FOREIGN_KEY_CHECKS = @OLD_FOREIGN_KEY_CHECKS;
-- end of file
