# Daily Habit Tracker

A modern, production-ready Daily Habit Tracker Web Application. 
Built with **Angular 17+** on the frontend and **Django REST Framework** on the backend, fully containerized using Docker.

## Project Overview
This application allows users to register, log in, create daily habits, and track their progress through an intuitive dashboard. It features streak calculations to keep users motivated and uses robust JWT authentication for security.

## Features
- **User Authentication:** Secure Signup, Login, and Logout using Django REST SimpleJWT. Profile state is managed securely on the frontend.
- **Habit Management:** Users can create custom habits with names, descriptions, and tracking frequencies.
- **Daily Progress Tracking:** A clean dashboard allows users to mark habits as completed for the day.
- **Streak Calculation:** Automatic tracking of current and longest streaks based on continuous daily completions.
- **Responsive UI:** Built with Tailwind CSS, ensuring the app looks great on both desktop and mobile devices.
- **Demo Data Generation:** Includes a management script to quickly populate the database with a test user and sample habits with streaks.
- **Dockerized:** Fully orchestrated with Docker Compose for seamless local development.

## Tech Stack
### Frontend
- **Framework:** Angular 17+ (Standalone Components)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Routing:** Angular Router with Auth Guards
- **HTTP client:** Angular HttpClient with JWT Interceptors

### Backend
- **Framework:** Django & Django REST Framework
- **Language:** Python 3.12
- **Database:** PostgreSQL 15
- **Authentication:** JWT (rest_framework_simplejwt)

### Infrastructure
- Docker & Docker Compose
- Gunicorn (WSGI HTTP Server)
- Nginx (Frontend static serving in production)

## Folder Structure
```text
habit-tracker/
│
├── backend/               # Django REST Framework application
│   ├── habit_tracker/     # Core Django settings & main URLs
│   ├── users/             # Custom User model & Auth endpoints
│   ├── habits/            # Habit models & ViewSets
│   ├── progress/          # HabitProgress models & Streak logic
│   ├── Dockerfile         # Python + Gunicorn Docker config
│   ├── manage.py          
│   └── requirements.txt   
│
├── frontend/              # Angular 17+ application
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/# Reusable UI (Navbar, HabitCreate)
│   │   │   ├── pages/     # Routed Views (Login, Signup, Dashboard)
│   │   │   ├── services/  # HTTP Data Fetching & Auth State
│   │   │   ├── models/    # TypeScript Interfaces
│   │   │   ├── guards/    # Route Protection (AuthGuard)
│   │   │   └── interceptors/# JWT Attachments
│   ├── Dockerfile         # Node build + Nginx static serving
│   ├── tailwind.config.js
│   └── package.json
│
├── docs/                  # Architecture & Flow Diagrams (Mermaid/Markdown)
│   ├── wireframes.md
│   ├── database_schema.md
│   ├── api_flow.md
│   └── user_flow.md
│
├── docker-compose.yml     # Orchestrates DB, Backend, and Frontend
└── README.md
```

## Installation & Setup Steps

### Prerequisites
- [Docker](https://docs.docker.com/get-docker/) & Docker Compose
- *Alternative Local Dev:* Node.js 20+, Python 3.12+, PostgreSQL

### Running via Docker (Recommended)
This is the easiest way to get the entire stack running.

1. **Clone or navigate to the repository:**
   ```bash
   cd habit-tracker
   ```

2. **Start the containers:**
   ```bash
   docker-compose up --build
   ```
   *Note: This will automatically spin up the database, apply Django migrations, generate demo data, start the backend server, and serve the frontend.*

3. **Access the application:**
   - Frontend UI: http://localhost:80
   - Backend API: http://localhost:8000/api/

### Testing Demo Data
A script (`create_demo_data`) automatically runs on Docker startup.
- **Email:** `demo@example.com`
- **Password:** `password123`
You can log in with these credentials to see pre-populated habits and streaks!

---

## API Documentation

### Authentication (`users` app)
| Endpoint | Method | Description | Payload Example |
|---|---|---|---|
| `/api/auth/register/` | POST | Register a new user | `{"email": "user@test.com", "password": "secure123"}` |
| `/api/auth/login/` | POST | Login and receive JWT tokens | `{"email": "user@test.com", "password": "secure123"}` |
| `/api/auth/login/refresh/` | POST | Refresh an expired access token | `{"refresh": "eyJ…"}` |
| `/api/auth/me/` | GET | Get current authenticated user details | Header: `Authorization: Bearer <token>` |

### Habits (`habits` app)
*(All endpoints require Auth Token)*
| Endpoint | Method | Description | Payload Example |
|---|---|---|---|
| `/api/habits/` | GET | List all habits for current user | - |
| `/api/habits/` | POST | Create a new habit | `{"name": "Read", "description": "10 pgs", "frequency": "daily"}` |
| `/api/habits/<id>/` | PATCH | Update a specific habit | `{"name": "Read More"}` |
| `/api/habits/<id>/` | DELETE | Delete a habit | - |

### Progress tracker (`progress` app)
*(All endpoints require Auth Token)*
| Endpoint | Method | Description | Payload Example |
|---|---|---|---|
| `/api/progress/summary/` | GET | Get dashboard summary (habits + today's status + streak) | - |
| `/api/progress/` | POST | Toggle or record completion for a date | `{"habit": 1, "date": "2024-03-09", "completed": true}` |

---

## Code Quality & Architecture Highlights

- **Clean Architecture:** Separation of concerns is maintained. Django apps are separated by feature (`users`, `habits`, `progress`). Angular follows the Service-Layer pattern, segregating view logic (Components) from data access logic (Services).
- **SOLID Principles:** Interfaces and decorators are heavily used in Angular to ensure Single Responsibility and Dependency Inversion (via `inject()`).
- **Security:** API uses stateless JWTs. Passwords are argon2/PBKDF2 hashed by default in Django. CORS is configured tightly (can be restricted for prod).
- **Resilience:** Defensive programming is used inside the streak calculator and progress updaters. Optimistic UI updates on the frontend revert gracefully if the server request fails.

I have diffrent type of chages to commit

