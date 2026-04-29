import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { AperturaCaja, Sucursal } from '../../../shared/models/models';

@Component({
  selector: 'app-cajas',
  standalone: true,
  imports: [CommonModule, FormsModule, MatTableModule, MatButtonModule, MatIconModule,
            MatFormFieldModule, MatInputModule, MatSelectModule, MatSnackBarModule,
            MatCardModule, MatChipsModule],
  template: `
    <div class="page-header">
      <h1>Control de Cajas
        @if (auth.isBranchAdmin()) {
          <span style="font-size:.85rem;font-weight:400;color:#666;margin-left:8px">— {{ auth.getSucursalNombre() }}</span>
        }
      </h1>
    </div>

    <div class="actions-bar">
      <!-- Selector de sucursal solo para superadmin -->
      @if (auth.isSuperAdmin()) {
        <mat-form-field appearance="outline" style="width:200px">
          <mat-label>Sucursal</mat-label>
          <mat-select [(ngModel)]="filtroSucursal" (ngModelChange)="cargar()">
            <mat-option [value]="null">Todas</mat-option>
            @for (s of sucursales; track s.id) {
              <mat-option [value]="s.id">{{ s.nombre }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
      }
      <mat-form-field appearance="outline" style="width:160px">
        <mat-label>Estado</mat-label>
        <mat-select [(ngModel)]="filtroEstado" (ngModelChange)="cargar()">
          <mat-option value="">Todos</mat-option>
          <mat-option value="ABIERTA">Abiertas</mat-option>
          <mat-option value="CERRADA">Cerradas</mat-option>
        </mat-select>
      </mat-form-field>
      <mat-form-field appearance="outline" style="width:160px">
        <mat-label>Desde</mat-label>
        <input matInput type="date" [(ngModel)]="desde" (change)="cargar()">
      </mat-form-field>
      <mat-form-field appearance="outline" style="width:160px">
        <mat-label>Hasta</mat-label>
        <input matInput type="date" [(ngModel)]="hasta" (change)="cargar()">
      </mat-form-field>
    </div>

    <div class="card">
      <table mat-table [dataSource]="cajas" class="full-width">
        <ng-container matColumnDef="id">
          <th mat-header-cell *matHeaderCellDef>#</th>
          <td mat-cell *matCellDef="let c">{{ c.id }}</td>
        </ng-container>
        <ng-container matColumnDef="sucursal">
          <th mat-header-cell *matHeaderCellDef>Sucursal</th>
          <td mat-cell *matCellDef="let c"><strong>{{ c.sucursal_nombre }}</strong></td>
        </ng-container>
        <ng-container matColumnDef="cajero">
          <th mat-header-cell *matHeaderCellDef>Cajero</th>
          <td mat-cell *matCellDef="let c">{{ c.cajero_nombre }}</td>
        </ng-container>
        <ng-container matColumnDef="apertura">
          <th mat-header-cell *matHeaderCellDef>Apertura</th>
          <td mat-cell *matCellDef="let c">{{ c.apertura | date:'dd/MM/yyyy HH:mm' }}</td>
        </ng-container>
        <ng-container matColumnDef="cierre">
          <th mat-header-cell *matHeaderCellDef>Cierre</th>
          <td mat-cell *matCellDef="let c">{{ c.cierre ? (c.cierre | date:'HH:mm') : '—' }}</td>
        </ng-container>
        <ng-container matColumnDef="ventas">
          <th mat-header-cell *matHeaderCellDef>Total ventas</th>
          <td mat-cell *matCellDef="let c">$ {{ c.total_ventas | number }}</td>
        </ng-container>
        <ng-container matColumnDef="diferencia">
          <th mat-header-cell *matHeaderCellDef>Diferencia</th>
          <td mat-cell *matCellDef="let c">
            @if (c.diferencia !== null) {
              <span [style.color]="c.diferencia < 0 ? '#c62828' : '#2e7d32'">
                {{ c.diferencia >= 0 ? '+' : '' }}$ {{ c.diferencia | number }}
              </span>
            } @else { — }
          </td>
        </ng-container>
        <ng-container matColumnDef="estado">
          <th mat-header-cell *matHeaderCellDef>Estado</th>
          <td mat-cell *matCellDef="let c">
            <span [class]="c.estado === 'ABIERTA' ? 'chip-ok' : 'chip-agotado'"
                  style="padding:4px 10px;border-radius:12px;font-size:.8rem">
              {{ c.estado }}
            </span>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="cols"></tr>
        <tr mat-row *matRowDef="let row; columns: cols;"></tr>
      </table>
    </div>
  `
})
export class CajasComponent implements OnInit {
  cajas: AperturaCaja[] = [];
  sucursales: Sucursal[] = [];
  cols = ['id', 'sucursal', 'cajero', 'apertura', 'cierre', 'ventas', 'diferencia', 'estado'];
  filtroSucursal: number | null = null;
  filtroEstado = '';
  desde = '';
  hasta = '';

  constructor(public auth: AuthService, private api: ApiService, private snack: MatSnackBar) {}

  ngOnInit() {
    if (this.auth.isSuperAdmin()) {
      this.api.get<any>('/sucursales/').subscribe(r => this.sucursales = r.results ?? r);
    }
    this.cargar();
  }

  cargar() {
    const p: any = {};
    if (this.auth.isSuperAdmin() && this.filtroSucursal) p['sucursal'] = this.filtroSucursal;
    if (this.filtroEstado) p['estado'] = this.filtroEstado;
    if (this.desde) p['desde'] = this.desde;
    if (this.hasta) p['hasta'] = this.hasta;
    this.api.get<any>('/caja/', p).subscribe(r => this.cajas = r.results ?? r);
  }
}
