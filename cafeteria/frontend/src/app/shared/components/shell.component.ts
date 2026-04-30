import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatSidenavModule, MatSidenav } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatBadgeModule } from '@angular/material/badge';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { Observable } from 'rxjs';
import { map, shareReplay } from 'rxjs/operators';
import { AuthService } from '../../core/services/auth.service';

export interface NavItem {
  label: string;
  icon: string;
  route: string;
  badge?: number;
}

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterModule, MatSidenavModule, MatToolbarModule,
            MatListModule, MatIconModule, MatButtonModule, MatBadgeModule],
  template: `
    <mat-sidenav-container class="shell-container">
      <mat-sidenav #sidenav [mode]="(isMobile$ | async) ? 'over' : 'side'" [opened]="!(isMobile$ | async)" class="sidenav">
        <div class="sidenav-header">
          <span class="logo">☕</span>
          <div>
            <div class="app-name">Cafetería</div>
            <div class="user-name">{{ user?.first_name }} {{ user?.last_name }}</div>
            <div class="user-rol">{{ rolLabel }}</div>
            @if (sucursalNombre) {
              <div class="sucursal-chip">
                <span style="font-size:11px">📍</span> {{ sucursalNombre }}
              </div>
            } @else if (user?.rol_nombre === 'ADMIN') {
              <div class="superadmin-chip">⭐ Superadmin</div>
            }
          </div>
        </div>

        <mat-nav-list>
          @for (item of navItems; track item.route) {
            <a mat-list-item [routerLink]="item.route" routerLinkActive="active-link" (click)="closeOnMobile()">
              <mat-icon matListItemIcon>{{ item.icon }}</mat-icon>
              <span matListItemTitle>{{ item.label }}</span>
              @if (item.badge) {
                <span class="badge">{{ item.badge }}</span>
              }
            </a>
          }
        </mat-nav-list>

        <div class="sidenav-footer">
          <button mat-button (click)="goHome()" class="logout-btn" style="margin-bottom: 8px;">
            <mat-icon>home</mat-icon> Volver al inicio
          </button>
          <button mat-button (click)="logout()" class="logout-btn">
            <mat-icon>logout</mat-icon> Cerrar sesión
          </button>
        </div>
      </mat-sidenav>

      <mat-sidenav-content class="main-content">
        <mat-toolbar color="primary" class="toolbar">
          @if (isMobile$ | async) {
            <button mat-icon-button (click)="sidenav.toggle()" style="margin-right: 8px;">
              <mat-icon>menu</mat-icon>
            </button>
          }
          <span>{{ titulo }}</span>
          <span class="spacer"></span>
          @if (sucursalNombre) {
            <span class="sucursal-badge">
              <mat-icon style="font-size:16px;vertical-align:middle">store</mat-icon>
              {{ sucursalNombre }}
            </span>
          }
        </mat-toolbar>
        <div class="content-area">
          <ng-content />
        </div>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .shell-container { height: 100vh; }
    .sidenav { width: 240px; background: #3e2723; color: white; display: flex; flex-direction: column; }
    .sidenav-header { padding: 20px 16px; display: flex; gap: 12px; align-items: center; border-bottom: 1px solid rgba(255,255,255,.1); }
    .logo { font-size: 2rem; }
    .app-name { font-size: 1.1rem; font-weight: 700; }
    .user-name { font-size: .85rem; opacity: .85; }
    .user-rol { font-size: .75rem; opacity: .6; text-transform: uppercase; letter-spacing: 1px; }
    .sucursal-chip { margin-top:6px; display:inline-flex; align-items:center; gap:4px; background:rgba(255,255,255,.15); border:1px solid rgba(255,255,255,.25); border-radius:12px; padding:2px 8px; font-size:.72rem; color:rgba(255,255,255,.9); }
    .superadmin-chip { margin-top:6px; display:inline-flex; align-items:center; gap:4px; background:rgba(255,193,7,.2); border:1px solid rgba(255,193,7,.35); border-radius:12px; padding:2px 8px; font-size:.72rem; color:#ffd54f; }
    mat-nav-list { flex: 1; padding-top: 8px; }
    a[mat-list-item] { color: rgba(255,255,255,.8) !important; margin: 2px 8px; border-radius: 8px; }
    a[mat-list-item]:hover { background: rgba(255,255,255,.1) !important; }
    .active-link { background: rgba(255,255,255,.18) !important; color: white !important; }
    .sidenav-footer { padding: 12px; border-top: 1px solid rgba(255,255,255,.1); }
    .logout-btn { color: rgba(255,255,255,.7) !important; width: 100%; }
    .toolbar { position: sticky; top: 0; z-index: 100; }
    .content-area { padding: 24px; }
    .spacer { flex: 1; }
    .sucursal-badge { font-size: .85rem; background: rgba(255,255,255,.15); padding: 4px 10px; border-radius: 12px; }
    .badge { background: #ff9800; color: white; border-radius: 10px; padding: 2px 7px; font-size: .75rem; margin-left: auto; }

    @media print {
      .sidenav, .toolbar { display: none !important; }
      .main-content { margin: 0 !important; padding: 0 !important; background: white !important; }
      .content-area { padding: 0 !important; }
      mat-sidenav-container { height: auto !important; }
    }
  `]
})
export class ShellComponent implements OnInit {
  @ViewChild('sidenav') sidenav!: MatSidenav;
  @Input() navItems: NavItem[] = [];
  @Input() titulo = '';

  user = this.auth.currentUser();
  sucursalNombre = this.auth.currentUser()?.sucursal_nombre;

  isMobile$: Observable<boolean> = this.breakpointObserver.observe('(max-width: 800px)')
    .pipe(
      map(result => result.matches),
      shareReplay()
    );

  get rolLabel(): string {
    const r = this.user?.rol_nombre;
    if (r === 'ADMIN') return 'Administrador';
    if (r === 'CAJERO') return 'Cajero';
    return 'Control de Stock';
  }

  constructor(private auth: AuthService, private router: Router, private breakpointObserver: BreakpointObserver) {}
  ngOnInit() { this.user = this.auth.currentUser(); this.sucursalNombre = this.user?.sucursal_nombre; }
  
  closeOnMobile() {
    if (this.breakpointObserver.isMatched('(max-width: 800px)')) {
      this.sidenav.close();
    }
  }

  logout() { this.auth.logout(); }
  goHome() { this.router.navigate(['/']); }
}
