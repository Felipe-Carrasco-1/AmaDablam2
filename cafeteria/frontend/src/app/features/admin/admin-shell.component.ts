import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ShellComponent, NavItem } from '../../shared/components/shell.component';

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [RouterOutlet, ShellComponent],
  template: `
    <app-shell [navItems]="nav" titulo="Panel Administrador">
      <router-outlet />
    </app-shell>
  `
})
export class AdminShellComponent {
  nav: NavItem[] = [
    { label: 'Dashboard',   icon: 'dashboard',   route: '/admin/dashboard' },
    // { label: 'Sucursales',  icon: 'store',        route: '/admin/sucursales' },
    { label: 'Catálogo Web', icon: 'inventory_2',  route: '/admin/productos' },
    // { label: 'Categorías',  icon: 'category',     route: '/admin/categorias' },
    // { label: 'Inventario',  icon: 'warehouse',    route: '/admin/inventario' },
    // { label: 'Usuarios',    icon: 'group',        route: '/admin/usuarios' },
    // { label: 'Cajas',       icon: 'point_of_sale',route: '/admin/cajas' },
    // { label: 'Reportes',    icon: 'bar_chart',    route: '/admin/reportes' },
    { label: 'Fidelidad',   icon: 'loyalty',      route: '/admin/fidelidad' },
  ];
}
