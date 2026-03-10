import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
    selector: 'app-signup',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterModule],
    templateUrl: './signup.component.html',
    styleUrls: ['./signup.component.css'],
})
export class SignupComponent {
    signupForm: FormGroup;
    isLoading = false;
    errorMsg = '';

    private fb = inject(FormBuilder);
    private authService = inject(AuthService);
    private router = inject(Router);

    constructor() {
        this.signupForm = this.fb.group({
            fullName: ['', [Validators.required]],
            email: ['', [Validators.required, Validators.email]],
            password: ['', [Validators.required, Validators.minLength(6)]]
        });
    }

    onSubmit() {
        if (this.signupForm.valid) {
            this.isLoading = true;
            this.errorMsg = '';
            this.authService.register(this.signupForm.value).subscribe({
                next: () => {
                    // After successful signup, auto-login
                    this.authService.login(this.signupForm.value).subscribe({
                        next: () => this.router.navigate(['/dashboard']),
                        error: () => this.router.navigate(['/login'])
                    });
                },
                error: (err) => {
                    this.isLoading = false;
                    this.errorMsg = 'Failed to register. Email may be taken.';
                    console.error(err);
                }
            });
        }
    }
}
