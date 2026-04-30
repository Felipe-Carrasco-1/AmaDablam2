import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/landing/landing.component').then(m => m.LandingComponent)
  },
  {
    path: 'nuestro-grano',
    loadComponent: () => import('./features/nuestro-grano/nuestro-grano.component').then(m => m.NuestroGranoComponent)
  },
  {
    path: 'tienda',
    loadComponent: () => import('./features/tienda/tienda.component').then(m => m.TiendaComponent)
  },
  {
    path: 'contacto',
    loadComponent: () => import('./features/contacto/contacto.component').then(m => m.ContactoComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./features/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'unauthorized',
    loadComponent: () => import('./features/unauthorized/unauthorized.component').then(m => m.UnauthorizedComponent)
  },
  {
    path: 'recuperar-password',
    loadComponent: () => import('./features/recuperar-password/recuperar-password.component').then(m => m.RecuperarPasswordComponent)
  },
  {
    path: 'admin',
    canActivate: [roleGuard(['ADMIN'])],
    loadChildren: () => import('./features/admin/admin.routes').then(m => m.adminRoutes)
  },
  {
    path: 'cajero',
    canActivate: [roleGuard(['CAJERO', 'ADMIN'])],
    loadChildren: () => import('./features/cajero/cajero.routes').then(m => m.cajeroRoutes)
  },
  {
    path: 'stock',
    canActivate: [roleGuard(['STOCK', 'ADMIN'])],
    loadChildren: () => import('./features/stock/stock.routes').then(m => m.stockRoutes)
  },
  {
    path: 'reclamar-sello',
    loadComponent: () => import('./features/fidelidad/reclamar-sello.component').then(m => m.ReclamarSelloComponent)
  },
  {
    path: 'tarjeta/:id',
    loadComponent: () => import('./features/fidelidad/perfil-cliente.component').then(m => m.PerfilClienteComponent)
  },
  { path: '**', redirectTo: '' }
];
