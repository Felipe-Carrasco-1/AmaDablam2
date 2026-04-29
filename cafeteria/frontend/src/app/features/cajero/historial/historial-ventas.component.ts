import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { interval, Subscription } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { Venta } from '../../../shared/models/models';
import { TicketVentaComponent } from '../../../shared/components/ticket-venta/ticket-venta.component';

@Component({
  selector: 'app-historial-ventas',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatIconModule,
            MatSnackBarModule, MatCardModule, MatExpansionModule,
            MatSelectModule, MatFormFieldModule, TicketVentaComponent],
  template: `
    <!-- Header con info de la caja activa -->
    <div class="page-header">
      <div>
        <div style="display:flex;align-items:center;gap:12px">
          <h1 style="margin:0">Historial de ventas</h1>
          <button mat-icon-button (click)="cargarVentas()" title="Recargar">
            <mat-icon>refresh</mat-icon>
          </button>
        </div>
        @if (cajaActiva) {
          <div class="caja-info-bar">
            <mat-icon style="font-size:16px;width:16px;height:16px;color:#2e7d32">radio_button_checked</mat-icon>
            <span>Caja abierta desde <strong>{{ cajaActiva.apertura | date:'dd/MM/yyyy HH:mm' }}</strong></span>
            <span class="duracion-badge">{{ duracionSesion }}</span>
          </div>
        } @else {
          <div class="caja-info-bar" style="color:#c62828">
            <mat-icon style="font-size:16px;width:16px;height:16px">radio_button_unchecked</mat-icon>
            <span>Sin caja abierta — mostrando ventas de hoy</span>
          </div>
        }
      </div>
      <div style="text-align:right">
        <div style="font-size:1rem;color:#666">
          {{ ventasFiltradas.length }} ventas
        </div>
        <div style="font-size:1.2rem;font-weight:700;color:#4e342e">
          $ {{ totalFiltrado | number }}
        </div>
      </div>
    </div>

    <!-- Filtros -->
    <div class="filtros-bar">
      <mat-form-field appearance="outline" style="width:200px">
        <mat-label>Tipo de pago</mat-label>
        <mat-select [(ngModel)]="filtroPago" (ngModelChange)="aplicarFiltro()">
          <mat-option value="">Todos</mat-option>
          <mat-option value="EFECTIVO">💵 Efectivo</mat-option>
          <mat-option value="TARJETA">💳 Tarjeta</mat-option>
          <mat-option value="TRANSFERENCIA">📲 Transferencia</mat-option>
        </mat-select>
      </mat-form-field>

      <mat-form-field appearance="outline" style="width:180px">
        <mat-label>Estado</mat-label>
        <mat-select [(ngModel)]="filtroEstado" (ngModelChange)="aplicarFiltro()">
          <mat-option value="">Todos</mat-option>
          <mat-option value="COMPLETADA">✅ Completada</mat-option>
          <mat-option value="ANULADA">❌ Anulada</mat-option>
        </mat-select>
      </mat-form-field>

      @if (filtroPago || filtroEstado) {
        <button mat-stroked-button (click)="limpiarFiltros()">
          <mat-icon>filter_list_off</mat-icon> Limpiar filtros
        </button>
      }
    </div>

    <!-- Lista vacía -->
    @if (ventasFiltradas.length === 0) {
      <div style="text-align:center;padding:64px;color:#bbb">
        <mat-icon style="font-size:56px;width:56px;height:56px">receipt_long</mat-icon>
        <p style="margin-top:12px">
          {{ filtroPago || filtroEstado ? 'No hay ventas con los filtros aplicados' : 'No hay ventas en esta sesión de caja' }}
        </p>
      </div>
    }

    <!-- Ventas -->
    @for (venta of ventasFiltradas; track venta.id) {
      <mat-expansion-panel style="margin-bottom:8px">
        <mat-expansion-panel-header>
          <mat-panel-title>
            <strong>#{{ venta.id }}</strong>
            <span style="margin:0 12px;color:#666;font-size:.9rem">{{ venta.fecha | date:'HH:mm' }}</span>
            <span [class]="venta.estado === 'COMPLETADA' ? 'chip-ok' : 'chip-anulado'"
                  style="padding:2px 10px;border-radius:10px;font-size:.78rem">
              {{ venta.estado }}
            </span>
          </mat-panel-title>
          <mat-panel-description style="justify-content:flex-end;gap:12px;align-items:center">
            <span class="chip-pago">{{ metodoLabel(venta.metodo_pago) }}</span>
            <span style="font-weight:700;color:#4e342e">$ {{ venta.total | number }}</span>
          </mat-panel-description>
        </mat-expansion-panel-header>

        <div style="padding:8px 0">
          @for (d of venta.detalles; track d.id) {
            <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #f5f5f5">
              <span>{{ d.producto_nombre }} × {{ d.cantidad }}</span>
              <span>$ {{ d.subtotal | number }}</span>
            </div>
          }

          <div style="display:flex;justify-content:space-between;margin-top:8px;font-size:.85rem;color:#666">
            <span>Recibido: $ {{ venta.monto_recibido | number }}</span>
            @if (venta.metodo_pago === 'EFECTIVO') {
              <span>Vuelto: $ {{ venta.vuelto | number }}</span>
            }
          </div>

          @if (venta.referencia) {
            <div style="margin-top:4px;font-size:.85rem;color:#C29B57;font-weight:600">
              🔖 Ref: {{ venta.referencia }}
            </div>
          }

          <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">
            <button mat-stroked-button (click)="verBoleta(venta)">
              <mat-icon>receipt</mat-icon> Ver boleta
            </button>
            <button mat-stroked-button (click)="imprimirBoleta(venta)">
              <mat-icon>print</mat-icon> Imprimir
            </button>
            @if (venta.estado === 'COMPLETADA') {
              <button mat-stroked-button color="warn" (click)="anular(venta)">
                <mat-icon>cancel</mat-icon> Anular
              </button>
            }
          </div>
        </div>
      </mat-expansion-panel>
    }

    <!-- Modal Boleta -->
    @if (ventaSeleccionada) {
      <div class="overlay" (click)="cerrarBoleta()">
        <div class="modal-ticket" (click)="$event.stopPropagation()">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
            <strong style="font-size:1.1rem">Boleta #{{ ventaSeleccionada.id }}</strong>
            <button mat-icon-button (click)="cerrarBoleta()"><mat-icon>close</mat-icon></button>
          </div>
          <app-ticket-venta [venta]="ventaSeleccionada"></app-ticket-venta>
          <div style="margin-top:16px;display:flex;gap:10px">
            <button mat-raised-button color="primary" style="flex:1" (click)="imprimirBoleta(ventaSeleccionada!)">
              <mat-icon>print</mat-icon> Imprimir
            </button>
            <button mat-stroked-button style="flex:1" (click)="cerrarBoleta()">Cerrar</button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .page-header { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:16px; }
    .filtros-bar { display:flex; gap:12px; align-items:center; flex-wrap:wrap; margin-bottom:20px; }

    .caja-info-bar {
      display: flex; align-items: center; gap: 6px;
      font-size: .88rem; color: #2e7d32; margin-top: 6px;
    }
    .duracion-badge {
      background: #e8f5e9; color: #2e7d32; border: 1px solid #c8e6c9;
      padding: 1px 8px; border-radius: 10px; font-size: .8rem; font-weight: 600;
    }

    .chip-ok { background:#e8f5e9; color:#2e7d32; border:1px solid #c8e6c9; }
    .chip-anulado { background:#ffebee; color:#c62828; border:1px solid #ffcdd2; }
    .chip-pago {
      background:#f3e5f5; color:#6a1b9a; border:1px solid #e1bee7;
      padding:2px 8px; border-radius:10px; font-size:.78rem;
    }

    .overlay {
      position:fixed; top:0; left:0; width:100%; height:100%;
      background:rgba(0,0,0,0.6); z-index:9999;
      display:flex; align-items:center; justify-content:center;
    }
    .modal-ticket {
      background:white; padding:20px; border-radius:8px;
      max-height:90vh; overflow-y:auto;
      box-shadow:0 4px 25px rgba(0,0,0,0.4); min-width:340px;
    }
  `]
})
export class HistorialVentasComponent implements OnInit, OnDestroy {
  ventas: Venta[] = [];
  ventasFiltradas: Venta[] = [];
  ventaSeleccionada: Venta | null = null;
  cajaActiva: any = null;
  filtroPago = '';
  filtroEstado = '';
  duracionSesion = '';
  private timerSub?: Subscription;

