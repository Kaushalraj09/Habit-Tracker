# User Flow Diagram

```mermaid
flowchart TD
    Start((Start Application)) --> CheckAuth{Is Authenticated?}
    
    CheckAuth -- Yes --> Dashboard[Dashboard View]
    CheckAuth -- No --> Login[Login Page]
    
    Login --> NeedAccount{Need an account?}
    NeedAccount -- Yes --> Signup[Sign Up Route]
    NeedAccount -- No --> EnterCreds
    
    Signup --> |Enters details| CallReg[POST /api/auth/register/]
    CallReg --> |Auto Login| Dashboard
    
    EnterCreds[Enter Email & Password] --> CallLogin[POST /api/auth/login/]
    CallLogin --> |Stores JWT in localStorage| Dashboard
    
    Dashboard --> CreateNewHabit[Fill in 'Create Habit' Form]
    CreateNewHabit --> |Submit| CallCreateHabit[POST /api/habits/]
    CallCreateHabit --> Dashboard
    
    Dashboard --> ClickCompletion[Check/Uncheck a habit for today]
    ClickCompletion --> OptimisticUpdate[UI state updates instantly]
    OptimisticUpdate --> AuthReq[Appends Bearer Token to Request]
    AuthReq --> CallProgress[POST /api/progress/]
    CallProgress --> |Returns new Streak count| VerifyUpdate[Streak number updates]
    
    Dashboard --> Logout[Click Logout button]
    Logout --> ClearTokens[Remove localStorage tokens]
    ClearTokens --> CheckAuth
```
