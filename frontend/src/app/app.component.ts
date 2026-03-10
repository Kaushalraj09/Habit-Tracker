import { Component, inject } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar.component';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-root',
    standalone: true,
    imports: [RouterOutlet, NavbarComponent, CommonModule],
    templateUrl: './app.component.html',
})
export class AppComponent {
    title = 'Habit Tracker';
    private router = inject(Router);

    get showNavbar(): boolean {
        const url = this.router.url;
        return !(url.includes('/login') || url.includes('/signup'));
    }
}
