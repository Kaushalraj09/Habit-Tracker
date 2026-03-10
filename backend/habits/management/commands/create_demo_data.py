from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from habits.models import Habit
from progress.models import HabitProgress
from datetime import date, timedelta

User = get_user_model()

class Command(BaseCommand):
    help = 'Generates demo data for the Habit Tracker application'

    def handle(self, *args, **kwargs):
        self.stdout.write('Generating demo data...')

        # 1. Create a demo user if it doesn't exist
        email = 'demo@example.com'
        password = 'password123'
        
        user, created = User.objects.get_or_create(email=email)
        if created:
            user.set_password(password)
            user.save()
            self.stdout.write(self.style.SUCCESS(f'Created demo user: {email} / {password}'))
        else:
            self.stdout.write(f'Demo user {email} already exists.')

        # 2. Create sample habits
        habits_data = [
            {'name': 'Workout', 'description': '30 mins of gym or run', 'frequency': 'daily'},
            {'name': 'Drink Water', 'description': '2 Liters per day', 'frequency': 'daily'},
            {'name': 'Read Book', 'description': '10 pages before sleep', 'frequency': 'daily'},
            {'name': 'Meditate', 'description': '10 minutes morning meditation', 'frequency': 'daily'}
        ]

        habits = []
        for h_data in habits_data:
            habit, h_created = Habit.objects.get_or_create(
                user=user,
                name=h_data['name'],
                defaults={'description': h_data['description'], 'frequency': h_data['frequency']}
            )
            habits.append(habit)
            if h_created:
               self.stdout.write(self.style.SUCCESS(f"Created habit: {habit.name}"))

        # 3. Create sample progress (streaks)
        today = date.today()
        
        # Workout: 5 day streak
        for i in range(5):
            HabitProgress.objects.get_or_create(
                habit=habits[0], 
                date=today - timedelta(days=i), 
                defaults={'completed': True}
            )

        # Drink Water: 10 day streak (completed today)
        for i in range(10):
            HabitProgress.objects.get_or_create(
                habit=habits[1], 
                date=today - timedelta(days=i), 
                defaults={'completed': True}
            )
            
        # Read Book: 2 day streak
        for i in range(2):
            HabitProgress.objects.get_or_create(
                habit=habits[2], 
                date=today - timedelta(days=i), 
                defaults={'completed': True}
            )

        # Meditate: 0 day streak (missed yesterday, completed today)
        HabitProgress.objects.get_or_create(habit=habits[3], date=today, defaults={'completed': True})

        self.stdout.write(self.style.SUCCESS('Successfully generated demo data!'))
