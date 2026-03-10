# Database Schema Diagram

```mermaid
erDiagram
    User ||--o{ Habit : "creates"
    Habit ||--o{ HabitProgress : "tracks"
    
    User {
        int id PK
        string email
        string password
        datetime created_at
        boolean is_active
        boolean is_staff
    }
    
    Habit {
        int id PK
        int user_id FK
        string name
        string description
        string frequency
        datetime created_at
    }
    
    HabitProgress {
        int id PK
        int habit_id FK
        date target_date
        boolean completed
    }
```
