import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Habit } from '../models/models';

@Injectable({
    providedIn: 'root'
})
export class HabitService {
    private http = inject(HttpClient);
    private apiUrl = 'http://localhost:8000/api/habits/';

    getHabits(): Observable<Habit[]> {
        return this.http.get<Habit[]>(this.apiUrl);
    }

    getHabit(id: number): Observable<Habit> {
        return this.http.get<Habit>(`${this.apiUrl}${id}/`);
    }

    createHabit(habit: Habit): Observable<Habit> {
        return this.http.post<Habit>(this.apiUrl, habit);
    }

    updateHabit(id: number, habit: Partial<Habit>): Observable<Habit> {
        return this.http.patch<Habit>(`${this.apiUrl}${id}/`, habit);
    }

    deleteHabit(id: number): Observable<any> {
        return this.http.delete(`${this.apiUrl}${id}/`);
    }
}
