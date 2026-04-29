import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { AperturaCaja } from '../../../shared/models/models';

@Component({
  selector: 'app-caja-cajero',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule,
            MatFormFieldModule, MatInputModule, MatSnackBarModule, MatDividerModule],
  template: `
    <div class="page-header"><h1>Caja — {{ sucursalNombre }}</h1></div>

    @if (!caja) {
      <!-- Sin caja abierta -->
      <div style="max-width:480px;margin:0 auto">
        <mat-card class="card" style="text-align:center;padding:40px">
          <mat-icon style="font-size:64px;width:64px;height:64px;color:#bdbdbd">point_of_sale</mat-icon>
          <h2 style="margin:16px 0 8px">No hay caja abierta</h2>
          <p style="color:#888;margin-bottom:24px">Para comenzar a vender debes abrir la caja con el monto inicial en efectivo.</p>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Monto inicial ($)</mat-label>
            <input matInput type="number" [(ngModel)]="montoInicial" min="0">
            <span matPrefix>$ </span>
          </mat-form-field>

          <button mat-raised-button color="primary" style="width:100%;height:52px;font-size:1rem;margin-top:8px"
                  [disabled]="montoInicial < 0 || abriendo"
                  (click)="abrirCaja()">
            <mat-icon>lock_open</mat-icon>
            {{ abriendo ? 'Abriendo...' : 'Abrir caja' }}
          </button>
        </mat-card>
      </div>

    } @else {
      <!-- Caja abierta -->
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;max-width:900px">
        <mat-card class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
            <h3 style="margin:0;color:#4e342e">
              <mat-icon style="vertical-align:middle;margin-right:6px">info</mat-icon>
              Estado de caja
            </h3>
            <button mat-icon-button (click)="cargarCaja()" [disabled]="cargando">
              <mat-icon [class.spinner]="cargando">refresh</mat-icon>
            </button>
          </div>
          
          <div style="display:flex;flex-direction:column;gap:12px">
            <!-- Sesión activa -->
            <div style="background:#e8f5e9;border:1px solid #c8e6c9;border-radius:6px;padding:10px 14px">
              <div style="display:flex;align-items:center;gap:8px;font-size:.85rem;color:#2e7d32;margin-bottom:4px">
                <mat-icon style="font-size:16px;width:16px;height:16px">radio_button_checked</mat-icon>
                <strong>Sesión activa</strong>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:.9rem">
                <span style="color:#555">Apertura</span>
                <strong>{{ caja.apertura | date:'dd/MM/yyyy HH:mm' }}</strong>
              </div>
            </div>
            <div style="display:flex;justify-content:space-between">
              <span style="color:#666">Cajero</span>
              <strong>{{ caja.cajero_nombre }}</strong>
            </div>
            <div style="display:flex;justify-content:space-between">
              <span style="color:#666">Monto inicial</span>
              <strong>$ {{ caja.monto_inicial | number }}</strong>
            </div>
            <mat-divider></mat-divider>
            <div style="display:flex;justify-content:space-between">
              <span style="color:#666">Ventas totales (todos los medios)</span>
              <strong>$ {{ caja.total_ventas | number }}</strong>
            </div>
            <div style="display:flex;justify-content:space-between">
              <span style="color:#666">Ventas en efectivo</span>
              <strong style="color:#2e7d32">$ {{ caja.total_efectivo | number }}</strong>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:1.1rem">
              <span style="color:#666">Monto esperado (Efectivo)</span>
              <strong style="color:#4e342e">$ {{ esperado | number }}</strong>
            </div>
          </div>
        </mat-card>

        <mat-card class="card" style="border:2px solid #ffcdd2">
          <h3 style="margin-bottom:16px;color:#c62828">
            <mat-icon style="vertical-align:middle;margin-right:6px">lock</mat-icon>
            Cerrar caja
          </h3>
          <p style="color:#666;font-size:.9rem;margin-bottom:16px">
            Cuenta el efectivo en caja e ingresa el monto real. El sistema calculará si hay diferencia.
          </p>
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Monto contado ($)</mat-label>
            <input matInput type="number" [(ngModel)]="montoFinal" min="0">
            <span matPrefix>$ </span>
          </mat-form-field>

          @if (montoFinal >= 0) {
            <div [style.background]="diff < 0 ? '#ffebee' : '#e8f5e9'"
                 style="padding:10px 14px;border-radius:4px;margin-bottom:12px;display:flex;justify-content:space-between">
              <span>{{ diff < 0 ? 'Faltante' : 'Sobrante' }}</span>
              <strong [style.color]="diff < 0 ? '#c62828' : '#2e7d32'">
                {{ diff >= 0 ? '+' : '' }}$ {{ diff | number }}
              </strong>
            </div>
          }

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Observaciones (opcional)</mat-label>
            <textarea matInput [(ngModel)]="observacion" rows="2"></textarea>
          </mat-form-field>

          <button mat-raised-button color="warn" class="full-width" style="height:52px;font-size:1rem"
                  [disabled]="montoFinal < 0 || cerrando"
                  (click)="cerrarCaja()">
            <mat-icon>lock</mat-icon>
            {{ cerrando ? 'Cerrando...' : 'Confirmar cierre de caja' }}
          </button>
        </mat-card>
      </div>
    }
  `,
  styles: [`
    .spinner {
      animation: rotate 1s linear infinite;
    }
    @keyframes rotate {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    .card { margin-bottom: 24px; }
  `]
})
export class CajaCajeroComponent implements OnInit {
  caja: AperturaCaja | null = null;
  sucursalNombre = '';
  montoInicial = 0;
  montoFinal = 0;
  observacion = '';
  abriendo = false;
  cerrando = false;
  cargando = false;

