from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import action
from datetime import date, timedelta
from .models import HabitProgress
from habits.models import Habit
from .serializers import HabitProgressSerializer

class HabitProgressViewSet(viewsets.ModelViewSet):
    """
    Viewset for managing daily habit progress.
    """
    serializer_class = HabitProgressSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        """
        Return progress records only for the current user's habits.
        """
        user = self.request.user
        return HabitProgress.objects.filter(habit__user=user).order_by('-date')

    def create(self, request, *args, **kwargs):
        """
        Custom create method. 
        If a record already exists for the given date and habit, we toggle or update it.
        This provides a simpler POST /api/progress/ interface for the frontend.
        """
        habit_id = request.data.get('habit')
        target_date = request.data.get('date', date.today())
        completed = request.data.get('completed', True)

        try:
            habit = Habit.objects.get(id=habit_id, user=request.user)
        except Habit.DoesNotExist:
            return Response({"error": "Habit not found."}, status=status.HTTP_404_NOT_FOUND)

        progress, created = HabitProgress.objects.get_or_create(
            habit=habit, 
            date=target_date,
            defaults={'completed': completed}
        )

        if not created:
            # Update existing record
            progress.completed = completed
            progress.save()

        # Recalculate streak to send back to frontend
        current_streak = HabitProgress.calculate_streak(habit)

        serializer = self.get_serializer(progress)
        data = serializer.data
        data['current_streak'] = current_streak

        return Response(data, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)

    @action(detail=False, methods=['GET'])
    def summary(self, request):
        """
        Returns a summary for the dashboard, including all habits,
        whether it was completed today, and the current streak.
        """
        user = request.user
        habits = Habit.objects.filter(user=user)
        today = date.today()
        
        summary_data = []
        for habit in habits:
            completed_today = HabitProgress.objects.filter(habit=habit, date=today, completed=True).exists()
            streak = HabitProgress.calculate_streak(habit)
            
            summary_data.append({
                'id': habit.id,
                'name': habit.name,
                'description': habit.description,
                'frequency': habit.frequency,
                'color': getattr(habit, 'color', '#f97316'),
                'completed_today': completed_today,
                'current_streak': streak
            })
            
        return Response(summary_data)

    @action(detail=False, methods=['GET'])
    def range(self, request):
        """
        Returns progress for habits within a date range.
        Query params: start_date (YYYY-MM-DD), end_date (YYYY-MM-DD)
        """
        user = request.user
        start_str = request.query_params.get('start_date')
        end_str = request.query_params.get('end_date')

        if not start_str or not end_str:
            return Response({"error": "start_date and end_date required (YYYY-MM-DD)"}, status=400)

        try:
            start_date = date.fromisoformat(start_str)
            end_date = date.fromisoformat(end_str)
        except ValueError:
            return Response({"error": "Invalid date format"}, status=400)

        if start_date > end_date:
            return Response({"error": "start_date must be before end_date"}, status=400)

        habits = Habit.objects.filter(user=user).order_by('created_at')
        progress_records = HabitProgress.objects.filter(
            habit__user=user,
            date__gte=start_date,
            date__lte=end_date,
            completed=True
        ).select_related('habit')

        progress_map = {}
        for p in progress_records:
            key = f"{p.habit_id}-{p.date.isoformat()}"
            progress_map[key] = True

        habit_list = []
        for habit in habits:
            habit_list.append({
                'id': habit.id,
                'name': habit.name,
                'color': getattr(habit, 'color', '#f97316'),
            })

        return Response({
            'habits': habit_list,
            'progress': progress_map,
            'start_date': start_str,
            'end_date': end_str,
        })