  get totalFiltrado() {
    return this.ventasFiltradas
      .filter(v => v.estado === 'COMPLETADA')
      .reduce((s, v) => s + Number(v.total), 0);
  }

  constructor(private api: ApiService, private auth: AuthService, private snack: MatSnackBar) {}

  ngOnInit() {
    this.cargarCajaYVentas();
    // Actualizar el contador de duración cada minuto
    this.timerSub = interval(60000).subscribe(() => this.actualizarDuracion());
  }

  ngOnDestroy() {
    this.timerSub?.unsubscribe();
  }

  cargarCajaYVentas() {
    const user = this.auth.currentUser();
    const sucursal = user?.sucursal_id;
    if (!sucursal) return;

    // Primero cargamos la caja activa
    this.api.get<any>('/caja/activa/', { sucursal }).subscribe({
      next: (caja) => {
        this.cajaActiva = caja;
        this.actualizarDuracion();
        this.cargarVentas(user, caja);
      },
      error: () => {
        this.cajaActiva = null;
        this.cargarVentas(user, null);
      }
    });
  }

  cargarVentas(user?: any, caja?: any) {
    const u = user ?? this.auth.currentUser();
    const c = caja !== undefined ? caja : this.cajaActiva;
    const params: any = { ordering: '-id' };

    if (u?.sucursal_id) params['sucursal'] = u.sucursal_id;

    if (c?.id) {
      // Filtrar por ID de caja (sesión exacta)
      params['caja'] = c.id;
    } else {
      // Sin caja abierta: mostrar ventas del día actual
      const hoy = new Date();
      const hoyStr = `${hoy.getFullYear()}-${String(hoy.getMonth()+1).padStart(2,'0')}-${String(hoy.getDate()).padStart(2,'0')}`;
      params['desde'] = hoyStr;
      params['hasta'] = hoyStr;
      if (u?.id) params['cajero'] = u.id;
    }

    this.api.get<any>('/ventas/', params).subscribe({
      next: (r) => {
        this.ventas = r.results || (Array.isArray(r) ? r : []);
        this.aplicarFiltro();
      },
      error: () => this.snack.open('Error al cargar historial', '', { duration: 3000 })
    });
  }

