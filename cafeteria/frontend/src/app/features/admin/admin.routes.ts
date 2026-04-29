import { Routes } from '@angular/router';
import { AdminShellComponent } from './admin-shell.component';

export const adminRoutes: Routes = [
  {
    path: '',
    component: AdminShellComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard',   loadComponent: () => import('./dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent) },
      { path: 'sucursales',  loadComponent: () => import('./sucursales/sucursales.component').then(m => m.SucursalesComponent) },
      { path: 'productos',   loadComponent: () => import('./productos/productos.component').then(m => m.ProductosComponent) },
      { path: 'categorias',  loadComponent: () => import('./categorias/categorias.component').then(m => m.CategoriasComponent) },
      { path: 'inventario',  loadComponent: () => import('./inventario/inventario.component').then(m => m.InventarioComponent) },
      { path: 'usuarios',    loadComponent: () => import('./usuarios/usuarios.component').then(m => m.UsuariosComponent) },
      { path: 'reportes',    loadComponent: () => import('./reportes/reportes.component').then(m => m.ReportesComponent) },
      { path: 'cajas',       loadComponent: () => import('./cajas/cajas.component').then(m => m.CajasComponent) },
      { path: 'fidelidad',   loadComponent: () => import('./fidelidad/fidelidad.component').then(m => m.FidelidadComponent) },
    ]
  }
];
