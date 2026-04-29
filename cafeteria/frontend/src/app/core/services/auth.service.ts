import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { LoginResponse, Usuario } from '../../shared/models/models';

const API = '/api';

@Injectable({ providedIn: 'root' })
export class AuthService {
  currentUser = signal<Usuario | null>(this.loadUser());
  private accessToken = signal<string | null>(localStorage.getItem('access'));

  constructor(private http: HttpClient, private router: Router) {}

  login(username: string, password: string) {
    return this.http.post<LoginResponse>(`${API}/auth/login/`, { username, password }).pipe(
      tap(res => {
        localStorage.setItem('access', res.access);
        localStorage.setItem('refresh', res.refresh);
        localStorage.setItem('user', JSON.stringify(res.user));
        this.accessToken.set(res.access);
        this.currentUser.set(res.user);
      })
    );
  }

  logout() {
    const refresh = localStorage.getItem('refresh');
    this.http.post(`${API}/auth/logout/`, { refresh }).subscribe();
    localStorage.clear();
    this.currentUser.set(null);
    this.accessToken.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem('access');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getRol(): string | null {
    return this.currentUser()?.rol_nombre ?? null;
  }

  isAdmin(): boolean { return this.getRol() === 'ADMIN'; }
  isCajero(): boolean { return this.getRol() === 'CAJERO'; }
  isStock(): boolean { return this.getRol() === 'STOCK'; }

  /** Superadmin: admin SIN sucursal asignada (ve todo globalmente) */
  isSuperAdmin(): boolean {
    return this.isAdmin() && !this.currentUser()?.sucursal_id;
  }

  /** Admin de sucursal: admin CON sucursal asignada */
  isBranchAdmin(): boolean {
    return this.isAdmin() && !!this.currentUser()?.sucursal_id;
  }

  /** Devuelve el ID de la sucursal del usuario, o null si es superadmin */
  getSucursalId(): number | null {
    return this.currentUser()?.sucursal_id ?? null;
  }

  /** Devuelve el nombre de la sucursal del usuario, o null si es superadmin */
  getSucursalNombre(): string | null {
    return this.currentUser()?.sucursal_nombre ?? null;
  }

  private loadUser(): Usuario | null {
    const u = localStorage.getItem('user');
    return u ? JSON.parse(u) : null;
  }
}
