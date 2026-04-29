import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { Inventario } from '../../../shared/models/models';

@Component({
  selector: 'app-stock-inventario',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatTableModule, MatButtonModule,
            MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule,
            MatSnackBarModule, MatCardModule, MatTooltipModule],
  template: `
    <div class="page-header">
      <h1>Inventario — {{ sucursalNombre }}</h1>
      <button mat-raised-button color="primary" (click)="cargar()">
        <mat-icon>refresh</mat-icon> Actualizar
      </button>
    </div>

    <div class="stat-cards" style="grid-template-columns:repeat(4,1fr)">
      <div class="stat-card">
        <div class="stat-value">{{ items.length }}</div>
        <div class="stat-label">Productos totales</div>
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
      <div class="actions-bar">
        <mat-form-field appearance="outline" style="width:140px">
          <mat-label>Filtrar estado</mat-label>
          <mat-select [(ngModel)]="filtroEstado" (ngModelChange)="filtrar()">
            <mat-option value="">Todos</mat-option>
            <mat-option value="OK">OK</mat-option>
            <mat-option value="BAJO">Bajo</mat-option>
            <mat-option value="AGOTADO">Agotado</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" style="flex:1">
          <mat-label>Buscar</mat-label>
          <input matInput [(ngModel)]="busqueda" (input)="filtrar()">
          <mat-icon matSuffix>search</mat-icon>
        </mat-form-field>
      </div>

      <table mat-table [dataSource]="filtrados" class="full-width">
        <ng-container matColumnDef="producto">
          <th mat-header-cell *matHeaderCellDef>Producto</th>
          <td mat-cell *matCellDef="let i"><strong>{{ i.producto_nombre }}</strong></td>
        </ng-container>
        <ng-container matColumnDef="cantidad">
          <th mat-header-cell *matHeaderCellDef>Cantidad</th>
          <td mat-cell *matCellDef="let i">
            <strong [style.color]="i.cantidad===0?'#c62828':i.cantidad<=i.stock_minimo?'#f57f17':'#2e7d32'">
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
            <span [class]="chipClass(i.estado_stock)" style="padding:4px 10px;border-radius:12px;font-size:.8rem">
              {{ i.estado_stock }}
            </span>
          </td>
        </ng-container>
        <ng-container matColumnDef="actualizado">
          <th mat-header-cell *matHeaderCellDef>Última actualización</th>
          <td mat-cell *matCellDef="let i" style="font-size:.82rem;color:#888">{{ i.actualizado_en | date:'dd/MM HH:mm' }}</td>
        </ng-container>
        <ng-container matColumnDef="acciones">
          <th mat-header-cell *matHeaderCellDef>Reponer</th>
          <td mat-cell *matCellDef="let i">
            <button mat-icon-button color="primary" (click)="abrirAjuste(i)" matTooltip="Reponer stock">
              <mat-icon>add_circle</mat-icon>
            </button>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="cols"></tr>
        <tr mat-row *matRowDef="let row; columns: cols;"
            [style.background]="row.estado_stock==='AGOTADO'?'#fff8f8':row.estado_stock==='BAJO'?'#fffde7':''"
            ></tr>
      </table>
    </div>

    @if (ajustando) {
      <div class="modal-overlay" (click)="cancelar()">
        <mat-card style="width:380px;padding:28px" (click)="$event.stopPropagation()">
          <h3 style="margin-bottom:4px;color:#4e342e">Reponer stock</h3>
          <p style="color:#888;margin-bottom:20px">{{ ajustando.producto_nombre }}</p>
          <p style="margin-bottom:12px">Stock actual: <strong style="font-size:1.2rem">{{ ajustando.cantidad }}</strong></p>
          <form [formGroup]="ajusteForm" (ngSubmit)="confirmar()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Cantidad a agregar</mat-label>
              <input matInput type="number" formControlName="cantidad">
            </mat-form-field>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Motivo / Proveedor</mat-label>
              <input matInput formControlName="motivo">
            </mat-form-field>
            <div style="background:#e8f5e9;padding:10px 14px;border-radius:4px;margin-bottom:16px;display:flex;justify-content:space-between">
              <span>Nuevo stock</span>
              <strong style="color:#2e7d32">{{ ajustando.cantidad + (ajusteForm.value.cantidad || 0) }}</strong>
            </div>
            <div style="display:flex;gap:8px">
              <button mat-raised-button color="primary" type="submit" [disabled]="ajusteForm.invalid" style="flex:1">
                Confirmar reposición
              </button>
              <button mat-button type="button" (click)="cancelar()">Cancelar</button>
            </div>
          </form>
        </mat-card>
      </div>
    }
  `,
  styles: [`.modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:1000}`]
})
export class StockInventarioComponent implements OnInit {
  items: Inventario[] = [];
  filtrados: Inventario[] = [];
  cols = ['producto', 'cantidad', 'minimo', 'estado', 'actualizado', 'acciones'];
  sucursalNombre = '';
  filtroEstado = '';
  busqueda = '';
  ajustando: Inventario | null = null;
  ajusteForm!: FormGroup;

  get okCount() { return this.items.filter(i => i.estado_stock === 'OK').length; }
  get bajoCount() { return this.items.filter(i => i.estado_stock === 'BAJO').length; }
  get agotadoCount() { return this.items.filter(i => i.estado_stock === 'AGOTADO').length; }

  constructor(private api: ApiService, private auth: AuthService, private fb: FormBuilder, private snack: MatSnackBar) {}

  ngOnInit() {
    const user = this.auth.currentUser();
    this.sucursalNombre = user?.sucursal_nombre ?? '';
    this.cargar();
  }

  cargar() {
    const sucursal = this.auth.currentUser()?.sucursal_id;
    const params: any = {};
    if (sucursal) params['sucursal'] = sucursal;
    this.api.get<any>('/inventario/', params).subscribe(r => { this.items = r.results ?? r; this.filtrar(); });
  }

  filtrar() {
    this.filtrados = this.items.filter(i => {
      const e = !this.filtroEstado || i.estado_stock === this.filtroEstado;
      const b = !this.busqueda || i.producto_nombre.toLowerCase().includes(this.busqueda.toLowerCase());
      return e && b;
    });
  }

  chipClass(e: string) { return e === 'OK' ? 'chip-ok' : e === 'BAJO' ? 'chip-bajo' : 'chip-agotado'; }

  abrirAjuste(inv: Inventario) {
    this.ajustando = inv;
    this.ajusteForm = this.fb.group({ cantidad: [1, [Validators.required, Validators.min(1)]], motivo: ['Reposición', Validators.required] });
  }

  cancelar() { this.ajustando = null; }

  confirmar() {
    if (!this.ajustando) return;
    this.api.post(`/inventario/${this.ajustando.id}/ajustar/`, { ...this.ajusteForm.value, tipo: 'ENTRADA' }).subscribe({
      next: () => { this.snack.open('✅ Stock actualizado', '', { duration: 3000 }); this.cargar(); this.cancelar(); },
      error: () => this.snack.open('Error al actualizar', '', { duration: 3000, panelClass: 'error' })
    });
  }
}
