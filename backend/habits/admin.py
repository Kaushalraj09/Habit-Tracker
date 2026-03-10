from django.contrib import admin
from .models import Habit

@admin.register(Habit)
class HabitAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'user', 'frequency', 'created_at')
    search_fields = ('name', 'user__email')
    list_filter = ('frequency',)
