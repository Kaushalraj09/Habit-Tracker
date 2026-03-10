import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { Observable } from 'rxjs';
import { User } from '../../models/models';

@Component({
    selector: 'app-navbar',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './navbar.component.html',
})
export class NavbarComponent {
    authService = inject(AuthService);
    currentUser$: Observable<User | null> = this.authService.currentUser$;

    logout() {
        this.authService.logout();
    }
}
