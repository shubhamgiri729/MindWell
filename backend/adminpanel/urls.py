from django.urls import path

from . import views

urlpatterns = [
    path("admin/summary", views.AdminSummaryView.as_view(), name="admin-summary"),
    path("admin/users", views.AdminUserListView.as_view(), name="admin-users"),
    path("admin/analytics", views.AdminAnalyticsView.as_view(), name="admin-analytics"),
]
