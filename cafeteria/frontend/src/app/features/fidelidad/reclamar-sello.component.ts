import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { ZXingScannerModule } from '@zxing/ngx-scanner';
import { BarcodeFormat } from '@zxing/library';

@Component({
  selector: 'app-reclamar-sello',
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, ZXingScannerModule, MatFormFieldModule, MatInputModule, FormsModule],
  template: `
    <div class="claim-container">
      <div class="claim-card">
        <div class="logo-header">
          <span class="coffee-icon">☕</span>
          <h1>Ama Dablam</h1>
          <p>Programa de Fidelidad</p>
        </div>

        <div class="status-content">
          @if (cargando) {
            <div class="spinner-container">
              <mat-progress-spinner mode="indeterminate" diameter="50"></mat-progress-spinner>
              <p style="margin-top:15px;color:#8d6e63;">Procesando tu sello...</p>
            </div>
          } @else if (error) {
            <div class="status-view error">
              <mat-icon class="status-icon">error_outline</mat-icon>
              <h2>¡Ups! Algo salió mal</h2>
              <p>{{ mensaje }}</p>
              
              @if (mensaje.includes('no existe')) {
                <div style="background:#fff3e0;padding:15px;border-radius:12px;margin-bottom:20px;font-size:0.85rem;color:#e65100;">
                  ⚠️ Parece que el código escaneado no es una tarjeta válida o ya no existe en el sistema.
                </div>
                <button mat-flat-button color="warn" (click)="resetCard()" style="margin-bottom:10px;width:100%">
                  Limpiar tarjeta guardada y reintentar
                </button>
              }

              <button mat-button routerLink="/">Volver al inicio</button>
            </div>
          } @else if (exito) {
            <div class="status-view success" style="animation: scaleIn 0.4s ease-out">
              <div class="success-header">
                <mat-icon class="status-icon" style="color: #C29B57; font-size: 64px; width: 64px; height: 64px;">verified</mat-icon>
                <h2 style="font-family: 'Playfair Display', serif; font-size: 2.2rem; color: #2b1a13; margin: 10px 0;">¡Excelente!</h2>
              </div>
              <p style="font-size: 1.1rem; color: #5d4037; margin-bottom: 30px;">
                ¡Listo <strong>{{ clienteNombre }}</strong>! Ya tienes <strong>{{ sellosActuales }}</strong> de 7 sellos.
              </p>
              
              <div class="card-preview" style="background: white; border-radius: 20px; padding: 25px; box-shadow: 0 10px 25px rgba(0,0,0,0.05); margin-bottom: 30px; border: 1px solid #efebe9;">
                <div style="display: flex; justify-content: center; gap: 10px;">
                  @for (s of [1,2,3,4,5,6,7]; track s) {
                    <div style="width:34px; height:34px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:1.1rem;"
                         [style.background]="s <= sellosActuales ? 'linear-gradient(135deg, #d4af37, #f9d71c)' : '#f3ece7'"
                         [style.color]="s <= sellosActuales ? 'white' : '#ccc'">
                      {{ s === 7 ? '🎁' : '☕' }}
                    </div>
                  }
                </div>
              </div>

              <button mat-flat-button style="background: #2b1a13; color: white; width: 100%; height: 55px; border-radius: 15px; font-weight: 600;" 
                      (click)="verMiTarjeta()">
                Ver mi Tarjeta Digital
              </button>
            </div>
          }
 @else if (esperandoTarjeta) {
            <div class="status-view scan-prompt">
              <mat-icon class="status-icon">qr_code_scanner</mat-icon>
              <h2>Escanea tu tarjeta</h2>
              <p>Para recibir tu sello, escanea el código QR de tu tarjeta física o digital.</p>
              
              <div class="scanner-wrapper">
                <zxing-scanner [formats]="allowedFormats" (scanSuccess)="onCardScanned($event)"></zxing-scanner>
              </div>
              
              <button mat-button (click)="esperandoTarjeta = false" style="margin-top:15px;">Cancelar</button>
            </div>
          } @else if (creandoTarjeta) {
            <div class="status-view form-view">
              <h2>Crea tu Tarjeta Digital</h2>
              <p>Solo necesitamos tu nombre para empezar a acumular sellos.</p>
              
              <mat-form-field appearance="outline" style="width:100%">
                <mat-label>Tu nombre</mat-label>
                <input matInput [(ngModel)]="nuevoNombre" placeholder="Ej: Juan Pérez">
              </mat-form-field>

              <button mat-flat-button color="primary" 
                      [disabled]="!nuevoNombre || cargando"
                      (click)="crearTarjetaDigital()" 
                      style="width:100%;margin-top:10px;height:50px;border-radius:12px;">
                @if (cargando) { <mat-spinner diameter="24"></mat-spinner> }
                @else { ¡Crear mi tarjeta y sumar sello! }
              </button>

              <button mat-button (click)="creandoTarjeta = false" style="margin-top:15px;">Cancelar</button>
            </div>
          } @else {
            <div class="status-view start-view">
              <mat-icon class="status-icon" style="color:#C29B57">redeem</mat-icon>
              <h2>¡Tienes un sello pendiente!</h2>
              <p>Escanea tu tarjeta para guardarlo.</p>
              <div class="action-buttons">
                <button mat-flat-button color="primary" (click)="esperandoTarjeta = true" style="margin-bottom:12px;width:100%;height:50px;border-radius:12px;">
                  <mat-icon>qr_code_scanner</mat-icon> Escanear mi Tarjeta
                </button>
                
                <div style="margin: 15px 0; display: flex; align-items: center; gap: 10px;">
                  <div style="flex:1; height:1px; background:#e0e0e0;"></div>
                  <span style="font-size:0.75rem; color:#9e9e9e; text-transform:uppercase;">o también</span>
                  <div style="flex:1; height:1px; background:#e0e0e0;"></div>
                </div>

                <button mat-flat-button style="background:#4e342e;color:white;width:100%;height:50px;border-radius:12px;" (click)="creandoTarjeta = true; error = false;">
                  <mat-icon>add_circle_outline</mat-icon> Crear Tarjeta Digital Nueva
                </button>
              </div>
              <p style="margin-top:20px;font-size:0.6rem;color:#ccc;">v2.0 Standalone</p>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .claim-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #1A1208 0%, #3e2723 100%);
      padding: 20px;
    }
    .scanner-wrapper {
      width: 260px;
      height: 260px;
      margin: 0 auto;
      border-radius: 20px;
      overflow: hidden;
      border: 4px solid #4e342e;
    }
    .claim-card {
      background: white;
      border-radius: 24px;
      width: 100%;
      max-width: 400px;
      padding: 40px 30px;
      text-align: center;
      box-shadow: 0 20px 40px rgba(0,0,0,0.4);
    }
    .logo-header {
      margin-bottom: 30px;
      .coffee-icon { font-size: 3rem; display: block; margin-bottom: 10px; }
      h1 { font-family: 'Playfair Display', serif; font-size: 1.8rem; margin: 0; color: #3e2723; }
      p { color: #8d6e63; font-size: 0.9rem; margin-top: 4px; letter-spacing: 1px; text-transform: uppercase; }
    }
    .status-view {
      animation: fadeIn 0.5s ease;
      .status-icon { font-size: 64px; width: 64px; height: 64px; margin-bottom: 20px; }
      h2 { color: #3e2723; font-size: 1.5rem; margin-bottom: 12px; }
      p { color: #6d4c41; line-height: 1.5; margin-bottom: 24px; }
    }
    .status-view.success {
      .status-icon { color: #4caf50; }
    }
    .status-view.error {
      .status-icon { color: #f44336; }
    }
    .sellos-visual {
      display: flex;
      justify-content: center;
      gap: 10px;
      margin: 20px 0;
    }
    .sello-dot {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: #efebe9;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.2rem;
      transition: all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      border: 2px solid transparent;
    }
    .sello-dot.active {
      background: #ffecb3;
      border-color: #ffc107;
      transform: scale(1.2);
    }
    .sellos-count { font-weight: 700; color: #5d4037; }
    .reward-banner {
      background: #fff8e1;
      border: 1px solid #ffe0b2;
      color: #ff8f00;
      padding: 12px;
      border-radius: 12px;
      font-weight: 600;
      font-size: 0.9rem;
      margin-top: 15px;
    }
    .spinner-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 30px;
    }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes stamp { 0% { transform: scale(3); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
    .stamp-animation { animation: stamp 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
  `]
})
export class ReclamarSelloComponent implements OnInit {
  allowedFormats = [ BarcodeFormat.QR_CODE ];
  token: string | null = null;
  cargando = false;
  exito = false;
  error = false;
  mensaje = '';
  sellosActuales = 0;
  clienteNombre = '';
  esperandoTarjeta = false;
  creandoTarjeta = false;
  nuevoNombre = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    private auth: AuthService
  ) {}

  ngOnInit() {
    this.token = this.route.snapshot.queryParamMap.get('token');
    if (!this.token) {
      this.error = true;
      this.mensaje = 'El enlace de reclamo no es válido.';
      return;
    }

    // Intentar reclamo automático si ya tenemos una tarjeta guardada
    const savedId = localStorage.getItem('fidelidad_cliente_id');
    if (savedId) {
      this.procesarReclamo(savedId);
    }
  }

  onCardScanned(result: string) {
    let clienteId = result.trim();
    
    // Si el usuario escanea el mismo QR del mostrador por error
    if (clienteId.includes('token=')) {
      this.error = true;
      this.mensaje = '¡Cuidado! Estás escaneando el código del mostrador. Debes escanear el QR de TU tarjeta (física o digital).';
      this.esperandoTarjeta = false;
      return;
    }

    if (clienteId.includes('/tarjeta/')) {
      const parts = clienteId.split('/tarjeta/');
      clienteId = parts[1].split('/')[0].split('?')[0];
    }
    
    this.esperandoTarjeta = false;
    this.procesarReclamo(clienteId);
  }

  procesarReclamo(clienteId: string) {
    const isAuto = localStorage.getItem('fidelidad_cliente_id') === clienteId;
    this.cargando = true;
    this.api.post<any>('/clientes/reclamar-sello/', { token: this.token, cliente_id: clienteId }).subscribe({
      next: (res) => {
        this.cargando = false;
        this.exito = true;
        this.sellosActuales = res.sellos_actuales;
        this.clienteNombre = res.cliente_nombre;
        localStorage.setItem('fidelidad_cliente_id', clienteId);
        this.celebrar();
      },
      error: (err) => {
        this.cargando = false;
        const msg = err?.error?.detail || err?.error?.message || (typeof err?.error === 'string' ? err.error : 'No pudimos procesar tu sello');
        
        if (isAuto && msg.includes('no existe')) {
          // Si falló el auto-reclamo porque la tarjeta ya no existe, limpiamos y dejamos que el usuario cree una nueva
          localStorage.removeItem('fidelidad_cliente_id');
          this.error = false;
          return;
        }

        this.error = true;
        this.mensaje = msg;
      }
    });
  }

  verMiTarjeta() {
    const id = localStorage.getItem('fidelidad_cliente_id');
    if (id) this.router.navigate(['/tarjeta', id]);
    else this.router.navigate(['/']);
  }
  resetCard() {
    localStorage.removeItem('fidelidad_cliente_id');
    this.error = false;
    this.mensaje = '';
    this.esperandoTarjeta = false;
    this.creandoTarjeta = false;
    // Reintentar flujo inicial
    this.ngOnInit();
  }

  celebrar() {
    // Sonido de éxito
    const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2013/2013-preview.mp3');
    audio.play().catch(() => {}); // Ignorar si el navegador bloquea audio sin interacción

    // Confeti
    if ((window as any).confetti) {
      (window as any).confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#C29B57', '#4e342e', '#ffffff']
      });
    }
  }

  crearTarjetaDigital() {
    this.cargando = true;
    this.api.post<any>('/clientes/crear-anonimo/', { nombre: this.nuevoNombre }).subscribe({
      next: (res) => {
        const newId = res.id;
        localStorage.setItem('fidelidad_cliente_id', newId);
        this.creandoTarjeta = false;
        this.procesarReclamo(newId);
      },
      error: (err) => {
        this.cargando = false;
        this.error = true;
        this.mensaje = err?.error?.detail || 'No pudimos crear tu tarjeta digital.';
      }
    });
  }
}
