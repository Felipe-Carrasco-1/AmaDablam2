import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { Inventario, Categoria, DetalleVenta } from '../../../shared/models/models';
import { TicketVentaComponent } from '../../../shared/components/ticket-venta/ticket-venta.component';
import { QRCodeModule } from 'angularx-qrcode';

interface ItemCarrito { inventario: Inventario; cantidad: number; subtotal: number; }

@Component({
  selector: 'app-nueva-venta',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule,
            MatFormFieldModule, MatInputModule, MatSelectModule, MatSnackBarModule,
            MatDividerModule, MatChipsModule, TicketVentaComponent, QRCodeModule],
  template: `
    <div style="display:grid;grid-template-columns:1fr 380px;gap:20px;height:calc(100vh - 112px)">

      <!-- Catálogo de productos -->
      <div style="overflow-y:auto">
        @if (!cajaAbierta) {
          <div class="alert-banner">
            <mat-icon>warning</mat-icon>
            No hay caja abierta. Ve a <strong style="margin:0 4px">Caja</strong> para abrir una antes de vender.
          </div>
        }

        <div class="actions-bar">
          <mat-form-field appearance="outline" style="width:180px">
            <mat-label>Categoría</mat-label>
            <mat-select [(ngModel)]="catFiltro" (ngModelChange)="filtrar()">
              <mat-option [value]="null">Todas</mat-option>
              @for (c of categorias; track c.id) {
                <mat-option [value]="c.id">{{ c.nombre }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline" style="flex:1">
            <mat-label>Buscar producto</mat-label>
            <input matInput [(ngModel)]="busqueda" (input)="filtrar()">
            <mat-icon matSuffix>search</mat-icon>
          </mat-form-field>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px">
          @for (inv of productosFiltrados; track inv.id) {
            <div class="producto-card" [class.agotado]="!inv.activo || inv.cantidad === 0"
                 (click)="agregar(inv)">
              <div class="producto-nombre">{{ inv.producto_nombre }}</div>
              <div class="producto-precio">$ {{ inv.producto_precio | number }}</div>
              <div class="producto-stock" [class.bajo]="inv.estado_stock === 'BAJO'"
                   [class.agotado-text]="inv.estado_stock === 'AGOTADO'">
                {{ inv.cantidad === 0 ? 'Agotado' : 'Stock: ' + inv.cantidad }}
              </div>
            </div>
          }
          @if (productosFiltrados.length === 0) {
            <p style="color:#888;grid-column:1/-1;text-align:center;padding:32px">Sin productos disponibles</p>
          }
        </div>
      </div>

      <!-- Carrito y cobro -->
      <mat-card style="display:flex;flex-direction:column;height:100%;overflow:hidden">
        <mat-card-header style="background:#4e342e;color:white;padding:16px;margin:-16px -16px 0">
          <mat-card-title style="color:white;margin:0">
            <mat-icon style="vertical-align:middle;margin-right:8px">shopping_cart</mat-icon>
            Carrito ({{ carrito.length }})
          </mat-card-title>
        </mat-card-header>

        <mat-card-content style="flex:1;overflow-y:auto;padding:12px 0">
          @if (carrito.length === 0) {
            <div style="text-align:center;padding:32px;color:#aaa">
              <mat-icon style="font-size:40px;width:40px;height:40px">remove_shopping_cart</mat-icon>
              <p>Carrito vacío</p>
            </div>
          }
          @for (item of carrito; track item.inventario.id; let i = $index) {
            <div style="display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #f0f0f0">
              <div style="flex:1">
                <div style="font-size:.9rem;font-weight:500">{{ item.inventario.producto_nombre }}</div>
                <div style="font-size:.8rem;color:#666">$ {{ item.inventario.producto_precio | number }} c/u</div>
              </div>
              <div style="display:flex;align-items:center;gap:4px">
                <button mat-icon-button style="width:28px;height:28px" (click)="decrementar(i)">
                  <mat-icon style="font-size:18px">remove</mat-icon>
                </button>
                <span style="width:24px;text-align:center;font-weight:700">{{ item.cantidad }}</span>
                <button mat-icon-button style="width:28px;height:28px" (click)="incrementar(i)"
                        [disabled]="item.cantidad >= item.inventario.cantidad">
                  <mat-icon style="font-size:18px">add</mat-icon>
                </button>
              </div>
              <div style="width:72px;text-align:right;font-weight:700">$ {{ item.subtotal | number }}</div>
              <button mat-icon-button color="warn" style="width:28px;height:28px" (click)="eliminar(i)">
                <mat-icon style="font-size:18px">close</mat-icon>
              </button>
            </div>
          }
        </mat-card-content>

        <div style="border-top:2px solid #4e342e;padding-top:12px">
          <div style="display:flex;justify-content:space-between;font-size:1.2rem;font-weight:700;margin-bottom:12px">
            <span>Total</span>
            <span style="color:#4e342e">$ {{ total | number }}</span>
          </div>

          @if (carrito.length > 0) {
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Método de pago</mat-label>
              <mat-select [(ngModel)]="metodoPago">
                <mat-option value="EFECTIVO">💵 Efectivo</mat-option>
                <mat-option value="TARJETA">💳 Tarjeta (Débito/Crédito)</mat-option>
                <mat-option value="TRANSFERENCIA">📲 Transferencia</mat-option>
              </mat-select>
            </mat-form-field>

            @if (metodoPago === 'EFECTIVO') {
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Monto recibido</mat-label>
                <input matInput type="number" [(ngModel)]="montoRecibido" [min]="total">
                <span matPrefix>$ </span>
              </mat-form-field>
              @if (montoRecibido >= total) {
                <div style="background:#e8f5e9;padding:8px 12px;border-radius:4px;margin-bottom:8px;display:flex;justify-content:space-between">
                  <span>Vuelto</span>
                  <strong style="color:#2e7d32">$ {{ (montoRecibido - total) | number }}</strong>
                </div>
              }
            }

            @if (metodoPago === 'TARJETA' || metodoPago === 'TRANSFERENCIA') {
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Referencia / N° Operación</mat-label>
                <input matInput [(ngModel)]="referencia" placeholder="Ej: 123456">
                <mat-icon matSuffix>assignment</mat-icon>
              </mat-form-field>
            }

            <button mat-raised-button color="primary" class="full-width"
                    style="height:52px;font-size:1rem"
                    [disabled]="!puedeVender || procesando"
                    (click)="confirmarVenta()">
              @if (procesando) { Procesando... } @else { ✓ Confirmar venta }
            </button>
            <button mat-button color="warn" class="full-width" style="margin-top:4px" (click)="limpiarCarrito()">
              Limpiar carrito
            </button>
          }
        </div>
      </mat-card>
    </div>

    <!-- Modal Boleta -->
    @if (ventaReciente) {
      <div class="overlay">
        <div class="modal-ticket">
          <div style="display:flex;justify-content:flex-end;margin-bottom:10px">
            <button mat-icon-button (click)="ventaReciente = null"><mat-icon>close</mat-icon></button>
          </div>
          <app-ticket-venta [venta]="ventaReciente"></app-ticket-venta>
          
          <!-- QR de Fidelidad -->
          <div style="margin-top:20px;padding:15px;background:#fdf5ee;border:2px dashed #4e342e;border-radius:12px;text-align:center;" class="no-print">
            <p style="margin:0 0 10px;font-weight:700;color:#4e342e;font-size:0.9rem;">
              🎁 ¡GANA UN SELLO!
            </p>
            <div style="display:flex;justify-content:center;background:white;padding:10px;border-radius:8px;display:inline-block;">
              <qrcode [qrdata]="getClaimUrl(ventaReciente.claim_token)" [width]="160" [errorCorrectionLevel]="'M'"></qrcode>
            </div>
            <p style="margin:10px 0 0;font-size:0.75rem;color:#8d6e63;">
              Escanea con tu celular para acumular puntos
            </p>
          </div>

          <div style="margin-top:20px;display:flex;gap:10px" class="no-print">
            <button mat-raised-button color="primary" style="flex:1" (click)="imprimir()">
              <mat-icon>print</mat-icon> Imprimir
            </button>
            <button mat-stroked-button style="flex:1" (click)="ventaReciente = null">Cerrar</button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .producto-card {
      background: white;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      padding: 14px;
      cursor: pointer;
      transition: all .15s;
      &:hover { border-color: #4e342e; box-shadow: 0 2px 8px rgba(78,52,46,.15); transform: translateY(-1px); }
      &.agotado { opacity: .45; cursor: not-allowed; }
    }
    .producto-nombre { font-size: .9rem; font-weight: 600; margin-bottom: 4px; }
    .producto-precio { font-size: 1.05rem; font-weight: 700; color: #4e342e; margin-bottom: 4px; }
    .producto-stock { font-size: .78rem; color: #888; }
    .producto-stock.bajo { color: #f57f17; font-weight: 500; }
    .producto-stock.agotado-text { color: #c62828; font-weight: 500; }

    .full-width { width: 100%; }
    .alert-banner { background:#fff3e0; border:1px solid #ffe0b2; border-radius:6px; padding:12px 16px; display:flex; align-items:center; gap:8px; margin-bottom:16px; color:#e65100; }
    .overlay { position: fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.6); z-index:9999; display:flex; align-items:center; justify-content:center; }
    .modal-ticket { background:white; padding:20px; border-radius:8px; max-height:90vh; overflow-y:auto; box-shadow: 0 4px 25px rgba(0,0,0,0.4); min-width: 320px; }

    @media print {
      .no-print { display: none !important; }
    }
  `]
})
export class NuevaVentaComponent implements OnInit {
  productos: Inventario[] = [];
  productosFiltrados: Inventario[] = [];
  categorias: Categoria[] = [];
  carrito: ItemCarrito[] = [];
  catFiltro: number | null = null;
  busqueda = '';
  metodoPago = 'EFECTIVO';
  montoRecibido = 0;
  referencia = '';
  procesando = false;
  ventaReciente: any = null;
  cajaAbierta: any = null;