  cargarVentas_refresh() {
    this.cargarCajaYVentas();
  }

  actualizarDuracion() {
    if (!this.cajaActiva?.apertura) { this.duracionSesion = ''; return; }
    const apertura = new Date(this.cajaActiva.apertura);
    const ahora = new Date();
    const diffMs = ahora.getTime() - apertura.getTime();
    const horas = Math.floor(diffMs / 3600000);
    const minutos = Math.floor((diffMs % 3600000) / 60000);
    this.duracionSesion = horas > 0 ? `${horas}h ${minutos}m` : `${minutos}m`;
  }

  aplicarFiltro() {
    this.ventasFiltradas = this.ventas.filter(v => {
      const matchPago = !this.filtroPago || v.metodo_pago === this.filtroPago;
      const matchEstado = !this.filtroEstado || v.estado === this.filtroEstado;
      return matchPago && matchEstado;
    });
  }

  limpiarFiltros() {
    this.filtroPago = '';
    this.filtroEstado = '';
    this.aplicarFiltro();
  }

  metodoLabel(metodo: string): string {
    const map: Record<string, string> = {
      EFECTIVO: '💵 Efectivo',
      TARJETA: '💳 Tarjeta',
      TRANSFERENCIA: '📲 Transferencia',
      DEBITO: '💳 Débito',
      CREDITO: '💳 Crédito',
    };
    return map[metodo] ?? metodo;
  }

  verBoleta(v: Venta) { this.ventaSeleccionada = v; }
  cerrarBoleta() { this.ventaSeleccionada = null; }

  imprimirBoleta(v: Venta) {
    this.ventaSeleccionada = v;
    setTimeout(() => {
      const ticketEl = document.querySelector('#print-section');
      if (!ticketEl) return;
      const popup = window.open('', '_blank', 'width=400,height=700,scrollbars=yes');
      if (!popup) return;
      popup.document.write(`<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>Boleta #${v.id}</title>
        <style>
          * { margin:0; padding:0; box-sizing:border-box; }
          body { font-family:'Courier New',Courier,monospace; font-size:12px; line-height:1.3; color:black; background:white; padding:10mm 5mm; width:80mm; }
          .header { text-align:center; margin-bottom:10px; }
          .border-box { border:2px solid black; padding:8px; font-weight:bold; font-size:12px; margin-bottom:8px; }
          .business-name { margin:4px 0; font-size:16px; text-transform:uppercase; }
          .info { margin-bottom:8px; }
          .comanda { font-weight:bold; font-size:14px; margin-bottom:6px; }
          .info-row { display:flex; justify-content:space-between; padding:1px 0; }
          .divider { text-align:center; border-top:1px dashed #000; border-bottom:1px dashed #000; padding:3px 0; margin:8px 0; }
          .items-table { width:100%; border-collapse:collapse; margin-bottom:6px; }
          .items-table th { border-bottom:1px solid black; text-align:left; padding-bottom:3px; }
          .items-table td { padding:2px 0; }
          .total-section { display:flex; justify-content:space-between; border-top:2px solid black; padding-top:5px; font-weight:bold; font-size:14px; margin-bottom:4px; }
          .footer { text-align:center; margin-top:16px; font-size:12px; }
          [style*="text-align:right"] { text-align:right; }
        </style></head><body>${ticketEl.innerHTML}</body></html>`);
      popup.document.close();
      popup.onload = () => { popup.focus(); popup.print(); popup.close(); };
    }, 150);
  }

  anular(v: Venta) {
    if (!confirm(`¿Confirmas anular la venta #${v.id}?`)) return;
    this.api.patch(`/ventas/${v.id}/anular/`, {}).subscribe({
      next: () => { this.snack.open(`Venta #${v.id} anulada`, '', { duration: 3000 }); this.cargarCajaYVentas(); },
      error: () => this.snack.open('Error al anular', '', { duration: 3000, panelClass: 'error' })
    });
  }
}
