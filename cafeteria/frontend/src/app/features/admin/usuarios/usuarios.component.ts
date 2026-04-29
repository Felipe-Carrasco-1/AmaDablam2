import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { Sucursal } from '../../../shared/models/models';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatTableModule, MatButtonModule, MatIconModule,
            MatFormFieldModule, MatInputModule, MatSelectModule, MatSnackBarModule, MatCardModule, MatTooltipModule],
  template: `
    <div class="page-header">
      <h1>Usuarios
        @if (auth.isBranchAdmin()) {
          <span style="font-size:.85rem;font-weight:400;color:#666;margin-left:8px">— {{ auth.getSucursalNombre() }}</span>
        }
      </h1>
      <button mat-raised-button color="primary" (click)="openForm()">
        <mat-icon>person_add</mat-icon> Nuevo usuario
      </button>
    </div>

    @if (formVisible) {
      <mat-card class="card" style="margin-bottom:24px">
        <mat-card-header><mat-card-title>{{ editando ? 'Editar' : 'Nuevo' }} usuario</mat-card-title></mat-card-header>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="guardar()" style="margin-top:16px">
            <div class="form-row">
              <mat-form-field appearance="outline">
                <mat-label>Nombre de usuario</mat-label>
                <input matInput formControlName="username">
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Contraseña {{ editando ? '(vacío = no cambiar)' : '' }}</mat-label>
                <input matInput type="password" formControlName="password">
              </mat-form-field>
            </div>
            <div class="form-row">
              <mat-form-field appearance="outline">
                <mat-label>Nombre</mat-label>
                <input matInput formControlName="first_name">
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Apellido</mat-label>
                <input matInput formControlName="last_name">
              </mat-form-field>
            </div>
            <div class="form-row">
              <mat-form-field appearance="outline">
                <mat-label>Rol</mat-label>
                <mat-select formControlName="rol">
                  @for (r of roles; track r.id) {
                    <mat-option [value]="r.id">{{ r.nombre }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>
              <!-- Sucursal: superadmin elige libremente; branch admin asigna la suya automáticamente -->
              @if (auth.isSuperAdmin()) {
                <mat-form-field appearance="outline">
                  <mat-label>Sucursal</mat-label>
                  <mat-select formControlName="sucursal">
                    <mat-option [value]="null">— Sin sucursal (Superadmin) —</mat-option>
                    @for (s of sucursales; track s.id) {
                      <mat-option [value]="s.id">{{ s.nombre }}</mat-option>
                    }
                  </mat-select>
                </mat-form-field>
              } @else {
                <mat-form-field appearance="outline">
                  <mat-label>Sucursal</mat-label>
                  <input matInput [value]="auth.getSucursalNombre()" readonly>
                </mat-form-field>
              }
            </div>
            <div style="display:flex;gap:12px;margin-top:8px">
              <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid">Guardar</button>
              <button mat-button type="button" (click)="cancelar()">Cancelar</button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    }

    <div class="card">
      <table mat-table [dataSource]="usuarios" class="full-width">
        <ng-container matColumnDef="username">
          <th mat-header-cell *matHeaderCellDef>Usuario</th>
          <td mat-cell *matCellDef="let u"><strong>{{ u.username }}</strong></td>
        </ng-container>
        <ng-container matColumnDef="nombre">
          <th mat-header-cell *matHeaderCellDef>Nombre</th>
          <td mat-cell *matCellDef="let u">{{ u.first_name }} {{ u.last_name }}</td>
        </ng-container>
        <ng-container matColumnDef="rol">
          <th mat-header-cell *matHeaderCellDef>Rol</th>
          <td mat-cell *matCellDef="let u">
            <span [style.background]="rolColor(u.rol_nombre)"
                  style="padding:3px 10px;border-radius:12px;font-size:.8rem;color:white">
              {{ u.rol_nombre }}
            </span>
          </td>
        </ng-container>
        <ng-container matColumnDef="sucursal">
          <th mat-header-cell *matHeaderCellDef>Sucursal</th>
          <td mat-cell *matCellDef="let u">{{ u.sucursal_nombre || '—' }}</td>
        </ng-container>
        <ng-container matColumnDef="activo">
          <th mat-header-cell *matHeaderCellDef>Estado</th>
          <td mat-cell *matCellDef="let u">
            <span [class]="u.activo ? 'chip-ok' : 'chip-agotado'" style="padding:3px 10px;border-radius:12px;font-size:.8rem">
              {{ u.activo ? 'Activo' : 'Inactivo' }}
            </span>
          </td>
        </ng-container>
        <ng-container matColumnDef="acciones">
          <th mat-header-cell *matHeaderCellDef>Acciones</th>
          <td mat-cell *matCellDef="let u">
            <button mat-icon-button color="primary" (click)="editar(u)" matTooltip="Editar"><mat-icon>edit</mat-icon></button>
            <button mat-icon-button [color]="u.activo ? 'warn' : 'primary'" (click)="toggleActivo(u)" [matTooltip]="u.activo ? 'Desactivar' : 'Activar'">
              <mat-icon>{{ u.activo ? 'person_off' : 'person' }}</mat-icon>
            </button>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="cols"></tr>
        <tr mat-row *matRowDef="let row; columns: cols;"></tr>
      </table>
    </div>
  `
})
export class UsuariosComponent implements OnInit {
  usuarios: any[] = [];
  sucursales: Sucursal[] = [];
  roles: any[] = [];
  cols = ['username', 'nombre', 'rol', 'sucursal', 'activo', 'acciones'];
  form!: FormGroup;
  formVisible = false;
  editando: any = null;

