import { Component, OnInit, OnDestroy, inject, signal, computed, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProgressService } from '../../services/progress.service';
import { HabitService } from '../../services/habit.service';
import { AuthService } from '../../services/auth.service';
import {
    HabitProgressSummary,
    WeeklyProgressResponse,
} from '../../models/models';
import { HabitCreateComponent } from '../../components/habit-create/habit-create.component';

type ViewPeriod = 'week' | 'month' | 'year' | 'all';
type DisplayMode = 'grid' | 'list';

function getMonday(d: Date): Date {
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
}

function getWeekDates(weekStart: Date): Date[] {
    const dates: Date[] = [];
    const start = new Date(weekStart);
    for (let i = 0; i < 7; i++) {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        dates.push(d);
    }
    return dates;
}

function formatDateKey(d: Date): string {
    return d.toISOString().split('T')[0];
}

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, HabitCreateComponent],
    templateUrl: './dashboard.component.html',
    styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit, OnDestroy {
    progressService = inject(ProgressService);
    habitService = inject(HabitService);
    authService = inject(AuthService);

    habits = signal<HabitProgressSummary[]>([]);
    weeklyData = signal<WeeklyProgressResponse | null>(null);
    isLoading = signal(true);
    viewPeriod = signal<ViewPeriod>('week');
    displayMode = signal<DisplayMode>('grid');

    weekOffset = signal(0);
    dayOffset = signal(0);
    openMenuId = signal<number | null>(null);

    todayDate = new Date();
    displayName = 'User';
    private sub = this.authService.currentUser$.subscribe((u) => {
        const part = (u?.email ?? 'User').split('@')[0];
        this.displayName = part ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase() : 'User';
    });

    bedtimeHour = 22;
    bedtimeMinute = 0;

    ngOnInit() {
        this.loadBedtimePref();
        this.loadDashboard();
    }

    ngOnDestroy() {
        this.sub.unsubscribe();
    }

    @HostListener('document:click')
    onDocumentClick() {
        this.closeMenu();
    }

    private loadBedtimePref() {
        const stored = localStorage.getItem('habit_bedtime');
        if (stored) {
            const [h, m] = stored.split(':').map(Number);
            this.bedtimeHour = h;
            this.bedtimeMinute = m ?? 0;
        }
    }

    get timeUntilBedtime(): string {
        const now = new Date();
        const bedtime = new Date(now);
        bedtime.setHours(this.bedtimeHour, this.bedtimeMinute, 0, 0);
        if (bedtime <= now) {
            bedtime.setDate(bedtime.getDate() + 1);
        }
        const diff = bedtime.getTime() - now.getTime();
        const hrs = Math.floor(diff / (1000 * 60 * 60));
        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        return `${hrs} hrs ${mins} mins`;
    }

    weekStart = computed(() => {
        const today = new Date();
        const monday = getMonday(new Date(today));
        monday.setDate(monday.getDate() + this.weekOffset() * 7);
        return monday;
    });

    weekDates = computed(() => getWeekDates(new Date(this.weekStart())));

    selectedDayDate = computed(() => {
        const d = new Date(this.todayDate);
        d.setDate(d.getDate() + this.dayOffset());
        return d;
    });

    weekLabel = computed(() => {
        const start = this.weekDates()[0];
        const end = this.weekDates()[6];
        const fmt = (x: Date) =>
            x.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' });
        return `${fmt(start)} - ${fmt(end)}`;
    });

    dailyHabits = computed(() => {
        const habits = this.habits();
        const selectedDate = this.selectedDayDate();
        const dateKey = formatDateKey(selectedDate);
        const todayKey = formatDateKey(this.todayDate);
        const isToday = dateKey === todayKey;

        return habits.map((h) => {
            const completed = isToday
                ? h.completed_today
                : this.getProgressForDate(h.id, dateKey);
            return { ...h, completed };
        });
    });

    dailyProgressPercent = computed(() => {
        const list = this.dailyHabits();
        if (list.length === 0) return 0;
        const done = list.filter((h) => h.completed).length;
        return Math.round((done / list.length) * 100);
    });

    weeklyProgressPercent = computed(() => {
        const data = this.weeklyData();
        const habits = data?.habits ?? [];
        if (habits.length === 0 || !data) return 0;
        const days = this.weekDates();
        let total = 0;
        let completed = 0;
        for (const h of habits) {
            for (const d of days) {
                total++;
                const key = `${h.id}-${formatDateKey(d)}`;
                if (data.progress[key]) completed++;
            }
        }
        return total > 0 ? Math.round((completed / total) * 100) : 0;
    });

    loadDashboard() {
        this.isLoading.set(true);
        this.progressService.getDashboardSummary().subscribe({
            next: (data) => {
                this.habits.set(data);
                this.isLoading.set(false);
                this.loadWeeklyProgress();
            },
            error: (err) => {
                console.error('Failed to load dashboard', err);
                this.isLoading.set(false);
            },
        });
    }

    loadWeeklyProgress() {
        const start = this.weekDates()[0];
        const end = this.weekDates()[6];
        const startStr = formatDateKey(start);
        const endStr = formatDateKey(end);
        this.progressService.getWeeklyProgress(startStr, endStr).subscribe({
            next: (data) => this.weeklyData.set(data),
            error: () => this.weeklyData.set(null),
        });
    }

    getProgressForDate(habitId: number, dateKey: string): boolean {
        const data = this.weeklyData();
        if (!data) return false;
        return !!data.progress[`${habitId}-${dateKey}`];
    }

    isCompletedInGrid(habitId: number, d: Date): boolean {
        const data = this.weeklyData();
        if (!data) return false;
        const key = `${habitId}-${formatDateKey(d)}`;
        return !!data.progress[key];
    }

    isFutureDate(d: Date): boolean {
        return d > this.todayDate;
    }

    prevWeek() {
        this.weekOffset.update((o) => o - 1);
        this.loadWeeklyProgress();
    }

    nextWeek() {
        this.weekOffset.update((o) => o + 1);
        this.loadWeeklyProgress();
    }

    prevDay() {
        this.dayOffset.update((o) => o - 1);
        this.syncWeekToSelectedDay();
    }

    nextDay() {
        this.dayOffset.update((o) => o + 1);
        this.syncWeekToSelectedDay();
    }

    private syncWeekToSelectedDay() {
        const selected = this.selectedDayDate();
        const weekStart = this.weekStart();
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);
        if (selected < weekStart || selected > weekEnd) {
            const today = new Date();
            const refMonday = getMonday(new Date(today));
            const selectedMonday = getMonday(new Date(selected));
            const diffDays = Math.round((selectedMonday.getTime() - refMonday.getTime()) / (1000 * 60 * 60 * 24));
            this.weekOffset.set(Math.round(diffDays / 7));
            this.loadWeeklyProgress();
        }
    }

    setViewPeriod(p: ViewPeriod) {
        this.viewPeriod.set(p);
        // In a real app, this might trigger different data fetching 
        // or a different summary calculation. For now, we update the UI signal.
        if (p !== 'week') {
            console.log(`View period changed to ${p}. Statistics would be updated here.`);
        }
    }

    setDisplayMode(m: DisplayMode) {
        this.displayMode.set(m);
    }

    toggleProgressForDate(habitId: number, date: Date) {
        if (this.isFutureDate(date)) return;

        const dateKey = formatDateKey(date);
        const isToday = dateKey === formatDateKey(this.todayDate);

        // Find the habit to get its current status
        const habit = this.habits().find(h => h.id === habitId);
        if (!habit) return;

        const currentCompleted = isToday ? habit.completed_today : this.getProgressForDate(habitId, dateKey);
        const newStatus = !currentCompleted;

        // Optimistic update
        if (isToday) {
            this.habits.update(list => list.map(h =>
                h.id === habitId ? { ...h, completed_today: newStatus } : h
            ));
        } else {
            // Update weeklyData signal for non-today grid cells
            this.weeklyData.update(data => {
                if (!data) return null;
                return {
                    ...data,
                    progress: {
                        ...data.progress,
                        [`${habitId}-${dateKey}`]: newStatus
                    }
                };
            });
        }

        this.progressService.toggleProgress(habitId, dateKey, newStatus).subscribe({
            next: () => {
                // Refresh to ensure streaks and state are 100% correct from server
                this.loadDashboard();
            },
            error: (err) => {
                console.error('Failed to update progress', err);
                // Revert optimistic update
                this.loadDashboard();
            }
        });
    }

    toggleCompletion(habit: HabitProgressSummary) {
        this.toggleProgressForDate(habit.id, this.selectedDayDate());
    }

    onHabitCreated() {
        this.loadDashboard();
    }

    toggleHabitMenu(habitId: number) {
        this.openMenuId.update((id) => (id === habitId ? null : habitId));
    }

    closeMenu() {
        this.openMenuId.set(null);
    }

    editHabit(habit: HabitProgressSummary) {
        const newName = prompt('Edit habit name:', habit.name);
        if (newName && newName.trim()) {
            this.habitService.updateHabit(habit.id, { name: newName.trim() }).subscribe({
                next: () => this.loadDashboard(),
                error: (err) => console.error(err),
            });
        }
    }

    deleteHabit(habit: HabitProgressSummary, e: Event) {
        e.stopPropagation();
        if (confirm(`Delete habit "${habit.name}"?`)) {
            this.habitService.deleteHabit(habit.id).subscribe({
                next: () => this.loadDashboard(),
                error: (err) => console.error(err),
            });
        }
    }

    getHabitColor(habit: any): string {
        return habit?.color ?? '#f97316';
    }

    selectedDateFormatted = computed(() => {
        const d = this.selectedDayDate();
        return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    });
}
