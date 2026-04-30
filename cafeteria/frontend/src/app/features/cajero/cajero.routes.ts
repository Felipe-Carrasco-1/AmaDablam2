import { Routes } from '@angular/router';
import { CajeroShellComponent } from './cajero-shell.component';

export const cajeroRoutes: Routes = [
  {
    path: '',
    component: CajeroShellComponent,
    children: [
      { path: '', redirectTo: 'venta', pathMatch: 'full' },
      { path: 'venta',   loadComponent: () => import('./venta/nueva-venta.component').then(m => m.NuevaVentaComponent) },
      { path: 'caja',    loadComponent: () => import('./caja/caja-cajero.component').then(m => m.CajaCajeroComponent) },
      { path: 'fidelidad', loadComponent: () => import('../admin/fidelidad/fidelidad.component').then(m => m.FidelidadComponent) },
    ]
  }
];
