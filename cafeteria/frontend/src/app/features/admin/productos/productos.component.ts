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
import { Producto, Categoria, Sucursal } from '../../../shared/models/models';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatTableModule, MatButtonModule, MatIconModule,
            MatFormFieldModule, MatInputModule, MatSelectModule, MatSnackBarModule,
            MatCardModule, MatTooltipModule],
  template: `
    <div class="page-header">
      <h1>Productos
        @if (auth.isBranchAdmin()) {
          <span style="font-size:.85rem;font-weight:400;color:#666;margin-left:8px">— {{ auth.getSucursalNombre() }}</span>
        }
      </h1>
      <button mat-raised-button color="primary" (click)="openForm()">
        <mat-icon>add</mat-icon> Nuevo producto
      </button>
    </div>

    @if (formVisible) {
      <mat-card class="card" style="margin-bottom:24px">
        <mat-card-header>
          <mat-card-title>{{ editando ? 'Editar' : 'Nuevo' }} producto</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="guardar()" style="margin-top:16px">
            <div class="form-row">
              <mat-form-field appearance="outline">
                <mat-label>Nombre</mat-label>
                <input matInput formControlName="nombre">
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Precio ($)</mat-label>
                <input matInput type="number" formControlName="precio">
              </mat-form-field>
            </div>
            <div class="form-row">
              <mat-form-field appearance="outline">
                <mat-label>Categoría</mat-label>
                <mat-select formControlName="categoria">
                  <mat-option [value]="null">— Sin categoría —</mat-option>
                  @for (c of categorias; track c.id) {
                    <mat-option [value]="c.id">{{ c.nombre }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Descripción</mat-label>
                <input matInput formControlName="descripcion">
              </mat-form-field>
            </div>
            <!-- Sucursal: libre para superadmin, fija para branch admin -->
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
              <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid">Guardar</button>
              <button mat-button type="button" (click)="cancelar()">Cancelar</button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    }

    <div class="card">
      <div class="actions-bar">
        <span style="font-size:.9rem;color:#666">{{ productos.length }} productos registrados</span>
      </div>
      <table mat-table [dataSource]="productos" class="full-width">
        <ng-container matColumnDef="nombre">
          <th mat-header-cell *matHeaderCellDef>Nombre</th>
          <td mat-cell *matCellDef="let p"><strong>{{ p.nombre }}</strong></td>
        </ng-container>
        <ng-container matColumnDef="categoria">
          <th mat-header-cell *matHeaderCellDef>Categoría</th>
          <td mat-cell *matCellDef="let p">{{ p.categoria_nombre || '—' }}</td>
        </ng-container>
        @if (auth.isSuperAdmin()) {
          <ng-container matColumnDef="sucursal">
            <th mat-header-cell *matHeaderCellDef>Sucursal</th>
            <td mat-cell *matCellDef="let p">{{ p.sucursal_nombre || '—' }}</td>
          </ng-container>
        }
        <ng-container matColumnDef="precio">
          <th mat-header-cell *matHeaderCellDef>Precio</th>
          <td mat-cell *matCellDef="let p">$ {{ p.precio | number }}</td>
        </ng-container>
        <ng-container matColumnDef="activo">
          <th mat-header-cell *matHeaderCellDef>Estado</th>
          <td mat-cell *matCellDef="let p">
            <span [class]="p.activo ? 'chip-ok' : 'chip-agotado'" style="padding:4px 10px;border-radius:12px;font-size:.8rem">
              {{ p.activo ? 'Activo' : 'Inactivo' }}
            </span>
          </td>
        </ng-container>
        <ng-container matColumnDef="acciones">
          <th mat-header-cell *matHeaderCellDef>Acciones</th>
          <td mat-cell *matCellDef="let p">
            <button mat-icon-button color="primary" (click)="editar(p)" matTooltip="Editar"><mat-icon>edit</mat-icon></button>
            <button mat-icon-button [color]="p.activo ? 'accent' : 'primary'" (click)="toggleActivo(p)" [matTooltip]="p.activo ? 'Desactivar' : 'Activar'">
              <mat-icon>{{ p.activo ? 'visibility_off' : 'visibility' }}</mat-icon>
            </button>
            <button mat-icon-button color="warn" (click)="eliminar(p)" matTooltip="Eliminar"><mat-icon>delete</mat-icon></button>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="cols"></tr>
        <tr mat-row *matRowDef="let row; columns: cols;"></tr>
      </table>
    </div>
  `
})
export class ProductosComponent implements OnInit {
  productos: Producto[] = [];
  categorias: Categoria[] = [];
  sucursales: Sucursal[] = [];
  form!: FormGroup;
  formVisible = false;
  editando: Producto | null = null;

  get cols() {
    const base = ['nombre', 'categoria'];
    if (this.auth.isSuperAdmin()) base.push('sucursal');
    return [...base, 'precio', 'activo', 'acciones'];
  }

  constructor(public auth: AuthService, private api: ApiService, private fb: FormBuilder, private snack: MatSnackBar) {}

  ngOnInit() {
    this.cargar();
    this.api.get<any>('/productos/categorias/').subscribe(r => this.categorias = r.results ?? r);
    if (this.auth.isSuperAdmin()) {
      this.api.get<any>('/sucursales/').subscribe(r => this.sucursales = r.results ?? r);
    }
  }

  cargar() { this.api.get<any>('/productos/').subscribe(r => this.productos = r.results ?? r); }

  openForm() {
    this.editando = null;
    this.form = this.fb.group({
      nombre: ['', Validators.required],
      precio: ['', [Validators.required, Validators.min(0)]],
      categoria: [null],
      descripcion: [''],
      sucursal: [this.auth.getSucursalId()]
    });
    this.formVisible = true;
  }

  editar(p: Producto) {
    this.editando = p;
    this.form = this.fb.group({
      nombre: [p.nombre, Validators.required],
      precio: [p.precio, [Validators.required, Validators.min(0)]],
      categoria: [p.categoria],
      descripcion: [p.descripcion],
      sucursal: [p.sucursal ?? this.auth.getSucursalId()]
    });
    this.formVisible = true;
  }

  cancelar() { this.formVisible = false; this.editando = null; }

  guardar() {
    const data = { ...this.form.value };
    if (this.auth.isBranchAdmin()) data['sucursal'] = this.auth.getSucursalId();
    const obs = this.editando
      ? this.api.patch(`/productos/${this.editando.id}/`, data)
      : this.api.post('/productos/', data);
    obs.subscribe({
      next: () => { this.snack.open('Guardado', '', { duration: 2500 }); this.cargar(); this.cancelar(); },
      error: () => this.snack.open('Error', '', { duration: 3000, panelClass: 'error' })
    });
  }

  toggleActivo(p: Producto) {
    this.api.patch(`/productos/${p.id}/`, { activo: !p.activo }).subscribe(() => this.cargar());
  }

  eliminar(p: Producto) {
    if (!confirm(`¿Eliminar el producto "${p.nombre}"?`)) return;
    this.api.delete(`/productos/${p.id}/`).subscribe({
      next: () => { this.snack.open('Producto eliminado', '', { duration: 2500 }); this.cargar(); },
      error: () => this.snack.open('Error al eliminar', '', { duration: 3000, panelClass: 'error' })
    });
  }
}
