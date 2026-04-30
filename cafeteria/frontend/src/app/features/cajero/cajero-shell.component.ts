import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ShellComponent, NavItem } from '../../shared/components/shell.component';

@Component({
  selector: 'app-cajero-shell',
  standalone: true,
  imports: [RouterOutlet, ShellComponent],
  template: `
    <app-shell [navItems]="nav" titulo="Punto de Venta">
      <router-outlet />
    </app-shell>
  `
})
export class CajeroShellComponent {
  nav: NavItem[] = [
    { label: 'Fidelidad',   icon: 'loyalty',      route: '/cajero/fidelidad' },
    // { label: 'Nueva venta',  icon: 'add_shopping_cart', route: '/cajero/venta' },
    // { label: 'Caja',         icon: 'point_of_sale',     route: '/cajero/caja' },
    // { label: 'Historial',    icon: 'receipt_long',      route: '/cajero/historial' },
  ];
}
