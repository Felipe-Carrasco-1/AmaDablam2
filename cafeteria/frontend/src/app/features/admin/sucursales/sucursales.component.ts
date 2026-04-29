import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ApiService } from '../../../core/services/api.service';
import { Sucursal } from '../../../shared/models/models';

@Component({
  selector: 'app-sucursales',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatTableModule, MatButtonModule,
            MatIconModule, MatDialogModule, MatFormFieldModule, MatInputModule,
            MatSnackBarModule, MatSlideToggleModule, MatCardModule, MatTooltipModule],
  template: `
    <div class="page-header">
      <h1>Sucursales</h1>
      <button mat-raised-button color="primary" (click)="openForm()">
        <mat-icon>add</mat-icon> Nueva sucursal
      </button>
    </div>

    @if (formVisible) {
      <mat-card class="card" style="margin-bottom:24px">
        <mat-card-header>
          <mat-card-title>{{ editando ? 'Editar' : 'Nueva' }} sucursal</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="guardar()" style="margin-top:16px">
            <div class="form-row">
              <mat-form-field appearance="outline">
                <mat-label>Nombre</mat-label>
                <input matInput formControlName="nombre">
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Teléfono</mat-label>
                <input matInput formControlName="telefono">
              </mat-form-field>
            </div>
            <mat-form-field appearance="outline">
              <mat-label>Dirección</mat-label>
              <input matInput formControlName="direccion">
            </mat-form-field>
            <div class="form-row">
              <mat-form-field appearance="outline">
                <mat-label>Latitud GPS</mat-label>
                <input matInput type="number" step="any" formControlName="latitud" placeholder="Ej: -35.8454120">
                <mat-hint>Clic derecho en Google Maps → copiar lat/lng</mat-hint>
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Longitud GPS</mat-label>
                <input matInput type="number" step="any" formControlName="longitud" placeholder="Ej: -71.5979350">
              </mat-form-field>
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
      <table mat-table [dataSource]="sucursales" class="full-width">
        <ng-container matColumnDef="nombre">
          <th mat-header-cell *matHeaderCellDef>Nombre</th>
          <td mat-cell *matCellDef="let s">{{ s.nombre }}</td>
        </ng-container>
        <ng-container matColumnDef="direccion">
          <th mat-header-cell *matHeaderCellDef>Dirección</th>
          <td mat-cell *matCellDef="let s">{{ s.direccion }}</td>
        </ng-container>
        <ng-container matColumnDef="telefono">
          <th mat-header-cell *matHeaderCellDef>Teléfono</th>
          <td mat-cell *matCellDef="let s">{{ s.telefono || '—' }}</td>
        </ng-container>
        <ng-container matColumnDef="activa">
          <th mat-header-cell *matHeaderCellDef>Estado</th>
          <td mat-cell *matCellDef="let s">
            <span [class]="s.activa ? 'chip-ok' : 'chip-agotado'"
                  style="padding:4px 10px;border-radius:12px;font-size:.8rem">
              {{ s.activa ? 'Activa' : 'Inactiva' }}
            </span>
          </td>
        </ng-container>
        <ng-container matColumnDef="acciones">
          <th mat-header-cell *matHeaderCellDef>Acciones</th>
          <td mat-cell *matCellDef="let s">
            <button mat-icon-button color="primary" (click)="editar(s)" matTooltip="Editar">
              <mat-icon>edit</mat-icon>
            </button>
            <button mat-icon-button [color]="s.activa ? 'warn' : 'primary'"
                    (click)="toggleActiva(s)" [matTooltip]="s.activa ? 'Desactivar' : 'Activar'">
              <mat-icon>{{ s.activa ? 'toggle_on' : 'toggle_off' }}</mat-icon>
            </button>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="cols"></tr>
        <tr mat-row *matRowDef="let row; columns: cols;"></tr>
      </table>
    </div>
  `
})
export class SucursalesComponent implements OnInit {
  sucursales: Sucursal[] = [];
  cols = ['nombre', 'direccion', 'telefono', 'activa', 'acciones'];
  form!: FormGroup;
  formVisible = false;
  editando: Sucursal | null = null;

  constructor(private api: ApiService, private fb: FormBuilder, private snack: MatSnackBar) {}

  ngOnInit() { this.cargar(); }

  cargar() {
    this.api.get<any>('/sucursales/').subscribe(r => this.sucursales = r.results ?? r);
  }

  openForm() {
    this.editando = null;
    this.form = this.fb.group({
      nombre: ['', Validators.required],
      direccion: ['', Validators.required],
      telefono: [''],
      latitud: [null],
      longitud: [null]
    });
    this.formVisible = true;
  }

  editar(s: Sucursal) {
    this.editando = s;
    this.form = this.fb.group({
      nombre: [s.nombre, Validators.required],
      direccion: [s.direccion, Validators.required],
      telefono: [s.telefono],
      latitud: [s.latitud],
      longitud: [s.longitud]
    });
    this.formVisible = true;
  }

  cancelar() { this.formVisible = false; this.editando = null; }

  guardar() {
    const data = this.form.value;
    const obs = this.editando
      ? this.api.patch(`/sucursales/${this.editando.id}/`, data)
      : this.api.post('/sucursales/', data);
    obs.subscribe({ next: () => { this.snack.open('Guardado', '', { duration: 2500 }); this.cargar(); this.cancelar(); }, error: () => this.snack.open('Error al guardar', '', { duration: 3000, panelClass: 'error' }) });
  }

  toggleActiva(s: Sucursal) {
    this.api.patch(`/sucursales/${s.id}/`, { activa: !s.activa }).subscribe(() => this.cargar());
  }
}
