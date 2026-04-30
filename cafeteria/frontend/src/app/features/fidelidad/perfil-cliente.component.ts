import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { ActivatedRoute, RouterModule } from '@angular/router';

@Component({
  selector: 'app-perfil-cliente',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule, RouterModule],
  template: `
    <div class="profile-container">
      <div class="header-banner">
        <button mat-icon-button routerLink="/" class="back-btn">
          <mat-icon>arrow_back</mat-icon>
        </button>
        <h1>Mi Tarjeta Digital</h1>
      </div>

      <div class="card-wrapper">
        @if (cargando) {
          <div style="text-align:center;padding:40px;color:#3e2723">Cargando tarjeta...</div>
        } @else if (error) {
          <div style="text-align:center;padding:40px;color:#f44336">
            <mat-icon style="font-size:48px;width:48px;height:48px">error_outline</mat-icon>
            <p>No pudimos encontrar esta tarjeta.</p>
            <button mat-stroked-button color="primary" routerLink="/">Ir al Inicio</button>
          </div>
        } @else {
          <div class="loyalty-card" [class.complete]="cliente?.sellos >= 7">
            <div class="card-header">
              <span class="brand">Ama Dablam</span>
              <span class="slogan">Coffee & Roasters</span>
            </div>
            
            <div class="stamps-grid">
              @for (s of [1,2,3,4,5,6,7]; track s) {
                <div class="stamp-slot" [class.active]="s <= (cliente?.sellos || 0)">
                  @if (s <= (cliente?.sellos || 0)) {
                    <span class="stamp-icon">{{ s === 7 ? '🎁' : '☕' }}</span>
                  } @else {
                    <span class="stamp-number">{{ s }}</span>
                  }
                </div>
              }
            </div>

            <div class="card-footer">
              <div class="user-info">
                <span class="name">{{ cliente?.nombre }}</span>
                <span class="status">{{ cliente?.sellos || 0 }} de 7 sellos acumulados</span>
              </div>
              <div class="qr-placeholder">
                <mat-icon>qr_code_2</mat-icon>
              </div>
            </div>
          </div>

          <div class="info-section">
            <h3>¿Cómo funciona?</h3>
            <div class="step">
              <div class="step-num">1</div>
              <p>Pide tu café favorito en cualquiera de nuestras sucursales.</p>
            </div>
            <div class="step">
              <div class="step-num">2</div>
              <p>Escanea el código QR que aparecerá en la pantalla al finalizar tu compra.</p>
            </div>
            <div class="step">
              <div class="step-num">3</div>
              <p>¡Completa 7 sellos y el 8vo café va por nuestra cuenta!</p>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .profile-container {
      min-height: 100vh;
      background: #faf7f2;
      font-family: 'Montserrat', sans-serif;
    }
    .header-banner {
      background: #2b1a13;
      background-image: radial-gradient(circle at top right, #3e2723, #2b1a13);
      color: white;
      padding: 60px 20px 100px;
      text-align: center;
      position: relative;
      h1 { font-family: 'Playfair Display', serif; margin: 0; font-size: 2.2rem; letter-spacing: 1px; }
      .back-btn { position: absolute; left: 15px; top: 15px; color: white; background: rgba(255,255,255,0.1); }
    }
    .card-wrapper {
      max-width: 420px;
      margin: -60px auto 0;
      padding: 0 20px 40px;
    }
    .loyalty-card {
      background: linear-gradient(135deg, #3e2723 0%, #1a0f0a 100%);
      border-radius: 28px;
      padding: 30px;
      color: white;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
      position: relative;
      overflow: hidden;
      border: 1px solid rgba(255,255,255,0.1);
    }
    .loyalty-card.complete {
      background: linear-gradient(135deg, #bf953f, #fcf6ba, #b38728, #fbf5b7, #aa771c);
      color: #3e2723;
      .stamp-slot { background: rgba(0,0,0,0.1); border-color: rgba(0,0,0,0.2); color: #3e2723; }
      .stamp-slot.active { background: #3e2723; color: white; }
      .brand, .slogan, .name, .status { color: #3e2723; }
    }
    .card-header {
      display: flex;
      flex-direction: column;
      margin-bottom: 35px;
      .brand { font-family: 'Playfair Display', serif; font-size: 1.6rem; font-weight: 900; line-height: 1; }
      .slogan { font-size: 0.65rem; text-transform: uppercase; letter-spacing: 3px; opacity: 0.8; margin-top: 5px; font-weight: 400; }
    }
    .stamps-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 15px;
      margin-bottom: 40px;
    }
    .stamp-slot {
      aspect-ratio: 1/1;
      background: rgba(255,255,255,0.05);
      border: 1.5px dashed rgba(255,255,255,0.2);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      color: rgba(255,255,255,0.3);
      transition: all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }
    .stamp-slot.active {
      background: linear-gradient(135deg, #d4af37, #f9d71c);
      border: none;
      transform: scale(1.15) rotate(5deg);
      box-shadow: 0 10px 20px rgba(0,0,0,0.3);
      color: white;
    }
    .stamp-icon { font-size: 1.6rem; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2)); }
    .card-footer {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .user-info {
      .name { display: block; font-weight: 700; font-size: 1.1rem; margin-bottom: 2px; }
      .status { font-size: 0.8rem; opacity: 0.7; font-weight: 400; }
    }
    .qr-placeholder {
      background: rgba(255,255,255,0.1);
      backdrop-filter: blur(5px);
      padding: 10px;
      border-radius: 12px;
      border: 1px solid rgba(255,255,255,0.1);
      mat-icon { font-size: 36px; width: 36px; height: 36px; opacity: 0.8; }
    }
    .info-section {
      margin-top: 50px;
      background: white;
      padding: 30px;
      border-radius: 24px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.03);
      h3 { color: #2b1a13; margin-bottom: 25px; font-weight: 700; font-size: 1.2rem; }
    }
    .step {
      display: flex;
      gap: 15px;
      margin-bottom: 20px;
      .step-num {
        width: 28px; height: 28px; background: #efebe9; color: #5d4037;
        border-radius: 50%; display: flex; align-items: center; justify-content: center;
        font-weight: 700; flex-shrink: 0;
      }
      p { color: #6d4c41; font-size: 0.95rem; line-height: 1.4; margin: 0; }
    }
  `]
})
export class PerfilClienteComponent implements OnInit {
  cliente: any = null;
  cargando = true;
  error = false;

  constructor(
    private api: ApiService, 
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.cargarTarjeta(id);
    } else {
      this.error = true;
      this.cargando = false;
    }
  }

  cargarTarjeta(id: string) {
    this.api.get<any>(`/clientes/publico/${id}/`).subscribe({
      next: (res) => {
        this.cliente = res;
        this.cargando = false;
      },
      error: () => {
        this.error = true;
        this.cargando = false;
      }
    });
  }
}

