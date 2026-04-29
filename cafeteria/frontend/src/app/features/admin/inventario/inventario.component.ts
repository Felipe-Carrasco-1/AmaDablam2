import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule } from '@angular/material/dialog';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { Inventario, Sucursal, AlertaStock } from '../../../shared/models/models';

@Component({
  selector: 'app-inventario',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, MatTableModule, MatButtonModule, MatIconModule,
            MatFormFieldModule, MatInputModule, MatSelectModule, MatSnackBarModule,
            MatCardModule, MatTooltipModule, MatDialogModule],
  template: `
    <div class="page-header">
      <h1>Inventario
        @if (auth.isBranchAdmin()) {
          <span style="font-size:.85rem;font-weight:400;color:#666;margin-left:8px">— {{ auth.getSucursalNombre() }}</span>
        }
      </h1>
      <!-- Selector solo para superadmin -->
      @if (auth.isSuperAdmin()) {
        <mat-select [(ngModel)]="sucursalFiltro" (ngModelChange)="cargar()" style="width:200px"
                    [ngModelOptions]="{standalone:true}">
          <mat-option [value]="null">Todas las sucursales</mat-option>
          @for (s of sucursales; track s.id) {
            <mat-option [value]="s.id">{{ s.nombre }}</mat-option>
          }
        </mat-select>
      }
    </div>

    @if (alertas.length > 0) {
      <div class="alert-banner">
        <mat-icon>warning</mat-icon>
        {{ alertas.length }} alerta(s) de stock pendiente(s)
      </div>
    }

    <div class="stat-cards" style="grid-template-columns:repeat(4,1fr)">
      <div class="stat-card">
        <div class="stat-value">{{ totalItems }}</div>
        <div class="stat-label">Productos en inventario</div>
      </div>
      <div class="stat-card">
        <div class="stat-value" style="color:#2e7d32">{{ okCount }}</div>
        <div class="stat-label">Stock OK</div>
      </div>
      <div class="stat-card">
        <div class="stat-value" style="color:#f57f17">{{ bajoCount }}</div>
        <div class="stat-label">Stock bajo</div>
      </div>
      <div class="stat-card">
        <div class="stat-value" style="color:#c62828">{{ agotadoCount }}</div>
        <div class="stat-label">Agotados</div>
      </div>
    </div>

    <div class="card">
      <table mat-table [dataSource]="inventario" class="full-width">
        <ng-container matColumnDef="producto">
          <th mat-header-cell *matHeaderCellDef>Producto</th>
          <td mat-cell *matCellDef="let i"><strong>{{ i.producto_nombre }}</strong></td>
        </ng-container>
        <ng-container matColumnDef="sucursal">
          <th mat-header-cell *matHeaderCellDef>Sucursal</th>
          <td mat-cell *matCellDef="let i">{{ i.sucursal_nombre }}</td>
        </ng-container>
        <ng-container matColumnDef="cantidad">
          <th mat-header-cell *matHeaderCellDef>Cantidad</th>
          <td mat-cell *matCellDef="let i">
            <strong [style.color]="i.cantidad === 0 ? '#c62828' : i.cantidad <= i.stock_minimo ? '#f57f17' : 'inherit'">
              {{ i.cantidad }}
            </strong>
          </td>
        </ng-container>
        <ng-container matColumnDef="minimo">
          <th mat-header-cell *matHeaderCellDef>Mínimo</th>
          <td mat-cell *matCellDef="let i">{{ i.stock_minimo }}</td>
        </ng-container>
        <ng-container matColumnDef="estado">
          <th mat-header-cell *matHeaderCellDef>Estado</th>
          <td mat-cell *matCellDef="let i">
            <span [class]="chipClass(i.estado_stock)"
                  style="padding:4px 10px;border-radius:12px;font-size:.8rem">
              {{ i.estado_stock }}
            </span>
          </td>
        </ng-container>
        <ng-container matColumnDef="acciones">
          <th mat-header-cell *matHeaderCellDef>Ajustar stock</th>
          <td mat-cell *matCellDef="let i">
            <button mat-icon-button color="primary" (click)="ajustar(i)" matTooltip="Agregar stock">
              <mat-icon>add_circle</mat-icon>
            </button>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="cols"></tr>
        <tr mat-row *matRowDef="let row; columns: cols;"></tr>
      </table>
    </div>

    @if (ajustando) {
      <div class="modal-overlay" (click)="cancelarAjuste()">
        <mat-card style="width:360px;padding:24px" (click)="$event.stopPropagation()">
          <mat-card-header>
            <mat-card-title>Ajustar stock — {{ ajustando.producto_nombre }}</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <p style="margin:12px 0;color:#666">Stock actual: <strong>{{ ajustando.cantidad }}</strong></p>
            <form [formGroup]="ajusteForm" (ngSubmit)="confirmarAjuste()">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Cantidad a agregar</mat-label>
                <input matInput type="number" formControlName="cantidad">
              </mat-form-field>
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Motivo</mat-label>
                <input matInput formControlName="motivo">
              </mat-form-field>
              <div style="display:flex;gap:8px;margin-top:8px">
                <button mat-raised-button color="primary" type="submit" [disabled]="ajusteForm.invalid">Confirmar</button>
                <button mat-button type="button" (click)="cancelarAjuste()">Cancelar</button>
              </div>
            </form>
          </mat-card-content>
        </mat-card>
      </div>
    }
  `,
  styles: [`.modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:1000}`]
})
export class InventarioComponent implements OnInit {
  inventario: Inventario[] = [];
  alertas: AlertaStock[] = [];
  sucursales: Sucursal[] = [];
  sucursalFiltro: number | null = null;
  cols = ['producto', 'sucursal', 'cantidad', 'minimo', 'estado', 'acciones'];
  ajustando: Inventario | null = null;
  ajusteForm!: FormGroup;