  constructor(public auth: AuthService, private api: ApiService, private fb: FormBuilder, private snack: MatSnackBar) {}

  ngOnInit() {
    this.cargar();
    if (this.auth.isSuperAdmin()) {
      this.api.get<any>('/sucursales/').subscribe(r => this.sucursales = r.results ?? r);
    }
    this.api.get<any>('/usuarios/roles/').subscribe(r => this.roles = r.results ?? r);
  }

  cargar() { this.api.get<any>('/usuarios/').subscribe(r => this.usuarios = r.results ?? r); }

  openForm() {
    this.editando = null;
    const sucursalDefault = this.auth.isBranchAdmin() ? this.auth.getSucursalId() : null;
    this.form = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
      first_name: [''], last_name: [''],
      rol: [null, Validators.required],
      sucursal: [sucursalDefault]
    });
    this.formVisible = true;
  }

  editar(u: any) {
    this.editando = u;
    this.form = this.fb.group({
      username: [u.username, Validators.required],
      password: [''],
      first_name: [u.first_name], last_name: [u.last_name],
      rol: [u.rol, Validators.required],
      sucursal: [u.sucursal]
    });
    this.formVisible = true;
  }

  cancelar() { this.formVisible = false; this.editando = null; }

  guardar() {
    const data = { ...this.form.value };
    if (!data.password) delete data.password;
    // Branch admin: forzar su sucursal aunque el campo esté bloqueado
    if (this.auth.isBranchAdmin()) data['sucursal'] = this.auth.getSucursalId();
    const obs = this.editando ? this.api.patch(`/usuarios/${this.editando.id}/`, data) : this.api.post('/usuarios/', data);
    obs.subscribe({
      next: () => { this.snack.open('Guardado', '', { duration: 2500 }); this.cargar(); this.cancelar(); },
      error: () => this.snack.open('Error', '', { duration: 3000, panelClass: 'error' })
    });
  }

  toggleActivo(u: any) {
    this.api.patch(`/usuarios/${u.id}/`, { activo: !u.activo }).subscribe(() => this.cargar());
  }

  rolColor(rol: string) {
    if (rol === 'ADMIN') return '#4e342e';
    if (rol === 'CAJERO') return '#1565c0';
    return '#e65100';
  }
}
