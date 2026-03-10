from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import HabitProgressViewSet

router = DefaultRouter()
router.register(r'', HabitProgressViewSet, basename='progress')

urlpatterns = [
    # Custom dashboard summary endpoint
    path('summary/', HabitProgressViewSet.as_view({'get': 'summary'}), name='progress_summary'),
    # Default router endpoints
    path('', include(router.urls)),
]
