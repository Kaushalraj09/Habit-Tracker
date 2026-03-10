import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { User, LoginResponse } from '../models/models';
import { Router } from '@angular/router';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private http = inject(HttpClient);
    private router = inject(Router);

    private apiUrl = 'http://localhost:8000/api/auth/';
    private currentUserSubject = new BehaviorSubject<User | null>(null);

    public currentUser$ = this.currentUserSubject.asObservable();

    constructor() {
        this.checkInitialAuth();
    }

    private checkInitialAuth() {
        const token = localStorage.getItem('access_token');
        const email = localStorage.getItem('user_email');
        if (token) {
            this.currentUserSubject.next({ id: 0, email: email ?? 'User', created_at: '' } as User);
        }
    }

    login(credentials: { email: string, password: string }): Observable<LoginResponse> {
        return this.http.post<LoginResponse>(`${this.apiUrl}login/`, credentials).pipe(
            tap(res => {
                localStorage.setItem('access_token', res.access);
                localStorage.setItem('refresh_token', res.refresh);
                localStorage.setItem('user_email', credentials.email);
                this.currentUserSubject.next({ id: 0, email: credentials.email, created_at: '' } as User);
            })
        );
    }

    register(userData: any): Observable<User> {
        return this.http.post<User>(`${this.apiUrl}register/`, userData);
    }

    logout() {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user_email');
        this.currentUserSubject.next(null);
        this.router.navigate(['/login']);
    }

    getToken(): string | null {
        return localStorage.getItem('access_token');
    }

    isLoggedIn(): boolean {
        return !!this.getToken();
    }
}
