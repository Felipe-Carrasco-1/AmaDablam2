import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-stock-movimientos',
  standalone: true,
  imports: [CommonModule, FormsModule, MatTableModule, MatButtonModule, MatIconModule,
            MatFormFieldModule, MatInputModule, MatSelectModule, MatCardModule],
  template: `
    <div class="page-header"><h1>Historial de movimientos</h1></div>

    <div class="actions-bar">
      <mat-form-field appearance="outline" style="width:160px">
        <mat-label>Tipo</mat-label>
        <mat-select [(ngModel)]="filtroTipo" (ngModelChange)="cargar()">
          <mat-option value="">Todos</mat-option>
          <mat-option value="ENTRADA">Entradas</mat-option>
          <mat-option value="SALIDA">Salidas (ventas)</mat-option>
          <mat-option value="AJUSTE">Ajustes</mat-option>
        </mat-select>
      </mat-form-field>
      <button mat-stroked-button (click)="cargar()"><mat-icon>refresh</mat-icon> Actualizar</button>
    </div>

    <div class="card">
      <table mat-table [dataSource]="movimientos" class="full-width">
        <ng-container matColumnDef="fecha">
          <th mat-header-cell *matHeaderCellDef>Fecha</th>
          <td mat-cell *matCellDef="let m" style="font-size:.82rem">{{ m.fecha | date:'dd/MM HH:mm' }}</td>
        </ng-container>
        <ng-container matColumnDef="producto">
          <th mat-header-cell *matHeaderCellDef>Producto</th>
          <td mat-cell *matCellDef="let m"><strong>{{ m.producto_nombre }}</strong></td>
        </ng-container>
        <ng-container matColumnDef="sucursal">
          <th mat-header-cell *matHeaderCellDef>Sucursal</th>
          <td mat-cell *matCellDef="let m">{{ m.sucursal_nombre }}</td>
        </ng-container>
        <ng-container matColumnDef="tipo">
          <th mat-header-cell *matHeaderCellDef>Tipo</th>
          <td mat-cell *matCellDef="let m">
            <span [style.color]="m.tipo==='ENTRADA'?'#2e7d32':m.tipo==='SALIDA'?'#c62828':'#f57f17'"
                  style="font-weight:600;font-size:.85rem">{{ m.tipo }}</span>
          </td>
        </ng-container>
        <ng-container matColumnDef="cantidad">
          <th mat-header-cell *matHeaderCellDef>Cantidad</th>
          <td mat-cell *matCellDef="let m">
            <span [style.color]="m.cantidad > 0 ? '#2e7d32' : '#c62828'">
              {{ m.cantidad > 0 ? '+' : '' }}{{ m.cantidad }}
            </span>
          </td>
        </ng-container>
        <ng-container matColumnDef="antes_despues">
          <th mat-header-cell *matHeaderCellDef>Antes → Después</th>
          <td mat-cell *matCellDef="let m" style="font-size:.85rem;color:#666">
            {{ m.cantidad_anterior }} → {{ m.cantidad_posterior }}
          </td>
        </ng-container>
        <ng-container matColumnDef="motivo">
          <th mat-header-cell *matHeaderCellDef>Motivo</th>
          <td mat-cell *matCellDef="let m" style="font-size:.82rem;color:#888">{{ m.motivo || '—' }}</td>
        </ng-container>
        <ng-container matColumnDef="usuario">
          <th mat-header-cell *matHeaderCellDef>Usuario</th>
          <td mat-cell *matCellDef="let m" style="font-size:.82rem">{{ m.usuario_nombre }}</td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="cols"></tr>
        <tr mat-row *matRowDef="let row; columns: cols;"></tr>
      </table>
      @if (movimientos.length === 0) {
        <p style="text-align:center;padding:32px;color:#aaa">Sin movimientos registrados</p>
      }
    </div>
  `
})
export class StockMovimientosComponent implements OnInit {
  movimientos: any[] = [];
  filtroTipo = '';
  cols = ['fecha', 'producto', 'sucursal', 'tipo', 'cantidad', 'antes_despues', 'motivo', 'usuario'];

  constructor(private api: ApiService, private auth: AuthService) {}

  ngOnInit() { this.cargar(); }

  cargar() {
    const params: any = {};
    if (this.filtroTipo) params['tipo'] = this.filtroTipo;
    this.api.get<any>('/inventario/movimientos/', params).subscribe(r => this.movimientos = r.results ?? r);
  }
}
