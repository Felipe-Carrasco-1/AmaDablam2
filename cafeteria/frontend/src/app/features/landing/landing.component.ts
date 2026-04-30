import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

import { AuthService } from '../../core/services/auth.service';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.scss'
})
export class LandingComponent implements OnInit {
  isMenuOpen = false;
  clienteFidelidad: any = null;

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

  constructor(
    private router: Router, 
    private auth: AuthService,
    private api: ApiService
  ) {}

  ngOnInit() {
    const clienteId = localStorage.getItem('fidelidad_cliente_id');
    console.log('Buscando ID de fidelidad en este equipo:', clienteId);
    
    if (clienteId) {
      this.api.get<any>(`/clientes/publico/${clienteId}/`).subscribe({
        next: (res) => {
          console.log('Datos de fidelidad cargados:', res);
          this.clienteFidelidad = res;
        },
        error: (err) => {
          console.error('Error al cargar datos desde el servidor:', err);
        }
      });
    } else {
      console.log('No se encontró ninguna tarjeta guardada en este navegador.');
    }
  }

  goToLogin(): void {
    if (this.auth.isLoggedIn()) {
      const rol = this.auth.getRol();
      if (rol === 'ADMIN') this.router.navigate(['/admin']);
      else if (rol === 'CAJERO') this.router.navigate(['/cajero']);
      else if (rol === 'STOCK') this.router.navigate(['/stock']);
      else this.router.navigate(['/cliente/perfil']);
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
