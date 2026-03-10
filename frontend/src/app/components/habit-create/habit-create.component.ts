import { Component, EventEmitter, Output, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HabitService } from '../../services/habit.service';
import { Habit } from '../../models/models';

@Component({
    selector: 'app-habit-create',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './habit-create.component.html',
})
export class HabitCreateComponent {
    @Input() modalMode = false;
    @Output() habitCreated = new EventEmitter<Habit>();

    isModalOpen = false;

    habitForm: FormGroup;
    isSubmitting = false;

    habitColors = ['#f97316', '#a855f7', '#38bdf8', '#ea580c', '#3b82f6', '#22c55e'];

    private fb = inject(FormBuilder);
    private habitService = inject(HabitService);

    constructor() {
        this.habitForm = this.fb.group({
            name: ['', Validators.required],
            description: [''],
            frequency: ['daily', Validators.required],
            color: ['#f97316', Validators.required]
        });
    }

    onSubmit() {
        if (this.habitForm.valid) {
            this.isSubmitting = true;
            this.habitService.createHabit(this.habitForm.value).subscribe({
                next: (habit) => {
                    this.habitCreated.emit(habit);
                    this.habitForm.reset({ frequency: 'daily', color: '#f97316' });
                    this.isSubmitting = false;
                    this.isModalOpen = false;
                },
                error: (err) => {
                    console.error(err);
                    this.isSubmitting = false;
                }
            });
        }
    }
}
