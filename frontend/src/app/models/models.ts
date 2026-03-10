export interface User {
    id: number;
    email: string;
    created_at: string;
}

export interface LoginResponse {
    access: string;
    refresh: string;
}

export interface Habit {
    id?: number;
    name: string;
    description: string;
    frequency: string;
    color?: string;
    created_at?: string;
    user?: number;
}

export interface HabitProgressSummary {
    id: number;
    name: string;
    description: string;
    frequency: string;
    color: string;
    completed_today: boolean;
    current_streak: number;
}

export interface WeeklyProgressResponse {
    habits: { id: number; name: string; color: string }[];
    progress: Record<string, boolean>;
    start_date: string;
    end_date: string;
}

export interface ProgressUpdateResponse {
    id: number;
    habit: number;
    date: string;
    completed: boolean;
    current_streak: number;
}
