import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { AlertaStock } from '../../../shared/models/models';

@Component({
  selector: 'app-stock-alertas',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatButtonModule, MatIconModule, MatSnackBarModule, MatCardModule],
  template: `
    <div class="page-header">
      <h1>Alertas de stock</h1>
      <span style="font-size:.9rem;color:#888">{{ alertas.length }} alerta(s) pendiente(s)</span>
    </div>

    @if (alertas.length === 0) {
      <div style="text-align:center;padding:64px;color:#bbb">
        <mat-icon style="font-size:56px;width:56px;height:56px;color:#a5d6a7">check_circle</mat-icon>
        <p style="margin-top:12px;color:#666">No hay alertas pendientes. ¡Todo en orden!</p>
      </div>
    } @else {
      <div class="alert-banner" style="margin-bottom:16px">
        <mat-icon>warning</mat-icon>
        Repón los productos listados antes de que se agoten.
      </div>

      <div class="card">
        <table mat-table [dataSource]="alertas" class="full-width">
          <ng-container matColumnDef="producto">
            <th mat-header-cell *matHeaderCellDef>Producto</th>
            <td mat-cell *matCellDef="let a"><strong>{{ a.producto_nombre }}</strong></td>
          </ng-container>
          <ng-container matColumnDef="sucursal">
            <th mat-header-cell *matHeaderCellDef>Sucursal</th>
            <td mat-cell *matCellDef="let a">{{ a.sucursal_nombre }}</td>
          </ng-container>
          <ng-container matColumnDef="nivel">
            <th mat-header-cell *matHeaderCellDef>Nivel</th>
            <td mat-cell *matCellDef="let a">
              <span [class]="a.nivel === 'AGOTADO' ? 'chip-agotado' : 'chip-bajo'"
                    style="padding:4px 10px;border-radius:12px;font-size:.8rem">
                {{ a.nivel }}
              </span>
            </td>
          </ng-container>
          <ng-container matColumnDef="cantidad">
            <th mat-header-cell *matHeaderCellDef>Stock actual</th>
            <td mat-cell *matCellDef="let a">
              <strong [style.color]="a.cantidad_actual === 0 ? '#c62828' : '#f57f17'">
                {{ a.cantidad_actual }}
              </strong> / mín. {{ a.stock_minimo }}
            </td>
          </ng-container>
          <ng-container matColumnDef="fecha">
            <th mat-header-cell *matHeaderCellDef>Generada</th>
            <td mat-cell *matCellDef="let a" style="font-size:.82rem;color:#888">{{ a.creada_en | date:'dd/MM HH:mm' }}</td>
          </ng-container>
          <ng-container matColumnDef="acciones">
            <th mat-header-cell *matHeaderCellDef>Acción</th>
            <td mat-cell *matCellDef="let a">
              <button mat-stroked-button color="primary" (click)="resolver(a)">
                <mat-icon>check</mat-icon> Marcar resuelta
              </button>
            </td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="cols"></tr>
          <tr mat-row *matRowDef="let row; columns: cols;"
              [style.background]="row.nivel === 'AGOTADO' ? '#fff8f8' : '#fffde7'"></tr>
        </table>
      </div>
    }
  `
})
export class StockAlertasComponent implements OnInit {
  alertas: AlertaStock[] = [];
  cols = ['producto', 'sucursal', 'nivel', 'cantidad', 'fecha', 'acciones'];

  constructor(private api: ApiService, private auth: AuthService, private snack: MatSnackBar) {}

  ngOnInit() { this.cargar(); }

  cargar() {
    const sucursal = this.auth.currentUser()?.sucursal_id;
    const params: any = { estado: 'PENDIENTE' };
    if (sucursal) params['inventario__sucursal'] = sucursal;
    this.api.get<any>('/inventario/alertas/', params).subscribe(r => this.alertas = r.results ?? r);
  }

  resolver(a: AlertaStock) {
    this.api.patch(`/inventario/alertas/${a.id}/resolver/`, {}).subscribe({
      next: () => { this.snack.open('Alerta marcada como resuelta', '', { duration: 3000 }); this.cargar(); },
      error: () => this.snack.open('Error', '', { duration: 3000, panelClass: 'error' })
    });
  }
}
