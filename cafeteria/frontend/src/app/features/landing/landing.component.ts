import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.scss'
})
export class LandingComponent {
  isMenuOpen = false;

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  get isLoggedIn(): boolean {
    return this.auth.isLoggedIn();
  }

  get usuarioNombre(): string | null {
    const user = this.auth.currentUser();
    return user ? `${user.first_name} ${user.last_name}`.trim() || user.username : null;
  }

  constructor(private router: Router, private auth: AuthService) {}

  goToLogin(): void {
    if (this.auth.isLoggedIn()) {
      const rol = this.auth.getRol();
      if (rol === 'ADMIN') this.router.navigate(['/admin']);
      else if (rol === 'CAJERO') this.router.navigate(['/cajero']);
      else this.router.navigate(['/stock']);
    } else {
      this.router.navigate(['/login']);
    }
  }

  scrollToSection(sectionId: string): void {
    this.isMenuOpen = false;
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}
