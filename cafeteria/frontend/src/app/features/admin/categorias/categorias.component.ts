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
import { Categoria, Sucursal } from '../../../shared/models/models';

@Component({
  selector: 'app-categorias',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatTableModule, MatButtonModule, MatIconModule,
            MatFormFieldModule, MatInputModule, MatSelectModule, MatSnackBarModule,
            MatCardModule, MatTooltipModule],
  template: `
    <div class="page-header">
      <h1>Categorías
        @if (auth.isBranchAdmin()) {
          <span style="font-size:.85rem;font-weight:400;color:#666;margin-left:8px">— {{ auth.getSucursalNombre() }}</span>
        }
      </h1>
      <button mat-raised-button color="primary" (click)="openForm()">
        <mat-icon>add</mat-icon> Nueva categoría
      </button>
    </div>

    @if (formVisible) {
      <mat-card class="card" style="margin-bottom:24px">
        <mat-card-header><mat-card-title>{{ editando ? 'Editar' : 'Nueva' }} categoría</mat-card-title></mat-card-header>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="guardar()" style="margin-top:16px">
            <div class="form-row">
              <mat-form-field appearance="outline" style="flex:1">
                <mat-label>Nombre</mat-label>
                <input matInput formControlName="nombre" placeholder="Ej: Bebidas calientes">
                @if (form.get('nombre')?.hasError('required')) {
                  <mat-error>El nombre es obligatorio</mat-error>
                }
              </mat-form-field>
            </div>
            <div class="form-row">
              <mat-form-field appearance="outline" style="flex:1">
                <mat-label>Descripción</mat-label>
                <textarea matInput formControlName="descripcion" rows="2"></textarea>
              </mat-form-field>
            </div>
            @if (auth.isSuperAdmin()) {
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Sucursal</mat-label>
                  <mat-select formControlName="sucursal">
                    <mat-option [value]="null">— Sin sucursal —</mat-option>
                    @for (s of sucursales; track s.id) {
                      <mat-option [value]="s.id">{{ s.nombre }}</mat-option>
                    }
                  </mat-select>
                </mat-form-field>
              </div>
            }
            <div style="display:flex;gap:12px;margin-top:8px">
              <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid">
                <mat-icon>save</mat-icon> Guardar
              </button>
              <button mat-button type="button" (click)="cancelar()">Cancelar</button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    }

    <div class="card">
      <div class="actions-bar">
        <span style="font-size:.9rem;color:#666">{{ categorias.length }} categorías registradas</span>
      </div>
      @if (categorias.length === 0 && !cargando) {
        <div style="text-align:center;padding:48px;color:#999">
          <mat-icon style="font-size:48px;width:48px;height:48px;margin-bottom:12px">category</mat-icon>
          <p style="margin:0">No hay categorías registradas. Crea la primera.</p>
        </div>
      } @else {
        <table mat-table [dataSource]="categorias" class="full-width">
          <ng-container matColumnDef="nombre">
            <th mat-header-cell *matHeaderCellDef>Nombre</th>
            <td mat-cell *matCellDef="let c"><strong>{{ c.nombre }}</strong></td>
          </ng-container>
          <ng-container matColumnDef="descripcion">
            <th mat-header-cell *matHeaderCellDef>Descripción</th>
            <td mat-cell *matCellDef="let c"><span style="color:#666">{{ c.descripcion || '—' }}</span></td>
          </ng-container>
          @if (auth.isSuperAdmin()) {
            <ng-container matColumnDef="sucursal">
              <th mat-header-cell *matHeaderCellDef>Sucursal</th>
              <td mat-cell *matCellDef="let c">{{ c.sucursal_nombre || '—' }}</td>
            </ng-container>
          }
          <ng-container matColumnDef="acciones">
            <th mat-header-cell *matHeaderCellDef>Acciones</th>
            <td mat-cell *matCellDef="let c">
              <button mat-icon-button color="primary" (click)="editar(c)" matTooltip="Editar"><mat-icon>edit</mat-icon></button>
              <button mat-icon-button color="warn" (click)="eliminar(c)" matTooltip="Eliminar"><mat-icon>delete</mat-icon></button>
            </td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="cols"></tr>
          <tr mat-row *matRowDef="let row; columns: cols;"></tr>
        </table>
      }
    </div>
  `
})
export class CategoriasComponent implements OnInit {
  categorias: Categoria[] = [];
  sucursales: Sucursal[] = [];
  form!: FormGroup;
  formVisible = false;
  editando: Categoria | null = null;
  cargando = true;

  get cols() {
    const base = ['nombre', 'descripcion'];
    if (this.auth.isSuperAdmin()) base.push('sucursal');
    return [...base, 'acciones'];
  }

  constructor(public auth: AuthService, private api: ApiService, private fb: FormBuilder, private snack: MatSnackBar) {}

  ngOnInit() {
    this.cargar();
    if (this.auth.isSuperAdmin()) {
      this.api.get<any>('/sucursales/').subscribe(r => this.sucursales = r.results ?? r);
    }
  }

  cargar() {
    this.cargando = true;
    this.api.get<any>('/productos/categorias/').subscribe(r => {
      this.categorias = r.results ?? r;
      this.cargando = false;
    });
  }

  openForm() {
    this.editando = null;
    this.form = this.fb.group({
      nombre: ['', Validators.required],
      descripcion: [''],
      sucursal: [this.auth.getSucursalId()]
    });
    this.formVisible = true;
  }

  editar(c: Categoria) {
    this.editando = c;
    this.form = this.fb.group({
      nombre: [c.nombre, Validators.required],
      descripcion: [c.descripcion],
      sucursal: [c.sucursal ?? this.auth.getSucursalId()]
    });
    this.formVisible = true;
  }

  cancelar() { this.formVisible = false; this.editando = null; }

  guardar() {
    const data = { ...this.form.value };
    if (this.auth.isBranchAdmin()) data['sucursal'] = this.auth.getSucursalId();
    const obs = this.editando
      ? this.api.patch(`/productos/categorias/${this.editando.id}/`, data)
      : this.api.post('/productos/categorias/', data);
    obs.subscribe({
      next: () => {
        this.snack.open(this.editando ? 'Categoría actualizada' : 'Categoría creada', '', { duration: 2500 });
        this.cargar();
        this.cancelar();
      },
      error: () => this.snack.open('Error al guardar', '', { duration: 3000, panelClass: 'error' })
    });
  }

  eliminar(c: Categoria) {
    if (!confirm(`¿Eliminar la categoría "${c.nombre}"?`)) return;
    this.api.delete(`/productos/categorias/${c.id}/`).subscribe({
      next: () => { this.snack.open('Categoría eliminada', '', { duration: 2500 }); this.cargar(); },
      error: () => this.snack.open('Error al eliminar', '', { duration: 3000, panelClass: 'error' })
    });
  }
}
