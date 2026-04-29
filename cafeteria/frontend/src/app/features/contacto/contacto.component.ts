import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { Sucursal } from '../../shared/models/models';
import { AuthService } from '../../core/services/auth.service';
import * as L from 'leaflet';

@Component({
  selector: 'app-contacto',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './contacto.component.html',
  styleUrl: './contacto.component.scss'
})
export class ContactoComponent implements OnInit, AfterViewInit, OnDestroy {
  isMenuOpen = false;

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  sucursales: Sucursal[] = [];
  
  // Datos del formulario
  formData = {
    nombre: '',
    email: '',
    mensaje: ''
  };
  
  enviando = false;
  mensajeExito = false;
  
  // Referencia al mapa
  private map: L.Map | null = null;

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

  ngAfterViewInit(): void {
    this.initMap();
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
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
      this.agregarPinesAlMapa();
    });
  }

  enviarMensaje(): void {
    if (!this.formData.nombre || !this.formData.email || !this.formData.mensaje) return;
    
    this.enviando = true;
    
    // Simulamos un envío de mensaje (ya que no hay endpoint de contacto en el backend actual)
    setTimeout(() => {
      this.enviando = false;
      this.mensajeExito = true;
      this.formData = { nombre: '', email: '', mensaje: '' };
      
      setTimeout(() => {
        this.mensajeExito = false;
      }, 5000);
    }, 1500);
  }

  private initMap(): void {
    // Coordenadas centrales simuladas (Linares, Chile como ejemplo por la imagen "Linares Catedral")
    const centroLat = -35.8454;
    const centroLng = -71.5979;

    this.map = L.map('sucursales-map', {
      center: [centroLat, centroLng],
      zoom: 14,
      scrollWheelZoom: false
    });

    // Usamos un tema oscuro de CartoDB (Dark Matter) para que coincida con el diseño premium
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 20
    }).addTo(this.map);

    // Ajustar tamaño del mapa si la ventana cambia
    setTimeout(() => {
      if (this.map) this.map.invalidateSize();
    }, 100);
  }

  private agregarPinesAlMapa(): void {
    if (!this.map) return;

    // Icono personalizado dorado
    const customIcon = L.divIcon({
      className: 'custom-pin',
      html: `<div style="background-color: #C29B57; width: 24px; height: 24px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 2px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.5);"></div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 24],
      popupAnchor: [0, -24]
    });

    // Filtrar solo sucursales con coordenadas reales
    const sucursalesConCoordenadas = this.sucursales.filter(
      s => s.latitud !== null && s.longitud !== null
    );

    if (sucursalesConCoordenadas.length === 0) {
      // Mostrar mensaje de ayuda en el mapa si no hay coordenadas
      const center: L.LatLngTuple = [-35.8454, -71.5979];
      this.map.setView(center, 13);
      L.popup()
        .setLatLng(center)
        .setContent(`<div style="font-family:Inter,sans-serif;padding:4px 8px;">
          <strong style="color:#C29B57;">Sin coordenadas configuradas</strong><br>
          <span style="font-size:0.8rem;">Ve a Admin → Sucursales y agrega la Latitud/Longitud de cada local.</span>
        </div>`)
        .openOn(this.map);
      return;
    }

    const bounds: L.LatLng[] = [];

    sucursalesConCoordenadas.forEach(sucursal => {
      const lat = Number(sucursal.latitud);
      const lng = Number(sucursal.longitud);

      const popupContent = `
        <div style="font-family: 'Inter', sans-serif; color: #0A0704; padding: 4px;">
          <h4 style="margin: 0 0 5px; font-size: 1rem; color: #C29B57;">${sucursal.nombre}</h4>
          <p style="margin: 0; font-size: 0.85rem; color: #555;">${sucursal.direccion}</p>
          ${ sucursal.telefono ? `<p style="margin: 5px 0 0; font-size: 0.85rem;">&#128222; ${sucursal.telefono}</p>` : '' }
        </div>
      `;

      L.marker([lat, lng], { icon: customIcon })
        .addTo(this.map!)
        .bindPopup(popupContent);

      bounds.push(L.latLng(lat, lng));
    });

    // Ajustar vista para mostrar todos los pines
    if (bounds.length === 1) {
      this.map.setView(bounds[0], 16);
    } else if (bounds.length > 1) {
      this.map.fitBounds(L.latLngBounds(bounds), { padding: [50, 50] });
    }
  }
}
