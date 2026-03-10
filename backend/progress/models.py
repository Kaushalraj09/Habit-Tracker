from django.db import models
from habits.models import Habit
from datetime import timedelta, date

class HabitProgress(models.Model):
    """
    Model representing a daily instance of a habit.
    Keeps track of whether a user completed a specific habit on a specific date.
    """
    habit = models.ForeignKey(Habit, related_name='progress', on_delete=models.CASCADE)
    date = models.DateField()
    completed = models.BooleanField(default=False)

    class Meta:
        # A user can only have one progress entry per habit per day
        unique_together = ('habit', 'date')
        ordering = ['-date']

    def __str__(self):
        return f"{self.habit.name} - {self.date} - {'Completed' if self.completed else 'Pending'}"

    @classmethod
    def calculate_streak(cls, habit):
        """
        Calculates the current streak for a given habit.
        A streak is unbroken if the habit was completed today or yesterday and backwards.
        """
        completed_records = cls.objects.filter(habit=habit, completed=True).order_by('-date')
        if not completed_records.exists():
            return 0
            
        today = date.today()
        streak = 0
        
        # Check if the most recent completion is today or yesterday
        first_record = completed_records.first()
        if first_record.date not in [today, today - timedelta(days=1)]:
            # Streak broken!
            return 0

        current_date_check = first_record.date
        for record in completed_records:
            if record.date == current_date_check:
                streak += 1
                current_date_check -= timedelta(days=1)
            else:
                break
                
        return streak
