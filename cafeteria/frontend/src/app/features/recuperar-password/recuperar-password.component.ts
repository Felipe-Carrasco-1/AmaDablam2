import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatStepperModule } from '@angular/material/stepper';
import { MatDividerModule } from '@angular/material/divider';

const API = 'http://127.0.0.1:8000/api';

function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  const pw = group.get('new_password')?.value;
  const confirm = group.get('confirm_password')?.value;
  return pw && confirm && pw !== confirm ? { mismatch: true } : null;
}

@Component({
  selector: 'app-recuperar-password',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterModule,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatProgressSpinnerModule, MatIconModule,
    MatSnackBarModule, MatStepperModule, MatDividerModule
  ],
  template: `
    <div class="rp-wrapper">
      <mat-card class="rp-card">

        <!-- Header -->
        <div class="rp-header">
          <div class="logo-ring">
            <span class="logo-emoji">☕</span>
          </div>
          <h1 class="rp-title">Recuperar Contraseña</h1>
          <p class="rp-subtitle">Cafetería · Sistema de gestión</p>
        </div>

        <!-- PASO 1 – Correo -->
        <div class="step-panel" *ngIf="step === 1">
          <div class="step-badge">
            <mat-icon>email</mat-icon>
            <span>Paso 1 de 2 · Ingresa tu correo</span>
          </div>
          <p class="step-desc">
            Ingresa el correo electrónico asociado a tu cuenta y recibirás un enlace de recuperación.
          </p>
          <form [formGroup]="emailForm" (ngSubmit)="solicitarRecuperacion()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Correo electrónico</mat-label>
              <input matInput formControlName="email" type="email"
                     placeholder="usuario@cafeteria.cl" autocomplete="email" id="email-input">
              <mat-icon matPrefix>alternate_email</mat-icon>
              <mat-error *ngIf="emailForm.get('email')?.hasError('required')">
                El correo es requerido
              </mat-error>
              <mat-error *ngIf="emailForm.get('email')?.hasError('email')">
                Ingresa un correo válido
              </mat-error>
            </mat-form-field>

            <button mat-raised-button color="primary" type="submit" id="btn-solicitar"
                    [disabled]="loading || emailForm.invalid" class="action-btn">
              <mat-spinner *ngIf="loading" diameter="20"></mat-spinner>
              <mat-icon *ngIf="!loading">send</mat-icon>
              <span *ngIf="!loading">Enviar solicitud</span>
            </button>
          </form>
        </div>

        <!-- PASO 2 – Nueva contraseña -->
        <div class="step-panel" *ngIf="step === 2">
          <div class="step-badge success-badge">
            <mat-icon>lock_reset</mat-icon>
            <span>Paso 2 de 2 · Establece tu nueva contraseña</span>
          </div>
          <div class="demo-notice" *ngIf="resetToken">
            <mat-icon>info</mat-icon>
            <span><strong>Modo demo:</strong> Se generó un token de recuperación. En producción llegaría a tu correo.</span>
          </div>
          <form [formGroup]="resetForm" (ngSubmit)="confirmarReset()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Nueva contraseña</mat-label>
              <input matInput [type]="hideNew ? 'password' : 'text'"
                     formControlName="new_password" id="new-password-input" autocomplete="new-password">
              <mat-icon matPrefix>lock</mat-icon>
              <button mat-icon-button matSuffix type="button" (click)="hideNew = !hideNew">
                <mat-icon>{{ hideNew ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
              <mat-hint>Mínimo 6 caracteres</mat-hint>
              <mat-error *ngIf="resetForm.get('new_password')?.hasError('required')">
                La contraseña es requerida
              </mat-error>
              <mat-error *ngIf="resetForm.get('new_password')?.hasError('minlength')">
                Mínimo 6 caracteres
              </mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Confirmar contraseña</mat-label>
              <input matInput [type]="hideConfirm ? 'password' : 'text'"
                     formControlName="confirm_password" id="confirm-password-input" autocomplete="new-password">
              <mat-icon matPrefix>lock_outline</mat-icon>
              <button mat-icon-button matSuffix type="button" (click)="hideConfirm = !hideConfirm">
                <mat-icon>{{ hideConfirm ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
              <mat-error *ngIf="resetForm.hasError('mismatch')">
                Las contraseñas no coinciden
              </mat-error>
            </mat-form-field>

            <button mat-raised-button color="primary" type="submit" id="btn-confirmar"
                    [disabled]="loading || resetForm.invalid" class="action-btn">
              <mat-spinner *ngIf="loading" diameter="20"></mat-spinner>
              <mat-icon *ngIf="!loading">check_circle</mat-icon>
              <span *ngIf="!loading">Restablecer contraseña</span>
            </button>
          </form>
        </div>

        <!-- PASO 3 – Éxito -->
        <div class="step-panel success-panel" *ngIf="step === 3">
          <div class="success-icon">
            <mat-icon>verified</mat-icon>
          </div>
          <h2 class="success-title">¡Contraseña restablecida!</h2>
          <p class="success-msg">
            Tu contraseña fue actualizada exitosamente. Ya puedes iniciar sesión con tu nueva contraseña.
          </p>
          <button mat-raised-button color="primary" id="btn-ir-login"
                  class="action-btn" (click)="irLogin()">
            <mat-icon>login</mat-icon>
            Ir al inicio de sesión
          </button>
        </div>

        <!-- Footer -->
        <mat-divider class="divider"></mat-divider>
        <div class="footer-link">
          <a routerLink="/login" id="link-volver-login">
            <mat-icon>arrow_back</mat-icon> Volver al inicio de sesión
          </a>
        </div>

      </mat-card>
    </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

    :host { font-family: 'Inter', sans-serif; }

    .rp-wrapper {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #1a0a00 0%, #3e2000 40%, #5d3a1a 70%, #795548 100%);
      padding: 24px 16px;
      position: relative;
      overflow: hidden;
    }

    .rp-wrapper::before {
      content: '';
      position: absolute;
      inset: 0;
      background:
        radial-gradient(circle at 20% 20%, rgba(121,85,72,0.3) 0%, transparent 50%),
        radial-gradient(circle at 80% 80%, rgba(62,32,0,0.4) 0%, transparent 50%);
      pointer-events: none;
    }

    .rp-card {
      width: 100%;
      max-width: 420px;
      background: rgba(30, 15, 5, 0.92);
      backdrop-filter: blur(20px);
      border: 1px solid rgba(121, 85, 72, 0.35);
      border-radius: 20px;
      padding: 0;
      box-shadow:
        0 8px 32px rgba(0,0,0,0.6),
        0 0 0 1px rgba(255,255,255,0.04),
        inset 0 1px 0 rgba(255,255,255,0.06);
      position: relative;
      z-index: 1;
      overflow: hidden;
    }

    /* Header */
    .rp-header {
      text-align: center;
      padding: 36px 32px 24px;
      background: linear-gradient(180deg, rgba(121,85,72,0.2) 0%, transparent 100%);
      border-bottom: 1px solid rgba(121,85,72,0.2);
    }

    .logo-ring {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background: linear-gradient(135deg, #795548, #4e342e);
      border: 2px solid rgba(121,85,72,0.6);
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 16px;
      box-shadow: 0 0 20px rgba(121,85,72,0.4);
      animation: pulse-glow 3s ease-in-out infinite;
    }

    @keyframes pulse-glow {
      0%, 100% { box-shadow: 0 0 20px rgba(121,85,72,0.4); }
      50%       { box-shadow: 0 0 35px rgba(121,85,72,0.7); }
    }

    .logo-emoji { font-size: 2.4rem; line-height: 1; }

    .rp-title {
      margin: 0 0 6px;
      font-size: 1.5rem;
      font-weight: 700;
      color: #f5ebe0;
      letter-spacing: -0.3px;
    }

    .rp-subtitle {
      margin: 0;
      font-size: 0.85rem;
      color: rgba(255,255,255,0.4);
      font-weight: 400;
    }

    /* Steps */
    .step-panel {
      padding: 28px 32px;
    }

    .step-badge {
      display: flex;
      align-items: center;
      gap: 8px;
      background: rgba(121,85,72,0.18);
      border: 1px solid rgba(121,85,72,0.3);
      border-radius: 8px;
      padding: 8px 14px;
      margin-bottom: 20px;
      font-size: 0.82rem;
      font-weight: 500;
      color: #d7b89a;
    }

    .step-badge mat-icon { font-size: 18px; width: 18px; height: 18px; color: #a1887f; }

    .success-badge {
      background: rgba(67,160,71,0.15);
      border-color: rgba(67,160,71,0.3);
      color: #a5d6a7;
    }
    .success-badge mat-icon { color: #81c784; }

    .step-desc {
      font-size: 0.9rem;
      color: rgba(255,255,255,0.55);
      margin: 0 0 20px;
      line-height: 1.6;
    }

    /* Demo notice */
    .demo-notice {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      background: rgba(255, 193, 7, 0.08);
      border: 1px solid rgba(255, 193, 7, 0.25);
      border-radius: 8px;
      padding: 12px 14px;
      margin-bottom: 20px;
      font-size: 0.82rem;
      color: rgba(255, 213, 79, 0.85);
      line-height: 1.5;
    }

    .demo-notice mat-icon { font-size: 18px; width: 18px; height: 18px; flex-shrink: 0; margin-top: 1px; }

    /* Form fields */
    form { display: flex; flex-direction: column; gap: 16px; }

    .full-width { width: 100%; }

    ::ng-deep .rp-card .mat-mdc-form-field {
      --mdc-outlined-text-field-container-shape: 10px;
    }

    ::ng-deep .rp-card .mat-mdc-text-field-wrapper {
      background: rgba(255,255,255,0.04) !important;
    }

    ::ng-deep .rp-card .mat-mdc-floating-label { color: rgba(255,255,255,0.5) !important; }
    ::ng-deep .rp-card .mdc-notched-outline__leading,
    ::ng-deep .rp-card .mdc-notched-outline__notch,
    ::ng-deep .rp-card .mdc-notched-outline__trailing {
      border-color: rgba(121,85,72,0.45) !important;
    }
    ::ng-deep .rp-card .mat-mdc-form-field:hover .mdc-notched-outline__leading,
    ::ng-deep .rp-card .mat-mdc-form-field:hover .mdc-notched-outline__notch,
    ::ng-deep .rp-card .mat-mdc-form-field:hover .mdc-notched-outline__trailing {
      border-color: rgba(121,85,72,0.8) !important;
    }
    ::ng-deep .rp-card input.mat-mdc-input-element { color: #f5ebe0 !important; }
    ::ng-deep .rp-card .mat-icon[matPrefix] { color: rgba(161,136,127,0.8); margin-right: 4px; }

    .action-btn {
      height: 50px;
      font-size: 1rem;
      font-weight: 600;
      letter-spacing: 0.3px;
      border-radius: 10px !important;
      background: linear-gradient(135deg, #8d6e63, #5d4037) !important;
      color: #fff !important;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      transition: transform 0.2s, box-shadow 0.2s;
      box-shadow: 0 4px 16px rgba(93,64,55,0.5) !important;
    }

    .action-btn:hover:not(:disabled) {
      transform: translateY(-1px);
      box-shadow: 0 6px 20px rgba(93,64,55,0.7) !important;
    }

    .action-btn:disabled { opacity: 0.5; transform: none !important; }

    /* Success panel */
    .success-panel { text-align: center; }

    .success-icon {
      width: 90px;
      height: 90px;
      border-radius: 50%;
      background: linear-gradient(135deg, rgba(67,160,71,0.25), rgba(67,160,71,0.1));
      border: 2px solid rgba(67,160,71,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 20px;
      animation: success-pop 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }

    @keyframes success-pop {
      from { transform: scale(0.5); opacity: 0; }
      to   { transform: scale(1);   opacity: 1; }
    }

    .success-icon mat-icon {
      font-size: 3rem;
      width: 3rem;
      height: 3rem;
      color: #81c784;
    }

    .success-title {
      margin: 0 0 12px;
      font-size: 1.4rem;
      font-weight: 700;
      color: #a5d6a7;
    }

    .success-msg {
      font-size: 0.9rem;
      color: rgba(255,255,255,0.55);
      line-height: 1.6;
      margin: 0 0 24px;
    }

    /* Footer */
    .divider { border-color: rgba(121,85,72,0.2) !important; margin: 0 !important; }

    .footer-link {
      padding: 16px 32px;
      text-align: center;
    }

    .footer-link a {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: rgba(161,136,127,0.8);
      text-decoration: none;
      font-size: 0.85rem;
      font-weight: 500;
      transition: color 0.2s;
    }

    .footer-link a:hover { color: #d7b89a; }
    .footer-link a mat-icon { font-size: 18px; width: 18px; height: 18px; }
  `]
})
export class RecuperarPasswordComponent {
  step = 1;
  loading = false;
  resetToken = '';
  hideNew = true;
  hideConfirm = true;