  get total() { return this.carrito.reduce((s, i) => s + Number(i.subtotal), 0); }
  get puedeVender() {
    if (!this.cajaAbierta || this.carrito.length === 0) return false;
    if (this.metodoPago === 'EFECTIVO') return this.montoRecibido >= this.total;
    return true;
  }

  constructor(private api: ApiService, private auth: AuthService, private snack: MatSnackBar) {}

  ngOnInit() {
    const sucursal = this.auth.currentUser()?.sucursal_id;
    if (sucursal) {
      this.api.get<any>('/inventario/', { sucursal, activo: true }).subscribe(r => {
        this.productos = (r.results ?? r).filter((i: Inventario) => i.cantidad > 0);
        this.filtrar();
      });
      this.api.get<any>('/caja/activa/', { sucursal }).subscribe(r => this.cajaAbierta = r);
    }
    this.api.get<any>('/productos/categorias/').subscribe(r => this.categorias = r.results ?? r);
  }

  filtrar() {
    this.productosFiltrados = this.productos.filter(inv => {
      const matchCat = !this.catFiltro || inv.producto === this.catFiltro;
      const matchBusq = !this.busqueda || inv.producto_nombre.toLowerCase().includes(this.busqueda.toLowerCase());
      return matchCat && matchBusq;
    });
  }

