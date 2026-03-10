from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import Habit
from .serializers import HabitSerializer

class HabitViewSet(viewsets.ModelViewSet):
    """
    A viewset that provides default `create()`, `retrieve()`, `update()`,
    `partial_update()`, `destroy()` and `list()` actions for Habits.
    """
    serializer_class = HabitSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        """
        This view should return a list of all the habits
        for the currently authenticated user.
        """
        user = self.request.user
        return Habit.objects.filter(user=user).order_by('-created_at')

    def perform_create(self, serializer):
        """
        Automatically set the user to the currently authenticated user.
        """
        serializer.save(user=self.request.user)
