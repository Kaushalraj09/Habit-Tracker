import os
import django
from django.conf import settings

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'habit_tracker.settings')
django.setup()

from rest_framework.test import APIClient
from django.contrib.auth import get_user_model

User = get_user_model()
client = APIClient()

def test_backend():
    print("Testing Registration...")
    res = client.post('/api/auth/register/', {'email': 'testuser@example.com', 'password': 'testpassword123'})
    print(f"Registration Status: {res.status_code}")
    if res.status_code >= 400:
        print(f"Error: {res.data}")
    
    print("\nTesting Login...")
    res = client.post('/api/auth/login/', {'email': 'testuser@example.com', 'password': 'testpassword123'})
    print(f"Login Status: {res.status_code}")
    if res.status_code >= 400:
        print(f"Error: {res.data}")
        return
        
    token = res.data.get('access')
    client.credentials(HTTP_AUTHORIZATION='Bearer ' + token)

    print("\nTesting Me Endpoint...")
    res = client.get('/api/auth/me/')
    print(f"Me Endpoint Status: {res.status_code}")
    
    print("\nTesting Habit Creation...")
    res = client.post('/api/habits/', {'name': 'Test Habit', 'description': 'Testing', 'frequency': 'daily'})
    print(f"Create Habit Status: {res.status_code}")
    if res.status_code >= 400:
        print(f"Error: {res.data}")
        return
    habit_id = res.data.get('id')

    print("\nTesting Progress Recording...")
    res = client.post('/api/progress/', {'habit': habit_id, 'date': '2024-03-09', 'completed': True})
    print(f"Record Progress Status: {res.status_code}")
    if res.status_code >= 400:
        print(f"Error: {res.data}")
        
    print("\nTesting Progress Summary...")
    res = client.get('/api/progress/summary/')
    print(f"Progress Summary Status: {res.status_code}")
    if res.status_code >= 400:
        print(f"Error: {res.data}")
    else:
        print(f"Summary Data: {res.data}")

if __name__ == '__main__':
    test_backend()