  get totalItems() { return this.inventario.length; }
  get okCount() { return this.inventario.filter(i => i.estado_stock === 'OK').length; }
  get bajoCount() { return this.inventario.filter(i => i.estado_stock === 'BAJO').length; }
  get agotadoCount() { return this.inventario.filter(i => i.estado_stock === 'AGOTADO').length; }

  constructor(public auth: AuthService, private api: ApiService, private fb: FormBuilder, private snack: MatSnackBar) {}

  ngOnInit() {
    if (this.auth.isSuperAdmin()) {
      this.api.get<any>('/sucursales/').subscribe(r => this.sucursales = r.results ?? r);
    }
    this.cargar();
  }

  cargar() {
    const params: any = {};
    // Superadmin puede filtrar; branch admin no necesita params (backend filtra)
    if (this.auth.isSuperAdmin() && this.sucursalFiltro) {
      params['sucursal'] = this.sucursalFiltro;
    }
    this.api.get<any>('/inventario/', params).subscribe(r => this.inventario = r.results ?? r);
    this.api.get<any>('/inventario/alertas/', { estado: 'PENDIENTE', ...params }).subscribe(r => this.alertas = r.results ?? r);
  }

  chipClass(estado: string) {
    if (estado === 'OK') return 'chip-ok';
    if (estado === 'BAJO') return 'chip-bajo';
    return 'chip-agotado';
  }

  ajustar(inv: Inventario) {
    this.ajustando = inv;
    this.ajusteForm = this.fb.group({ cantidad: [1, [Validators.required, Validators.min(1)]], motivo: ['Reposición de stock'] });
  }

  cancelarAjuste() { this.ajustando = null; }

  confirmarAjuste() {
    if (!this.ajustando) return;
    this.api.post(`/inventario/${this.ajustando.id}/ajustar/`, { ...this.ajusteForm.value, tipo: 'ENTRADA' }).subscribe({
      next: () => { this.snack.open('Stock actualizado', '', { duration: 2500 }); this.cargar(); this.cancelarAjuste(); },
      error: () => this.snack.open('Error al ajustar', '', { duration: 3000, panelClass: 'error' })
    });
  }
}
