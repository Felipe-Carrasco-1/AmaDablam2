import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { Sucursal, Inventario } from '../../shared/models/models';

interface ItemCarrito {
  inventario: Inventario;
  cantidad: number;
  subtotal: number;
}

@Component({
  selector: 'app-tienda',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './tienda.component.html',
  styleUrl: './tienda.component.scss'
})
export class TiendaComponent implements OnInit {
  isMenuOpen = false;

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  sucursales: Sucursal[] = [];
  sucursalSeleccionada: number | null = null;
  
  productos: Inventario[] = [];
  productosFiltrados: Inventario[] = [];
  busqueda: string = '';
  
  carrito: ItemCarrito[] = [];
  carritoAbierto: boolean = false;

  get totalCarrito(): number {
    return this.carrito.reduce((acc, item) => acc + item.subtotal, 0);
  }

  get cantidadItems(): number {
    return this.carrito.reduce((acc, item) => acc + item.cantidad, 0);
  }

  get isLoggedIn(): boolean {
    return this.auth.isLoggedIn();
  }

  get usuarioNombre(): string | null {
    const user = this.auth.currentUser();
    return user ? `${user.first_name} ${user.last_name}`.trim() || user.username : null;
  }

  constructor(private router: Router, private api: ApiService, private auth: AuthService) {}

  ngOnInit(): void {
    window.scrollTo(0, 0);
    this.cargarSucursales();
  }

  goToLogin(): void {
    if (this.auth.isLoggedIn()) {
      const rol = this.auth.getRol();
      if (rol === 'ADMIN') this.router.navigate(['/admin']);
      else if (rol === 'CAJERO') this.router.navigate(['/cajero']);
      else this.router.navigate(['/stock']);
    } else {
      this.router.navigate(['/login']);
    }
  }

  goToHome(): void {
    this.router.navigate(['/']);
  }

  cargarSucursales(): void {
    this.api.get<any>('/sucursales/').subscribe(r => {
      this.sucursales = r.results ?? r;
      // Preseleccionar si solo hay una
      if (this.sucursales.length === 1) {
        this.sucursalSeleccionada = this.sucursales[0].id;
        this.cargarInventario();
      }
    });
  }

  onSucursalChange(): void {
    this.carrito = []; // Vaciar carrito al cambiar de sucursal
    this.cargarInventario();
  }

  cargarInventario(): void {
    if (!this.sucursalSeleccionada) {
      this.productos = [];
      this.productosFiltrados = [];
      return;
    }

    this.api.get<any>('/inventario/', { 
      sucursal: this.sucursalSeleccionada, 
      producto__activo: true 
    }).subscribe(r => {
      this.productos = r.results ?? r;
      this.filtrarProductos();
    });
  }

  filtrarProductos(): void {
    const b = this.busqueda.toLowerCase();
    this.productosFiltrados = this.productos.filter(p => 
      p.producto_nombre.toLowerCase().includes(b)
    );
  }

  agregarAlCarrito(inv: Inventario): void {
    const precio = Number(inv.producto_precio) || 0;
    const itemExistente = this.carrito.find(i => i.inventario.id === inv.id);
    if (itemExistente) {
      // Verificar que no exceda el stock disponible
      if (itemExistente.cantidad < inv.cantidad) {
        itemExistente.cantidad++;
        itemExistente.subtotal = itemExistente.cantidad * precio;
      }
    } else {
      this.carrito.push({
        inventario: inv,
        cantidad: 1,
        subtotal: precio
      });
    }
    this.carritoAbierto = true; // Abrir el carrito automáticamente al agregar algo
  }

  incrementarItem(index: number): void {
    const item = this.carrito[index];
    const precio = Number(item.inventario.producto_precio) || 0;
    if (item.cantidad < item.inventario.cantidad) {
      item.cantidad++;
      item.subtotal = item.cantidad * precio;
    }
  }

  decrementarItem(index: number): void {
    const item = this.carrito[index];
    const precio = Number(item.inventario.producto_precio) || 0;
    if (item.cantidad > 1) {
      item.cantidad--;
      item.subtotal = item.cantidad * precio;
    } else {
      this.eliminarItem(index);
    }
  }

  eliminarItem(index: number): void {
    this.carrito.splice(index, 1);
    if (this.carrito.length === 0) {
      this.carritoAbierto = false;
    }
  }

  toggleCarrito(): void {
    this.carritoAbierto = !this.carritoAbierto;
  }
}
