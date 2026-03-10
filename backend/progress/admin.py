from django.contrib import admin
from .models import HabitProgress

@admin.register(HabitProgress)
class HabitProgressAdmin(admin.ModelAdmin):
    list_display = ('id', 'habit', 'date', 'completed')
    list_filter = ('date', 'completed')
