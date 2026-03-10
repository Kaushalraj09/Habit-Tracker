"""
URL configuration for habit_tracker project.
"""
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('users.urls')),
    path('api/habits/', include('habits.urls')),
    path('api/progress/', include('progress.urls')),
]