  agregar(inv: Inventario) {
    if (!inv.activo || inv.cantidad === 0) return;
    const idx = this.carrito.findIndex(i => i.inventario.id === inv.id);
    if (idx >= 0) {
      if (this.carrito[idx].cantidad < inv.cantidad) {
        this.carrito[idx].cantidad++;
        this.carrito[idx].subtotal = Number(this.carrito[idx].cantidad) * Number(inv.producto_precio);
      }
    } else {
      this.carrito.push({ inventario: inv, cantidad: 1, subtotal: Number(inv.producto_precio) });
    }
    this.montoRecibido = this.total;
  }

  incrementar(i: number) {
    const item = this.carrito[i];
    if (item.cantidad < item.inventario.cantidad) {
      item.cantidad++; 
      item.subtotal = Number(item.cantidad) * Number(item.inventario.producto_precio);
    }
    this.montoRecibido = this.total;
  }

  decrementar(i: number) {
    if (this.carrito[i].cantidad === 1) { this.eliminar(i); return; }
    this.carrito[i].cantidad--;
    this.carrito[i].subtotal = Number(this.carrito[i].cantidad) * Number(this.carrito[i].inventario.producto_precio);
    this.montoRecibido = this.total;
  }

  eliminar(i: number) { this.carrito.splice(i, 1); this.montoRecibido = this.total; }

