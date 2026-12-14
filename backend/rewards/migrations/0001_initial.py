# Initial reward ledger, student streak profile and achievement badges.
from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    initial = True
    dependencies = [migrations.swappable_dependency(settings.AUTH_USER_MODEL)]
    operations = [
        migrations.CreateModel(
            name="Badge",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("key", models.SlugField(max_length=50, unique=True)),
                ("name", models.CharField(max_length=80)),
                ("description", models.CharField(max_length=180)),
                ("icon", models.CharField(default="award", max_length=32)),
            ],
            options={"ordering": ["id"]},
        ),
        migrations.CreateModel(
            name="RewardProfile",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("total_points", models.PositiveIntegerField(default=0)),
                ("current_streak", models.PositiveIntegerField(default=0)),
                ("longest_streak", models.PositiveIntegerField(default=0)),
                ("last_activity_date", models.DateField(blank=True, null=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("student", models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, related_name="reward_profile", to=settings.AUTH_USER_MODEL)),
            ],
        ),
        migrations.CreateModel(
            name="PointTransaction",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("event_key", models.CharField(max_length=120)),
                ("activity_type", models.CharField(max_length=32)),
                ("description", models.CharField(max_length=160)),
                ("points", models.IntegerField()),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("student", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="point_transactions", to=settings.AUTH_USER_MODEL)),
            ],
            options={"ordering": ["-created_at", "-id"]},
        ),
        migrations.CreateModel(
            name="StudentBadge",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("earned_at", models.DateTimeField(auto_now_add=True)),
                ("badge", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="awards", to="rewards.badge")),
                ("student", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="earned_badges", to=settings.AUTH_USER_MODEL)),
            ],
            options={"ordering": ["-earned_at"]},
        ),
        migrations.AddConstraint(
            model_name="pointtransaction",
            constraint=models.UniqueConstraint(fields=("student", "event_key"), name="unique_reward_event_per_student"),
        ),
        migrations.AddConstraint(
            model_name="studentbadge",
            constraint=models.UniqueConstraint(fields=("student", "badge"), name="unique_badge_per_student"),
        ),
    ]