  get esperado(): number { 
    if (!this.caja) return 0;
    const inicial = Number(this.caja.monto_inicial) || 0;
    const ventas = Number(this.caja.total_efectivo) || 0;
    return Math.round(inicial + ventas);
  }
  
  get diff(): number { 
    const contado = Number(this.montoFinal) || 0;
    return Math.round(contado - this.esperado); 
  }

  constructor(private api: ApiService, private auth: AuthService, private snack: MatSnackBar) {}

  ngOnInit() {
    this.cargarCaja();
  }

  cargarCaja() {
    const user = this.auth.currentUser();
    this.sucursalNombre = user?.sucursal_nombre ?? '';
    const sucursal = user?.sucursal_id;
    if (sucursal) {
      this.cargando = true;
      this.api.get<any>('/caja/activa/', { sucursal }).subscribe({
        next: (r) => { 
          this.caja = r; 
          if (r) this.montoFinal = Math.round(Number(r.monto_inicial) + Number(r.total_efectivo)); 
          this.cargando = false;
        },
        error: () => this.cargando = false
      });
    }
  }

  abrirCaja() {
    const sucursal = this.auth.currentUser()?.sucursal_id;
    if (!sucursal) return;
    this.abriendo = true;
    this.api.post<AperturaCaja>('/caja/abrir/', { sucursal, monto_inicial: this.montoInicial }).subscribe({
      next: (c) => { this.caja = c; this.montoFinal = c.monto_inicial; this.abriendo = false; this.snack.open('✅ Caja abierta', '', { duration: 3000 }); },
      error: (err) => { this.snack.open(err?.error?.detail ?? 'Error al abrir caja', 'Cerrar', { duration: 4000, panelClass: 'error' }); this.abriendo = false; }
    });
  }

  cerrarCaja() {
    if (!this.caja) return;
    this.cerrando = true;
    this.api.patch<AperturaCaja>(`/caja/${this.caja.id}/cerrar/`, { monto_final: this.montoFinal, observacion_cierre: this.observacion }).subscribe({
      next: () => { this.snack.open('✅ Caja cerrada correctamente', '', { duration: 4000 }); this.caja = null; this.cerrando = false; },
      error: (err) => { this.snack.open(err?.error?.detail ?? 'Error al cerrar caja', 'Cerrar', { duration: 4000, panelClass: 'error' }); this.cerrando = false; }
    });
  }
}