  limpiarCarrito() { this.carrito = []; this.montoRecibido = 0; this.referencia = ''; }

  confirmarVenta() {
    if (!this.puedeVender) return;
    this.procesando = true;
    const sucursal = this.auth.currentUser()?.sucursal_id;
    const payload = {
      sucursal,
      metodo_pago: this.metodoPago,
      monto_recibido: this.metodoPago === 'EFECTIVO' ? this.montoRecibido : this.total,
      referencia: (this.metodoPago === 'TARJETA' || this.metodoPago === 'TRANSFERENCIA') ? this.referencia : '',
      caja: this.cajaAbierta?.id ?? null,
      items: this.carrito.map(i => ({ producto: i.inventario.producto, cantidad: i.cantidad }))
    };
    this.api.post<any>('/ventas/crear/', payload).subscribe({
      next: (venta) => {
        const vuelto = venta.vuelto > 0 ? ` · Vuelto: $${Number(venta.vuelto).toLocaleString()}` : '';
        this.snack.open(`✅ Venta #${venta.id} registrada${vuelto}`, '', { duration: 5000 });
        this.ventaReciente = venta; // Mostramos la boleta
        this.limpiarCarrito();
        this.ngOnInit();
        this.procesando = false;
      },
      error: (err) => {
        this.snack.open(err?.error?.detail ?? 'Error al procesar la venta', 'Cerrar', { duration: 5000, panelClass: 'error' });
        this.procesando = false;
      }
    });
  }

  imprimir() {
    const ticketEl = document.querySelector('#print-section');
    if (!ticketEl) { window.print(); return; }

    const printContent = ticketEl.innerHTML;
    const popup = window.open('', '_blank', 'width=400,height=700,scrollbars=yes');
    if (!popup) return;

    popup.document.write(`
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <title>Boleta de Venta</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body {
            font-family: 'Courier New', Courier, monospace;
            font-size: 12px;
            line-height: 1.3;
            color: black;
            background: white;
            padding: 10mm 5mm;
            width: 80mm;
          }
          .header { text-align: center; margin-bottom: 10px; }
          .border-box { border: 2px solid black; padding: 8px; font-weight: bold; font-size: 12px; margin-bottom: 8px; }
          .business-name { margin: 4px 0; font-size: 16px; text-transform: uppercase; }
          .info { margin-bottom: 8px; }
          .comanda { font-weight: bold; font-size: 14px; margin-bottom: 6px; }
          .info-row { display: flex; justify-content: space-between; padding: 1px 0; }
          .divider { text-align: center; border-top: 1px dashed #000; border-bottom: 1px dashed #000; padding: 3px 0; margin: 8px 0; }
          .items-table { width: 100%; border-collapse: collapse; margin-bottom: 6px; }
          .items-table th { border-bottom: 1px solid black; text-align: left; padding-bottom: 3px; }
          .items-table td { padding: 2px 0; }
          .total-section { display: flex; justify-content: space-between; border-top: 2px solid black; padding-top: 5px; font-weight: bold; font-size: 14px; margin-bottom: 4px; }
          .footer { text-align: center; margin-top: 16px; font-size: 12px; }
          [style*="text-align:right"] { text-align: right; }
        </style>
      </head>
      <body>
        ${printContent}
      </body>
      </html>
    `);

    popup.document.close();
    popup.onload = () => {
      popup.focus();
      popup.print();
      popup.close();
    };
  }

  getClaimUrl(token: string): string {
    const base = window.location.origin;
    return `${base}/reclamar-sello?token=${token}`;
  }
}
