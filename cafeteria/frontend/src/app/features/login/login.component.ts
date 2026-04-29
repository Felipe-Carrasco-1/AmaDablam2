import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, MatCardModule, MatFormFieldModule,
            MatInputModule, MatButtonModule, MatProgressSpinnerModule,
            MatSnackBarModule, MatIconModule, MatDividerModule],
  template: `
    <div class="login-wrapper">
      <mat-card class="login-card">
        <mat-card-header>
          <div class="logo">☕</div>
          <mat-card-title>Cafetería</mat-card-title>
          <mat-card-subtitle>Sistema de gestión</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <mat-form-field appearance="outline">
              <mat-label>Usuario</mat-label>
              <input matInput formControlName="username" autocomplete="username">
              <mat-icon matPrefix>person</mat-icon>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Contraseña</mat-label>
              <input matInput [type]="hide ? 'password' : 'text'" formControlName="password" autocomplete="current-password">
              <mat-icon matPrefix>lock</mat-icon>
              <button mat-icon-button matSuffix type="button" (click)="hide = !hide">
                <mat-icon>{{ hide ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
            </mat-form-field>

            <button mat-raised-button color="primary" type="submit"
                    [disabled]="loading || form.invalid" class="login-btn">
              @if (loading) {
                <mat-spinner diameter="20" />
              } @else {
                Ingresar
              }
            </button>
          </form>
        </mat-card-content>

        <mat-divider style="margin: 0 16px;"></mat-divider>
        <mat-card-actions style="padding: 12px 16px; display:flex; justify-content:center;">
          <a routerLink="/recuperar-password" id="link-recuperar"
             style="color:#a1887f; font-size:0.85rem; text-decoration:none; display:flex; align-items:center; gap:4px;">
            <mat-icon style="font-size:16px;width:16px;height:16px;">help_outline</mat-icon>
            ¿Olvidaste tu contraseña?
          </a>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .login-wrapper {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #4e342e 0%, #795548 100%);
    }
    .login-card {
      width: 360px;
      padding: 16px;
      border-radius: 12px;
    }
    mat-card-header { flex-direction: column; align-items: center; margin-bottom: 24px; }
    .logo { font-size: 3rem; margin-bottom: 8px; }
    mat-card-title { font-size: 1.5rem !important; }
    form { display: flex; flex-direction: column; gap: 12px; margin-top: 16px; }
    .login-btn { height: 48px; font-size: 1rem; display: flex; align-items: center; justify-content: center; gap: 8px; }
  `]
})
export class LoginComponent {
  form: FormGroup;
  loading = false;
  hide = true;

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router, private snack: MatSnackBar) {
    // Redirigir si ya está logueado
    if (this.auth.isLoggedIn()) {
      const rol = this.auth.getRol();
      if (rol === 'ADMIN') this.router.navigate(['/admin']);
      else if (rol === 'CAJERO') this.router.navigate(['/cajero']);
      else this.router.navigate(['/stock']);
    }
    this.form = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  onSubmit() {
    if (this.form.invalid) return;
    this.loading = true;
    const username = this.form.value.username?.trim();
    const password = this.form.value.password?.trim();
    this.auth.login(username, password).subscribe({
      next: (res) => {
        const rol = res.user.rol_nombre;
        if (rol === 'ADMIN') this.router.navigate(['/admin']);
        else if (rol === 'CAJERO') this.router.navigate(['/cajero']);
        else this.router.navigate(['/stock']);
      },
      error: () => {
        this.snack.open('Usuario o contraseña incorrectos', 'Cerrar', { duration: 4000, panelClass: 'error' });
        this.loading = false;
      }
    });
  }
}