  emailForm: FormGroup;
  resetForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router,
    private snack: MatSnackBar
  ) {
    this.emailForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });

    this.resetForm = this.fb.group({
      new_password: ['', [Validators.required, Validators.minLength(6)]],
      confirm_password: ['', Validators.required]
    }, { validators: passwordsMatch });
  }

  solicitarRecuperacion() {
    if (this.emailForm.invalid) return;
    this.loading = true;

    const email = this.emailForm.value.email.trim().toLowerCase();
    this.http.post<any>(`${API}/auth/recuperar-password/`, { email }).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.reset_token) {
          // Modo demo: el backend devuelve el token directamente
          this.resetToken = res.reset_token;
          this.step = 2;
        } else {
          // Sin token (correo no registrado), mostramos igual el paso 2 para seguridad
          this.step = 2;
        }
      },
      error: () => {
        this.loading = false;
        this.snack.open('Error al procesar la solicitud. Intenta nuevamente.', 'Cerrar', {
          duration: 4000, panelClass: 'error'
        });
      }
    });
  }

  confirmarReset() {
    if (this.resetForm.invalid || !this.resetToken) return;
    this.loading = true;

    const payload = {
      token: this.resetToken,
      new_password: this.resetForm.value.new_password
    };

    this.http.post<any>(`${API}/auth/reset-password/`, payload).subscribe({
      next: () => {
        this.loading = false;
        this.step = 3;
      },
      error: (err) => {
        this.loading = false;
        const msg = err.error?.detail || 'Error al restablecer la contraseña.';
        this.snack.open(msg, 'Cerrar', { duration: 5000, panelClass: 'error' });
      }
    });
  }

  irLogin() {
    this.router.navigate(['/login']);
  }
}
