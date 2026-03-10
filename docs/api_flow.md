# API Flow Diagram

```mermaid
sequenceDiagram
    participant Frontend
    participant AuthAPI
    participant HabitAPI
    participant ProgressAPI
    participant Database

    %% Authentication Flow
    Note over Frontend,Database: Authentication Flow
    Frontend->>AuthAPI: POST /api/auth/login/ {email, pwd}
    AuthAPI->>Database: Verify credentials
    Database-->>AuthAPI: Valid User
    AuthAPI-->>Frontend: JWT Access & Refresh Tokens

    %% Dashboard Loading
    Note over Frontend,Database: Fetch Dashboard
    Frontend->>ProgressAPI: GET /api/progress/summary/ (Bearer token)
    ProgressAPI->>Database: Fetch User Habits + Subquery Progress + Calculate Streaks
    Database-->>ProgressAPI: Habit Data list
    ProgressAPI-->>Frontend: 200 OK + JSON List of objects

    %% Mark Habit Complete Flow
    Note over Frontend,Database: Mark Habit Complete
    Frontend->>ProgressAPI: POST /api/progress/ {habit: 1, date: "2024-03-09", completed: true}
    ProgressAPI->>Database: get_or_create(habit=1, date="2024-03-09") -> save(completed=True)
    Database-->>ProgressAPI: Record Saved
    ProgressAPI->>Database: Re-calculate new streak length
    Database-->>ProgressAPI: Streak = 5
    ProgressAPI-->>Frontend: 200 OK or 201 Created + return {current_streak: 5}
    Frontend-->>Frontend: Update UI optimistically (no full refresh needed)
```
