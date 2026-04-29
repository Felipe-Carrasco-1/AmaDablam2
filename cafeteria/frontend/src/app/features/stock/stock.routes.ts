import { Routes } from '@angular/router';
import { StockShellComponent } from './stock-shell.component';

export const stockRoutes: Routes = [
  {
    path: '',
    component: StockShellComponent,
    children: [
      { path: '', redirectTo: 'inventario', pathMatch: 'full' },
      { path: 'inventario',  loadComponent: () => import('./inventario/stock-inventario.component').then(m => m.StockInventarioComponent) },
      { path: 'alertas',     loadComponent: () => import('./alertas/stock-alertas.component').then(m => m.StockAlertasComponent) },
      { path: 'movimientos', loadComponent: () => import('./movimientos/stock-movimientos.component').then(m => m.StockMovimientosComponent) },
    ]
  }
];
