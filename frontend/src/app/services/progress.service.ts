import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { HabitProgressSummary, ProgressUpdateResponse, WeeklyProgressResponse } from '../models/models';

@Injectable({
    providedIn: 'root'
})
export class ProgressService {
    private http = inject(HttpClient);
    private apiUrl = 'http://localhost:8000/api/progress/';

    getDashboardSummary(): Observable<HabitProgressSummary[]> {
        return this.http.get<HabitProgressSummary[]>(`${this.apiUrl}summary/`);
    }

    getWeeklyProgress(startDate: string, endDate: string): Observable<WeeklyProgressResponse> {
        return this.http.get<WeeklyProgressResponse>(
            `${this.apiUrl}range/?start_date=${startDate}&end_date=${endDate}`
        );
    }

    toggleProgress(habitId: number, date: string, completed: boolean): Observable<ProgressUpdateResponse> {
        return this.http.post<ProgressUpdateResponse>(this.apiUrl, {
            habit: habitId,
            date: date,
            completed: completed
        });
    }
}
