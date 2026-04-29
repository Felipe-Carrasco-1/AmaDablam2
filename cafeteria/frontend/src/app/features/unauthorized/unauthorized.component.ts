import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [MatButtonModule, MatIconModule],
  template: `
    <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;gap:16px">
      <mat-icon style="font-size:64px;width:64px;height:64px;color:#c62828">block</mat-icon>
      <h2>Sin autorización</h2>
      <p>No tienes permisos para acceder a esta sección.</p>
      <button mat-raised-button color="primary" (click)="volver()">Volver al inicio</button>
    </div>
  `
})
export class UnauthorizedComponent {
  constructor(private router: Router) {}
  volver() { this.router.navigate(['/login']); }
}
