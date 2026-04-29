import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-ticket-venta',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (venta) {
      <div id="print-section" class="ticket">
        <!-- Encabezado -->
        <div class="header">
          <div class="border-box">
            COMPROBANTE DE PAGO<br>
            Nro. {{ padId(venta.id) }}
          </div>
          <h2 class="business-name">Cafetería {{ venta.sucursal_nombre }}</h2>
        </div>

        <!-- Datos de la venta -->
        <div class="info">
          <div class="comanda">Nro. Comanda : {{ venta.id }}</div>
          <div class="info-row"><span>Tipo Documento</span><span>: BOLETA</span></div>
          <div class="info-row"><span>Nro Documento</span><span>: {{ venta.id }}</span></div>
          <div class="info-row"><span>Caja</span><span>: CAJA{{ venta.caja ?? '01' }}</span></div>
          <div class="info-row"><span>Atendido Por</span><span>: {{ venta.cajero_nombre }}</span></div>
          <div class="info-row"><span>Tipo Venta</span><span>: VENTA DIRECTA</span></div>
          <div class="info-row"><span>Fecha Pago</span><span>: {{ venta.fecha | date:'dd/MM/yyyy HH:mm:ss' }}</span></div>
        </div>

        <!-- Detalle productos -->
        <div class="divider">* Detalle de los Productos *</div>
        <table class="items-table">
          <thead>
            <tr>
              <th style="width:30px">C/U</th>
              <th>Detalle</th>
              <th style="text-align:right">Total$</th>
            </tr>
          </thead>
          <tbody>
            @for (d of venta.detalles; track d.id) {
              <tr>
                <td>{{ d.cantidad }}</td>
                <td>{{ d.producto_nombre | uppercase }}</td>
                <td style="text-align:right">$ {{ d.subtotal | number }}</td>
              </tr>
            }
          </tbody>
        </table>

        <!-- Total -->
        <div class="total-section">
          <span>Total Pagado :</span>
          <strong>$ {{ venta.total | number }}</strong>
        </div>

        <!-- Detalle pagos -->
        <div class="divider">* Detalle de los Pagos *</div>
        <table class="items-table">
          <thead>
            <tr>
              <th style="width:30px">Cód</th>
              <th>Descripción</th>
              <th style="text-align:right">Total$</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>01</td>
              <td>{{ metodoLabel(venta.metodo_pago) }}</td>
              <td style="text-align:right">$ {{ venta.total | number }}</td>
            </tr>
            @if (venta.referencia) {
              <tr>
                <td></td>
                <td colspan="2" style="font-size:.8rem;color:#555">
                  Ref: {{ venta.referencia }}
                </td>
              </tr>
            }
          </tbody>
        </table>

        <!-- Pie -->
        <div class="footer">Gracias por su compra</div>
      </div>
    }
  `,
  styles: [`
    .ticket {
      width: 80mm;
      padding: 6mm 4mm;
      background: white;
      color: black;
      font-family: 'Courier New', Courier, monospace;
      font-size: 11px;
      line-height: 1.3;
    }
    .header { text-align: center; margin-bottom: 10px; }
    .border-box {
      border: 2px solid black;
      padding: 8px;
      font-weight: bold;
      font-size: 12px;
      margin-bottom: 8px;
    }
    .business-name { margin: 4px 0; font-size: 16px; text-transform: uppercase; }

    .info { margin-bottom: 8px; }
    .comanda { font-weight: bold; font-size: 14px; margin-bottom: 6px; }
    .info-row { display: flex; justify-content: space-between; padding: 1px 0; }

    .divider {
      text-align: center;
      border-top: 1px dashed #000;
      border-bottom: 1px dashed #000;
      padding: 3px 0;
      margin: 8px 0;
    }

    .items-table { width: 100%; border-collapse: collapse; margin-bottom: 6px; }
    .items-table th { border-bottom: 1px solid black; text-align: left; padding-bottom: 3px; }
    .items-table td { padding: 2px 0; }

    .total-section {
      display: flex;
      justify-content: space-between;
      border-top: 2px solid black;
      padding-top: 5px;
      font-weight: bold;
      font-size: 14px;
      margin-bottom: 4px;
    }

    .footer { text-align: center; margin-top: 16px; font-size: 12px; }
  `]
})
export class TicketVentaComponent {
  @Input() venta: any;

  padId(id: number): string {
    return String(id).padStart(6, '0');
  }

  metodoLabel(metodo: string): string {
    const map: Record<string, string> = {
      EFECTIVO: 'EFECTIVO',
      TARJETA: 'TARJETA DÉBITO/CRÉDITO',
      TRANSFERENCIA: 'TRANSFERENCIA',
      DEBITO: 'TARJETA DÉBITO',
      CREDITO: 'TARJETA CRÉDITO',
    };
    return map[metodo] ?? metodo;
  }
}
