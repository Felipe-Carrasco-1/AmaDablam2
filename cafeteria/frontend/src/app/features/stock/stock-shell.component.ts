import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ShellComponent, NavItem } from '../../shared/components/shell.component';

@Component({
  selector: 'app-stock-shell',
  standalone: true,
  imports: [RouterOutlet, ShellComponent],
  template: `
    <app-shell [navItems]="nav" titulo="Control de Stock">
      <router-outlet />
    </app-shell>
  `
})
export class StockShellComponent {
  nav: NavItem[] = [
    { label: 'Inventario',   icon: 'warehouse',         route: '/stock/inventario' },
    { label: 'Alertas',      icon: 'notification_important', route: '/stock/alertas' },
    { label: 'Movimientos',  icon: 'swap_vert',         route: '/stock/movimientos' },
  ];
}
