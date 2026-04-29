import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { Sucursal } from '../../../shared/models/models';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatIconModule, MatFormFieldModule,
            MatInputModule, MatSelectModule, MatCardModule, MatTabsModule, MatTableModule],
  template: `
    <div class="page-header">
      <h1>Reportes
        @if (auth.isBranchAdmin()) {
          <span style="font-size:.85rem;font-weight:400;color:#666;margin-left:8px">— {{ auth.getSucursalNombre() }}</span>
        }
      </h1>
    </div>

    <div class="card actions-bar">
      @if (auth.isSuperAdmin()) {
        <mat-form-field appearance="outline" style="width:200px">
          <mat-label>Sucursal</mat-label>
          <mat-select [(ngModel)]="sucursalId">
            <mat-option [value]="null">Todas</mat-option>
            @for (s of sucursales; track s.id) {
              <mat-option [value]="s.id">{{ s.nombre }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
      }
      <mat-form-field appearance="outline" style="width:160px">
        <mat-label>Desde</mat-label>
        <input matInput type="date" [(ngModel)]="desde">
      </mat-form-field>
      <mat-form-field appearance="outline" style="width:160px">
        <mat-label>Hasta</mat-label>
        <input matInput type="date" [(ngModel)]="hasta">
      </mat-form-field>
      <button mat-raised-button color="primary" (click)="generar()">
        <mat-icon>search</mat-icon> Generar reporte
      </button>
    </div>

    @if (ventasData) {
      <mat-tab-group>
        <mat-tab label="Resumen ventas">
          <div style="padding:24px">
            <div class="stat-cards">
              <div class="stat-card">
                <div class="stat-value">{{ ventasData.resumen.total_ventas || 0 }}</div>
                <div class="stat-label">Total ventas</div>
              </div>
              <div class="stat-card">
                <div class="stat-value">$ {{ (ventasData.resumen.ingresos_totales || 0) | number }}</div>
                <div class="stat-label">Ingresos totales</div>
              </div>
              <div class="stat-card">
                <div class="stat-value">$ {{ (ventasData.resumen.ticket_promedio || 0) | number:'1.0-0' }}</div>
                <div class="stat-label">Ticket promedio</div>
              </div>
            </div>
            <h3 style="margin-bottom:12px">Ventas por día</h3>
            <div class="card" style="overflow-x:auto">
              <table mat-table [dataSource]="ventasData.ventas_por_dia" style="width:100%">
                <ng-container matColumnDef="dia"><th mat-header-cell *matHeaderCellDef>Fecha</th><td mat-cell *matCellDef="let v">{{ v.dia | date:'dd/MM/yyyy' }}</td></ng-container>
                <ng-container matColumnDef="cantidad"><th mat-header-cell *matHeaderCellDef>Ventas</th><td mat-cell *matCellDef="let v">{{ v.cantidad }}</td></ng-container>
                <ng-container matColumnDef="total"><th mat-header-cell *matHeaderCellDef>Total</th><td mat-cell *matCellDef="let v">$ {{ v.total | number }}</td></ng-container>
                <tr mat-header-row *matHeaderRowDef="['dia','cantidad','total']"></tr>
                <tr mat-row *matRowDef="let row; columns: ['dia','cantidad','total'];"></tr>
              </table>
            </div>
          </div>
        </mat-tab>
        <mat-tab label="Por método de pago">
          <div style="padding:24px">
            <div class="card" style="overflow-x:auto">
              <table mat-table [dataSource]="ventasData.por_metodo_pago" style="width:100%">
                <ng-container matColumnDef="metodo_pago"><th mat-header-cell *matHeaderCellDef>Método</th><td mat-cell *matCellDef="let v"><strong>{{ v.metodo_pago }}</strong></td></ng-container>
                <ng-container matColumnDef="cantidad"><th mat-header-cell *matHeaderCellDef>Transacciones</th><td mat-cell *matCellDef="let v">{{ v.cantidad }}</td></ng-container>
                <ng-container matColumnDef="total"><th mat-header-cell *matHeaderCellDef>Total</th><td mat-cell *matCellDef="let v">$ {{ v.total | number }}</td></ng-container>
                <tr mat-header-row *matHeaderRowDef="['metodo_pago','cantidad','total']"></tr>
                <tr mat-row *matRowDef="let row; columns: ['metodo_pago','cantidad','total'];"></tr>
              </table>
            </div>
          </div>
        </mat-tab>
        <mat-tab label="Top productos">
          <div style="padding:24px">
            <div class="card" style="overflow-x:auto">
              <table mat-table [dataSource]="ventasData.top_productos" style="width:100%">
                <ng-container matColumnDef="producto__nombre"><th mat-header-cell *matHeaderCellDef>Producto</th><td mat-cell *matCellDef="let p"><strong>{{ p.producto__nombre }}</strong></td></ng-container>
                <ng-container matColumnDef="unidades"><th mat-header-cell *matHeaderCellDef>Unidades vendidas</th><td mat-cell *matCellDef="let p">{{ p.unidades }}</td></ng-container>
                <ng-container matColumnDef="ingresos"><th mat-header-cell *matHeaderCellDef>Ingresos</th><td mat-cell *matCellDef="let p">$ {{ p.ingresos | number }}</td></ng-container>
                <tr mat-header-row *matHeaderRowDef="['producto__nombre','unidades','ingresos']"></tr>
                <tr mat-row *matRowDef="let row; columns: ['producto__nombre','unidades','ingresos'];"></tr>
              </table>
            </div>
          </div>
        </mat-tab>
      </mat-tab-group>
    } @else {
      <div style="text-align:center;padding:48px;color:#888">
        <mat-icon style="font-size:48px;width:48px;height:48px">bar_chart</mat-icon>
        <p style="margin-top:12px">Selecciona un rango de fechas y genera el reporte</p>
      </div>
    }
  `
})
export class ReportesComponent implements OnInit {
  sucursales: Sucursal[] = [];
  sucursalId: number | null = null;
  desde = '';
  hasta = '';
  ventasData: any = null;

  constructor(public auth: AuthService, private api: ApiService) {}

  ngOnInit() {
    if (this.auth.isSuperAdmin()) {
      this.api.get<any>('/sucursales/').subscribe(r => this.sucursales = r.results ?? r);
    }
    const hoy = new Date().toISOString().split('T')[0];
    const mes = new Date(); mes.setDate(1);
    this.desde = mes.toISOString().split('T')[0];
    this.hasta = hoy;
  }

  generar() {
    const p: any = {};
    if (this.auth.isSuperAdmin() && this.sucursalId) p['sucursal'] = this.sucursalId;
    if (this.desde) p['desde'] = this.desde;
    if (this.hasta) p['hasta'] = this.hasta;
    this.api.get<any>('/reportes/ventas/', p).subscribe(r => this.ventasData = r);
  }
}
