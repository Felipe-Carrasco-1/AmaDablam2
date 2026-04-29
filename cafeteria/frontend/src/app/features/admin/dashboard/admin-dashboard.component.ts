import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { Sucursal } from '../../../shared/models/models';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule, RouterModule,
            MatSelectModule, MatFormFieldModule, FormsModule],
  template: `
    <div class="page-header">
      <h1>Dashboard</h1>
      <!-- Solo el superadmin puede elegir sucursal -->
      @if (auth.isSuperAdmin()) {
        <mat-form-field appearance="outline" style="width:220px">
          <mat-label>Filtrar por sucursal</mat-label>
          <mat-select [(ngModel)]="sucursalSeleccionada" (ngModelChange)="cargarStats()">
            <mat-option [value]="null">Todas las sucursales</mat-option>
            @for (s of sucursales; track s.id) {
              <mat-option [value]="s.id">{{ s.nombre }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
      } @else {
        <span style="font-size:.9rem;color:#666;display:flex;align-items:center;gap:6px">
          <mat-icon style="font-size:18px;width:18px;height:18px">store</mat-icon>
          {{ auth.getSucursalNombre() }}
        </span>
      }
    </div>

    <div class="stat-cards">
      <div class="stat-card">
        <mat-icon style="color:#4e342e;font-size:36px;width:36px;height:36px">store</mat-icon>
        <div class="stat-value">{{ stats.sucursales }}</div>
        <div class="stat-label">{{ auth.isSuperAdmin() ? 'Sucursales activas' : 'Mi sucursal' }}</div>
      </div>
      <div class="stat-card">
        <mat-icon style="color:#1565c0;font-size:36px;width:36px;height:36px">inventory_2</mat-icon>
        <div class="stat-value">{{ stats.productos }}</div>
        <div class="stat-label">Productos</div>
      </div>
      <div class="stat-card">
        <mat-icon style="color:#2e7d32;font-size:36px;width:36px;height:36px">receipt_long</mat-icon>
        <div class="stat-value">{{ stats.ventas_hoy }}</div>
        <div class="stat-label">Ventas hoy</div>
      </div>
      <div class="stat-card">
        <mat-icon style="color:#e65100;font-size:36px;width:36px;height:36px">warning</mat-icon>
        <div class="stat-value">{{ stats.alertas }}</div>
        <div class="stat-label">Alertas de stock</div>
      </div>
    </div>

    @if (stats.alertas > 0) {
      <div class="alert-banner">
        <mat-icon>notification_important</mat-icon>
        Hay {{ stats.alertas }} productos con stock bajo o agotado.
        <a routerLink="/admin/inventario" style="margin-left:8px;color:inherit;font-weight:700">Ver inventario →</a>
      </div>
    }

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
      <mat-card>
        <mat-card-header><mat-card-title>Accesos rápidos</mat-card-title></mat-card-header>
        <mat-card-content style="display:flex;flex-direction:column;gap:8px;margin-top:16px">
          <a mat-stroked-button routerLink="/admin/productos">➕ Agregar producto</a>
          <a mat-stroked-button routerLink="/admin/usuarios">👤 Gestionar usuarios</a>
          <a mat-stroked-button routerLink="/admin/reportes">📊 Ver reportes</a>
          <a mat-stroked-button routerLink="/admin/cajas">🏦 Estado de cajas</a>
        </mat-card-content>
      </mat-card>

      <mat-card>
        <mat-card-header><mat-card-title>Cajas activas</mat-card-title></mat-card-header>
        <mat-card-content>
          @if (cajasAbiertas.length === 0) {
            <p style="margin-top:16px;color:#888">No hay cajas abiertas actualmente.</p>
          }
          @for (caja of cajasAbiertas; track caja.id) {
            <div style="display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid #eee">
              <div>
                <strong>{{ caja.sucursal_nombre }}</strong>
                <div style="font-size:.8rem;color:#666">{{ caja.cajero_nombre }} · desde {{ caja.apertura | date:'HH:mm' }}</div>
              </div>
              <div style="color:#2e7d32;font-weight:700">$ {{ caja.total_ventas | number }}</div>
            </div>
          }
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class AdminDashboardComponent implements OnInit {
  stats = { sucursales: 0, productos: 0, ventas_hoy: 0, alertas: 0 };
  cajasAbiertas: any[] = [];
  sucursales: Sucursal[] = [];
  sucursalSeleccionada: number | null = null;

  constructor(public auth: AuthService, private api: ApiService) {}

  ngOnInit() {
    if (this.auth.isSuperAdmin()) {
      this.api.get<any>('/sucursales/').subscribe(r => this.sucursales = r.results ?? r);
    }
    this.cargarStats();
  }

  cargarStats() {
    const hoy = new Date().toISOString().split('T')[0];
    // Para branch admin el backend ya filtra; para superadmin usamos el selector
    const params: any = {};
    if (this.auth.isSuperAdmin() && this.sucursalSeleccionada) {
      params['sucursal'] = this.sucursalSeleccionada;
    }

    this.api.get<any>('/sucursales/', params).subscribe(r => {
      const list = r.results ?? r;
      this.stats.sucursales = this.auth.isBranchAdmin() ? 1 : list.length;
    });
    const endpointProductos = (this.auth.isSuperAdmin() && !this.sucursalSeleccionada) ? '/productos/' : '/inventario/';
    this.api.get<any>(endpointProductos, params).subscribe(r =>
      this.stats.productos = r.results?.length ?? r.length ?? 0);
    this.api.get<any>('/ventas/', { ...params, desde: hoy, hasta: hoy }).subscribe(r =>
      this.stats.ventas_hoy = r.results?.length ?? r.length ?? 0);
    this.api.get<any>('/inventario/alertas/', { ...params, estado: 'PENDIENTE' }).subscribe(r =>
      this.stats.alertas = r.results?.length ?? r.length ?? 0);
    this.api.get<any>('/caja/', { ...params, estado: 'ABIERTA' }).subscribe(r =>
      this.cajasAbiertas = r.results ?? r);
  }
}
