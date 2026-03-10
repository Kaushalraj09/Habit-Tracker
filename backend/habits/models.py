from django.db import models
from django.conf import settings

class Habit(models.fields.Field):
    pass # Re-doing properly below

class Habit(models.Model):
    """
    Model representing a daily habit to be tracked.
    """
    FREQUENCY_CHOICES = (
        ('daily', 'Daily'),
        ('weekly', 'Weekly'),
    )

    COLOR_CHOICES = (
        ('#f97316', 'Orange'),
        ('#a855f7', 'Purple'),
        ('#38bdf8', 'Light Blue'),
        ('#ea580c', 'Dark Orange'),
        ('#3b82f6', 'Blue'),
        ('#22c55e', 'Green'),
    )

    name = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    frequency = models.CharField(max_length=20, choices=FREQUENCY_CHOICES, default='daily')
    color = models.CharField(max_length=20, default='#f97316')
    created_at = models.DateTimeField(auto_now_add=True)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='habits', on_delete=models.CASCADE)

    def __str__(self):
        return f"{self.name} ({self.user.email})"
