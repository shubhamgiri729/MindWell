"""
URL configuration for config project.
"""

from django.contrib import admin
from django.urls import path, include


urlpatterns = [
    path('admin/', admin.site.urls),

    # Student APIs
    path('api/', include('students.urls')),

    # Counseling APIs
    path('api/', include('counseling.urls')),

    # Existing chatbot APIs
    path('api/', include('chatbot.urls')),

    # AI Engine APIs
    path('api/', include('ai_engine.urls')),

    # Admin panel APIs
    path('api/', include('adminpanel.urls')),

    # Rewards APIs
    path('api/', include('rewards.urls')),

    # Authentication APIs
    path('api/auth/', include('accounts.urls')),
]