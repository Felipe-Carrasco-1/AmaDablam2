import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ZXingScannerModule } from '@zxing/ngx-scanner';
import { BarcodeFormat } from '@zxing/library';
import { QRCodeModule } from 'angularx-qrcode';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../../../core/services/api.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-fidelidad',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatTabsModule,
            MatFormFieldModule, MatInputModule, ReactiveFormsModule, FormsModule,
            ZXingScannerModule, QRCodeModule, MatTableModule, MatProgressSpinnerModule],
  template: `
    <!-- HEADER -->
    <div class="no-print" style="background:linear-gradient(135deg,#3e2723 0%,#6d4c41 100%);border-radius:20px;padding:32px 40px;margin-bottom:32px;display:flex;align-items:center;gap:20px;">
      <div style="background:rgba(255,255,255,0.15);border-radius:50%;width:64px;height:64px;display:flex;align-items:center;justify-content:center;">
        <mat-icon style="color:white;font-size:36px;width:36px;height:36px;">loyalty</mat-icon>
      </div>
      <div>
        <h1 style="margin:0;color:white;font-size:1.9rem;font-weight:800;letter-spacing:-0.5px;">Programa de Fidelidad</h1>
        <p style="margin:4px 0 0;color:rgba(255,255,255,0.7);font-size:0.95rem;">Gestión de tarjetas y clientes frecuentes</p>
      </div>
    </div>

    <mat-tab-group class="no-print">
      <mat-tab label="☕ Escanear Tarjeta">
        <div style="padding:32px;max-width:520px;margin:0 auto;">
          @if (!clienteEscaneado) {
            <div style="background:white;border-radius:20px;box-shadow:0 4px 24px rgba(62,39,35,0.1);overflow:hidden;">
              <div style="background:linear-gradient(135deg,#4e342e,#8d6e63);padding:24px 28px;">
                <h2 style="margin:0;color:white;font-weight:700;font-size:1.2rem;display:flex;align-items:center;gap:10px;">
                  <mat-icon>qr_code_scanner</mat-icon> Escanear QR de Cliente
                </h2>
                <p style="margin:6px 0 0;color:rgba(255,255,255,0.75);font-size:0.85rem;">Apunta la cámara al código QR de la tarjeta física</p>
              </div>
              <div style="padding:24px;">
                @if (hasPermission === false) {
                  <div style="background:#fff3e0;border-left:4px solid #e65100;padding:14px 16px;border-radius:8px;margin-bottom:16px;color:#bf360c;font-size:0.9rem;">
                    <strong>Sin permisos de cámara.</strong> Permite el acceso desde la barra del navegador o usa <code>localhost</code>.
                  </div>
                }
                @if (hasDevices === false) {
                  <div style="background:#fce4ec;border-left:4px solid #c62828;padding:14px 16px;border-radius:8px;margin-bottom:16px;color:#b71c1c;font-size:0.9rem;">
                    <strong>No se detectó cámara.</strong> Conecta una cámara o actívala en el navegador.
                  </div>
                }
                <!-- Selector de cámara si hay varias -->
                @if (camaras.length > 1) {
                  <div style="margin-bottom:12px;">
                    <label style="font-size:0.8rem;color:#6d4c41;font-weight:600;display:block;margin-bottom:6px;">Cámara:</label>
                    <select (change)="cambiarCamara($event)" style="width:100%;padding:8px 12px;border-radius:8px;border:1px solid #d7ccc8;font-size:0.9rem;background:white;">
                      @for (cam of camaras; track cam.deviceId) {
                        <option [value]="cam.deviceId">{{ cam.label || 'Cámara ' + $index }}</option>
                      }
                    </select>
                  </div>
                }
                <div style="position:relative;">
                  <zxing-scanner
                    [formats]="allowedFormats"
                    [tryHarder]="true"
                    [device]="camaraSeleccionada"
                    (camerasFound)="onCamarasFound($event)"
                    (camerasNotFound)="hasDevices = false"
                    (permissionResponse)="hasPermission = $event"
                    (scanSuccess)="onCodeResult($event)">
                  </zxing-scanner>
                  <div style="position:absolute;bottom:8px;left:0;right:0;text-align:center;pointer-events:none;">
                    <span style="background:rgba(0,0,0,0.5);color:white;padding:4px 12px;border-radius:20px;font-size:0.75rem;">Apunta el QR al centro de la cámara</span>
                  </div>
                </div>
              </div>
            </div>
          } @else {
            <div style="background:white;border-radius:20px;box-shadow:0 4px 24px rgba(62,39,35,0.1);overflow:hidden;">
              <div style="background:linear-gradient(135deg,#4e342e,#8d6e63);padding:24px 28px;display:flex;align-items:center;gap:16px;">
                <div style="background:rgba(255,255,255,0.2);border-radius:50%;width:52px;height:52px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                  <mat-icon style="color:white;font-size:28px;width:28px;height:28px;">person</mat-icon>
                </div>
                <div>
                  <h2 style="margin:0;color:white;font-weight:800;font-size:1.25rem;">{{ clienteEscaneado.nombre === 'Tarjeta Nueva' ? 'Tarjeta Sin Asignar' : clienteEscaneado.nombre }}</h2>
                  <p style="margin:4px 0 0;color:rgba(255,255,255,0.7);font-size:0.8rem;font-family:monospace;">ID: {{ clienteEscaneado.id.split('-')[0] }}</p>
                </div>
              </div>
              <div style="padding:28px;">
                @if (clienteEscaneado.nombre === 'Tarjeta Nueva') {
                  <div style="background:#fff8e1;border:1px solid #ffe082;border-radius:12px;padding:16px;margin-bottom:20px;">
                    <p style="margin:0 0 4px;color:#e65100;font-weight:700;font-size:0.95rem;">⚠️ ¡Tarjeta Nueva Detectada!</p>
                    <p style="margin:0;color:#6d4c41;font-size:0.85rem;">Esta tarjeta está en blanco. Ingresa los datos del cliente para vincularla.</p>
                  </div>
                  <form [formGroup]="activarForm" (ngSubmit)="activarTarjeta()">
                    <mat-form-field appearance="outline" style="width:100%">
                      <mat-label>Nombre completo</mat-label>
                      <input matInput formControlName="nombre" placeholder="Ej. Ana Gómez">
                    </mat-form-field>
                    <mat-form-field appearance="outline" style="width:100%">
                      <mat-label>Teléfono (Opcional)</mat-label>
                      <input matInput formControlName="telefono">
                    </mat-form-field>
                    <button mat-raised-button style="width:100%;background:#4e342e;color:white;padding:14px;border-radius:10px;font-size:1rem;font-weight:600;" [disabled]="activarForm.invalid">
                      Activar y Sumar 1er Sello
                    </button>
                  </form>
                } @else {
                  <div style="background:#faf6f2;border-radius:14px;padding:24px;border:1px solid #e8ddd5;">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
                      <span style="font-weight:700;color:#3e2723;font-size:1rem;">Progreso de Sellos</span>
                      <span style="background:#4e342e;color:white;padding:4px 14px;border-radius:20px;font-weight:700;font-size:0.9rem;">{{ clienteEscaneado.sellos }} / 7</span>
                    </div>
                    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;">
                      @for (item of [1,2,3,4,5,6,7]; track item) {
                        <div style="aspect-ratio:1;border-radius:50%;display:flex;align-items:center;justify-content:center;transition:all 0.3s ease;"
                             [style.background]="item <= (clienteEscaneado.sellos % 7 || (clienteEscaneado.sellos > 0 && clienteEscaneado.sellos % 7 === 0 ? 7 : 0)) ? '#5d4037' : 'white'"
                             [style.box-shadow]="item <= (clienteEscaneado.sellos % 7 || (clienteEscaneado.sellos > 0 && clienteEscaneado.sellos % 7 === 0 ? 7 : 0)) ? '0 4px 14px rgba(93,64,55,0.35)' : '0 2px 8px rgba(0,0,0,0.07)'"
                             [style.border]="item <= (clienteEscaneado.sellos % 7 || (clienteEscaneado.sellos > 0 && clienteEscaneado.sellos % 7 === 0 ? 7 : 0)) ? '3px solid #3e2723' : '2px solid #e0d0c8'">
                          <mat-icon [style.color]="item <= (clienteEscaneado.sellos % 7 || (clienteEscaneado.sellos > 0 && clienteEscaneado.sellos % 7 === 0 ? 7 : 0)) ? 'white' : '#d7ccc8'"
                                    style="font-size:26px;width:26px;height:26px;">
                            {{ item <= (clienteEscaneado.sellos % 7 || (clienteEscaneado.sellos > 0 && clienteEscaneado.sellos % 7 === 0 ? 7 : 0)) ? 'local_cafe' : 'radio_button_unchecked' }}
                          </mat-icon>
                        </div>
                      }
                      <div style="aspect-ratio:1;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px dashed #ffc107;transition:all 0.3s ease;"
                           [style.background]="clienteEscaneado.sellos >= 7 ? 'linear-gradient(135deg,#ffca28,#ff8f00)' : '#fff8e1'"
                           [style.box-shadow]="clienteEscaneado.sellos >= 7 ? '0 6px 20px rgba(255,143,0,0.4)' : 'none'">
                        <mat-icon [style.color]="clienteEscaneado.sellos >= 7 ? 'white' : '#ffc107'" style="font-size:26px;width:26px;height:26px;">redeem</mat-icon>
                      </div>
                    </div>
                  </div>
                  <div style="display:flex;gap:12px;margin-top:20px;">
                    <button mat-raised-button (click)="sumarSello()" style="flex:1;background:#4e342e;color:white;border-radius:10px;padding:10px;font-weight:600;">
                      <mat-icon>add_circle</mat-icon> Sumar Producto
                    </button>
                    <button mat-raised-button (click)="canjear()" [disabled]="clienteEscaneado.sellos < 7"
                            style="flex:1;border-radius:10px;padding:10px;font-weight:600;"
                            [style.background]="clienteEscaneado.sellos >= 7 ? '#ff8f00' : '#e0e0e0'"
                            [style.color]="clienteEscaneado.sellos >= 7 ? 'white' : '#9e9e9e'">
                      <mat-icon>card_giftcard</mat-icon> Dar Gratis
                    </button>
                  </div>
                }
                <button mat-button (click)="reiniciarEscaneo()" style="width:100%;margin-top:16px;color:#8d6e63;font-size:0.9rem;">
                  ↩ Escanear otra tarjeta
                </button>
              </div>
            </div>
          }
        </div>
      </mat-tab>

      <mat-tab label="🖨️ Lote Imprenta">
        <div style="padding:32px;max-width:640px;margin:0 auto;">
          <div style="background:white;border-radius:20px;box-shadow:0 4px 24px rgba(62,39,35,0.1);overflow:hidden;">
            <div style="background:linear-gradient(135deg,#4e342e,#8d6e63);padding:24px 28px;">
              <h2 style="margin:0;color:white;font-weight:700;font-size:1.2rem;display:flex;align-items:center;gap:10px;">
                <mat-icon>print</mat-icon> Imprimir Tarjetas en Blanco
              </h2>
              <p style="margin:6px 0 0;color:rgba(255,255,255,0.75);font-size:0.85rem;">Genera un lote de QRs sin asignar para entregar a nuevos clientes</p>
            </div>
            <div style="padding:28px;">
              <p style="color:#6d4c41;margin:0 0 24px;font-size:0.95rem;">Elige la cantidad de tarjetas a generar. Luego guárdalas como PDF o envíalas a la impresora.</p>
              <div style="display:flex;gap:16px;align-items:center;margin-bottom:24px;background:#faf6f2;border-radius:12px;padding:16px;border:1px solid #e8ddd5;">
                <mat-form-field appearance="outline" style="width:130px;margin-bottom:-1.25em;">
                  <mat-label>Cantidad</mat-label>
                  <input matInput type="number" [(ngModel)]="cantidadLote" min="1" max="100">
                </mat-form-field>
                <button mat-raised-button (click)="generarLote()" [disabled]="generando"
                        style="background:#4e342e;color:white;border-radius:10px;padding:10px 20px;font-weight:600;font-size:0.95rem;">
                  <mat-icon>qr_code_2</mat-icon> Generar Códigos
                </button>
              </div>
              @if (loteQRs.length > 0) {
                <div style="background:#e8f5e9;border:1px solid #a5d6a7;border-radius:12px;padding:16px 20px;display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
                  <div>
                    <p style="margin:0;font-weight:700;color:#2e7d32;font-size:1rem;">✅ ¡Lote listo!</p>
                    <p style="margin:4px 0 0;color:#388e3c;font-size:0.85rem;">Se generaron <strong>{{ loteQRs.length }}</strong> tarjetas en blanco</p>
                  </div>
                  <button mat-raised-button (click)="imprimir()" style="background:#2e7d32;color:white;border-radius:10px;font-weight:600;">
                    <mat-icon>print</mat-icon> Imprimir / PDF
                  </button>
                </div>
                <div style="display:flex;gap:8px;overflow-x:auto;padding:12px 0;opacity:0.6;pointer-events:none;">
                  @for (qr of loteQRs.slice(0, 5); track qr) {
                    <qrcode [qrdata]="qr" [width]="80" [errorCorrectionLevel]="'M'"></qrcode>
                  }
                  <span style="align-self:center;margin-left:8px;color:#8d6e63;font-size:0.85rem;">y {{ loteQRs.length - 5 }} más...</span>
                </div>
              }
            </div>
          </div>
        </div>
      </mat-tab>

      <mat-tab label="✨ Autoservicio (Nuevo)">
        <div style="padding:32px;max-width:600px;margin:0 auto;text-align:center;">
          <div style="background:white;border-radius:24px;box-shadow:0 10px 40px rgba(0,0,0,0.1);padding:40px;border:1px solid #e0e0e0;">
            <h2 style="color:#3e2723;font-weight:700;margin-bottom:10px;">Modo Pantalla para Clientes</h2>
            <p style="color:#8d6e63;margin-bottom:30px;">Muestra este código en tu tablet o mostrador para que los clientes sumen sellos ellos mismos.</p>

            <div style="position:relative; background:#faf6f2;padding:30px;border-radius:20px;display:inline-block;border:2px dashed #C29B57;overflow:hidden;min-width:200px;min-height:200px;">
              @if (qrReclamadoExito) {
                <div style="position:absolute;top:0;left:0;width:100%;height:100%;background:rgba(232,245,233,0.95);display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:10;animation:fadeIn 0.3s;">
                  <mat-icon style="color:#2e7d32;font-size:64px;width:64px;height:64px;margin-bottom:16px;">check_circle</mat-icon>
                  <span style="color:#2e7d32;font-weight:800;font-size:1.4rem;">¡Sello Reclamado!</span>
                  <span style="color:#388e3c;font-size:0.9rem;margin-top:8px;">Siguiente en 5s...</span>
                </div>
              }

              @if (generandoToken) {
                <div style="width:200px;height:200px;display:flex;align-items:center;justify-content:center;">
                  <mat-spinner diameter="40"></mat-spinner>
                </div>
              } @else if (tokenAutoservicio) {
                <qrcode [qrdata]="getClaimUrl(tokenAutoservicio)" [width]="200" [errorCorrectionLevel]="'M'"></qrcode>
                <div style="margin-top:15px;color:#2e7d32;font-weight:700;font-size:0.9rem;animation:fadeIn 0.5s;">
                   ✓ Código listo para escanear
                </div>
              } @else {
                <div style="width:200px;height:200px;display:flex;align-items:center;justify-content:center;color:#aaa;">
                  Haz clic abajo para comenzar
                </div>
              }
            </div>

            <div style="margin-top:30px;">
              <button mat-raised-button color="primary" 
                      (click)="generarTokenAutoservicio()"
                      style="height:50px;padding:0 30px;font-size:1rem;border-radius:25px;background:#4e342e;">
                <mat-icon>refresh</mat-icon> Generar Siguiente QR
              </button>
            </div>
            
            <p style="margin-top:20px;font-size:0.8rem;color:#9e9e9e;">
              Cada código es de un solo uso para mayor seguridad.
            </p>
          </div>
        </div>
      </mat-tab>


      <mat-tab label="👤 QR Individual">
        <div style="padding:32px;max-width:600px;margin:0 auto;">
          <div style="background:white;border-radius:20px;box-shadow:0 4px 24px rgba(62,39,35,0.1);overflow:hidden;">
            <div style="background:linear-gradient(135deg,#4e342e,#8d6e63);padding:24px 28px;">
              <h2 style="margin:0;color:white;font-weight:700;font-size:1.2rem;display:flex;align-items:center;gap:10px;">
                <mat-icon>person_add</mat-icon> Registrar Cliente y Generar QR
              </h2>
              <p style="margin:6px 0 0;color:rgba(255,255,255,0.75);font-size:0.85rem;">Crea una tarjeta personalizada para un cliente específico</p>
            </div>
            <div style="padding:28px;">
              <form [formGroup]="individualForm" (ngSubmit)="generarIndividual()">
                <mat-form-field appearance="outline" style="width:100%">
                  <mat-label>Nombre completo del cliente</mat-label>
                  <input matInput formControlName="nombre" placeholder="Ej. Juan Pérez">
                </mat-form-field>
                <mat-form-field appearance="outline" style="width:100%">
                  <mat-label>Teléfono (Opcional)</mat-label>
                  <input matInput formControlName="telefono">
                </mat-form-field>
                <button mat-raised-button style="width:100%;background:#4e342e;color:white;padding:14px;border-radius:10px;font-size:1rem;font-weight:600;"
                        [disabled]="individualForm.invalid || generandoIndividual">
                  <mat-icon>qr_code</mat-icon> Generar y Ver QR
                </button>
              </form>
              @if (qrIndividual) {
                <div style="margin-top:28px;background:#faf6f2;border-radius:16px;padding:24px;border:1px solid #e8ddd5;display:flex;flex-direction:column;align-items:center;">
                  <div style="background:#e8f5e9;border:1px solid #a5d6a7;border-radius:10px;padding:12px 20px;margin-bottom:20px;text-align:center;width:100%;box-sizing:border-box;">
                    <p style="margin:0;color:#2e7d32;font-weight:700;">✅ Tarjeta generada para <strong>{{ qrIndividualData.nombre }}</strong></p>
                  </div>
                  <qrcode [qrdata]="qrIndividual" [width]="160" [errorCorrectionLevel]="'M'"></qrcode>
                  <p style="color:#8d6e63;font-size:0.8rem;margin:8px 0 0;font-family:monospace;">ID: {{ qrIndividual.split('-')[0] }}</p>
                  <button mat-raised-button (click)="imprimirIndividual()"
                          style="margin-top:16px;background:#4e342e;color:white;border-radius:10px;font-weight:600;padding:10px 24px;">
                    <mat-icon>print</mat-icon> Imprimir esta Tarjeta
                  </button>
                </div>
              }
            </div>
          </div>
        </div>
      </mat-tab>

      <mat-tab label="📋 Directorio" (selectedTabChange)="cargarClientes()">
        <div style="padding:16px;max-width:860px;margin:0 auto;">
          <div style="background:white;border-radius:20px;box-shadow:0 4px 24px rgba(62,39,35,0.1);overflow:hidden;">
            <div style="background:linear-gradient(135deg,#4e342e,#8d6e63);padding:20px 24px;display:flex;justify-content:space-between;align-items:center;">
              <div>
                <h2 style="margin:0;color:white;font-weight:700;font-size:1.1rem;display:flex;align-items:center;gap:10px;">
                  <mat-icon>people</mat-icon> Directorio de Clientes
                </h2>
                <p style="margin:4px 0 0;color:rgba(255,255,255,0.75);font-size:0.8rem;">{{ listaClientes.length }} cliente(s) registrado(s)</p>
              </div>
              <button mat-icon-button (click)="cargarClientes()" style="background:rgba(255,255,255,0.15);color:white;" title="Actualizar">
                <mat-icon>refresh</mat-icon>
              </button>
            </div>

            <div style="padding:16px;display:flex;flex-direction:column;gap:12px;">
              @if (listaClientes.length === 0) {
                <div style="padding:48px;text-align:center;">
                  <mat-icon style="font-size:48px;width:48px;height:48px;color:#d7ccc8;">people_outline</mat-icon>
                  <p style="color:#8d6e63;margin:12px 0 0;font-size:1rem;">No hay clientes registrados aún.</p>
                </div>
              }
              @for (e of listaClientes; track e.id) {
                <div style="background:#faf6f2;border-radius:14px;padding:16px;border:1px solid #e8ddd5;display:flex;align-items:center;gap:14px;">
                  <!-- Avatar -->
                  <div style="background:linear-gradient(135deg,#5d4037,#8d6e63);border-radius:50%;width:44px;height:44px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                    <mat-icon style="color:white;font-size:22px;width:22px;height:22px;">person</mat-icon>
                  </div>
                  <!-- Info -->
                  <div style="flex:1;min-width:0;">
                    <div style="font-weight:700;color:#3e2723;font-size:0.95rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">{{ e.nombre }}</div>
                    <div style="color:#8d6e63;font-size:0.8rem;margin-top:2px;">
                      <mat-icon style="font-size:13px;width:13px;height:13px;vertical-align:middle;">phone</mat-icon>
                      {{ e.telefono || '—' }}
                      &nbsp;·&nbsp;
                      <mat-icon style="font-size:13px;width:13px;height:13px;vertical-align:middle;">calendar_today</mat-icon>
                      {{ e.fecha_registro | date:'dd/MM/yy' }}
                    </div>
                  </div>
                  <!-- Badge sellos -->
                  <div style="flex-shrink:0;text-align:center;">
                    <div [style.background]="e.sellos >= 7 ? 'linear-gradient(135deg,#ff8f00,#ffc107)' : '#efebe9'"
                         [style.color]="e.sellos >= 7 ? 'white' : '#5d4037'"
                         style="padding:6px 12px;border-radius:20px;font-weight:800;font-size:0.9rem;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.08);">
                      {{ e.sellos }}<span style="font-weight:400;font-size:0.75rem;">/7</span>
                      @if (e.sellos >= 7) { 🎁 }
                    </div>
                    <div style="font-size:0.65rem;color:#a1887f;margin-top:3px;">sellos</div>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      </mat-tab>
    </mat-tab-group>

    <!-- TARJETAS PARA IMPRIMIR - LOTE -->
    <div class="printable-grid" *ngIf="modoImpresion === 'lote' && loteQRs.length > 0">
      @for (qr of loteQRs; track qr; let idx = $index) {
        <div class="print-card">
          <div class="pc-accent-bar"></div>
          <div class="pc-body">
            <div class="pc-left">
              <div class="pc-logo-circle">☕</div>
              <div class="pc-brand-name">Ama Dablam</div>
              <div class="pc-brand-tagline">CAFÉ DE ESPECIALIDAD</div>
              <div class="pc-divider"></div>
              <div class="pc-program-title">PROGRAMA</div>
              <div class="pc-program-name">CLIENTE<br>FRECUENTE</div>
            </div>
            <div class="pc-right">
              <div class="pc-qr-wrapper">
                <qrcode [qrdata]="getQrUrl(qr)" [width]="100" [errorCorrectionLevel]="'M'"></qrcode>
              </div>
              <div class="pc-scan-text">ESCANEAR EN CAJA</div>
            </div>
          </div>
          <div class="pc-footer-bar">
            <span class="pc-footer-text">Acumula visitas • Disfruta recompensas</span>
            <span class="pc-footer-id">{{ qr.split('-')[0].toUpperCase() }}</span>
          </div>
        </div>
      }
    </div>

    <!-- TARJETA PARA IMPRIMIR - INDIVIDUAL -->
    <div class="printable-grid" *ngIf="modoImpresion === 'individual' && qrIndividual">
      <div class="print-card">
        <div class="pc-accent-bar"></div>
        <div class="pc-body">
          <div class="pc-left">
            <div class="pc-logo-circle">☕</div>
            <div class="pc-brand-name">Ama Dablam</div>
            <div class="pc-brand-tagline">CAFÉ DE ESPECIALIDAD</div>
            <div class="pc-divider"></div>
            <div class="pc-program-title">PROGRAMA</div>
            <div class="pc-program-name">CLIENTE<br>FRECUENTE</div>
            @if (qrIndividualData?.nombre) {
              <div class="pc-client-chip">{{ qrIndividualData.nombre }}</div>
            }
          </div>
          <div class="pc-right">
            <div class="pc-qr-wrapper">
              <qrcode [qrdata]="qrIndividual" [width]="110" [errorCorrectionLevel]="'H'"></qrcode>
            </div>
            <div class="pc-scan-text">ESCANEAR EN CAJA</div>
          </div>
        </div>
        <div class="pc-footer-bar">
          <span class="pc-footer-text">Acumula visitas • Disfruta recompensas</span>
          <span class="pc-footer-id">{{ qrIndividual.split('-')[0].toUpperCase() }}</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-header h1 { font-weight: 800; color: #3e2723; margin-bottom: 24px; font-size: 2rem; border-bottom: 2px solid #d7ccc8; padding-bottom: 12px; }
    
    mat-card { border-radius: 16px; box-shadow: 0 8px 24px rgba(62, 39, 35, 0.08) !important; border: 1px solid #efebe9; }
    mat-card-header { padding-bottom: 16px; border-bottom: 1px solid #f5f5f5; margin-bottom: 16px; }
    mat-card-title { color: #4e342e; font-weight: 700; font-size: 1.25rem; }
    mat-card-subtitle { color: #8d6e63; }

    .avatar { background: #d7ccc8; color: #4e342e; display:flex; align-items:center; justify-content:center; border-radius:50%; width:48px; height:48px; }
    
    .sellos-container { background: linear-gradient(145deg, #ffffff, #faf8f5); border-radius: 16px; padding: 24px; margin-top: 24px; box-shadow: inset 0 2px 10px rgba(0,0,0,0.02); border: 1px solid #efebe9; }
    .sellos-header { display:flex; justify-content:space-between; align-items:center; margin-bottom: 20px; }
    .sellos-header h3 { margin: 0; font-size: 1.1rem; color: #3e2723; font-weight: 700; }
    .sellos-header span { background: #4e342e; color: white; padding: 4px 12px; border-radius: 20px; font-weight: 600; font-size: 0.9rem; }
    
    .sellos-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
    .sello { background: white; border-radius: 50%; aspect-ratio: 1; display:flex; align-items:center; justify-content:center; box-shadow: 0 4px 12px rgba(62, 39, 35, 0.06); color: #e0e0e0; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); transform: scale(0.95); }
    .sello.active { color: #fff; background: #5d4037; border: 3px solid #3e2723; transform: scale(1.05); box-shadow: 0 6px 16px rgba(93, 64, 55, 0.3); }
    .sello.gratis { background: #fff8e1; color: #ffb300; border: 3px dashed #ffc107; transform: scale(1); }
    .sello.gratis.ready { background: linear-gradient(135deg, #ffca28, #ff8f00); color: white; border: none; box-shadow: 0 8px 20px rgba(255,143,0,0.4); transform: scale(1.1); animation: pulse 2s infinite; }
    .sello mat-icon { font-size: 32px; width: 32px; height: 32px; }
    
    @keyframes pulse {
      0% { box-shadow: 0 0 0 0 rgba(255,143,0, 0.4); }
      70% { box-shadow: 0 0 0 15px rgba(255,143,0, 0); }
      100% { box-shadow: 0 0 0 0 rgba(255,143,0, 0); }
    }

    .alert-banner { font-weight: 500; font-size: 0.95rem; line-height: 1.5; }

    .printable-grid { display: none; }
    @media print {
      ::ng-deep .sidebar, ::ng-deep .navbar, ::ng-deep mat-sidenav { display: none !important; }
      .no-print { display: none !important; }

      ::ng-deep html, ::ng-deep body, ::ng-deep app-root, ::ng-deep mat-sidenav-container, ::ng-deep mat-sidenav-content, ::ng-deep .main-content {
        display: block !important;
        position: static !important;
        height: auto !important;
        overflow: visible !important;
        margin: 0 !important;
        padding: 0 !important;
        width: 100% !important;
        background: white !important;
      }

      .printable-grid { 
        display: flex; 
        flex-wrap: wrap; 
        gap: 24px; 
        padding: 24px; 
        width: 100%; 
        box-sizing: border-box; 
        justify-content: center;
      }
      /* ===== TARJETA DE IMPRESIÓN PREMIUM ===== */
      .printable-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 16px;
        padding: 20px;
        width: 100%;
        box-sizing: border-box;
        justify-content: center;
        background: white;
      }

      .print-card {
        width: 85mm;
        height: 54mm;
        border-radius: 8px;
        background: linear-gradient(135deg, #1a0a05 0%, #3e1f0e 30%, #6d3920 65%, #3e2010 100%);
        display: flex;
        flex-direction: column;
        box-sizing: border-box;
        page-break-inside: avoid;
        break-inside: avoid;
        box-shadow: 0 4px 20px rgba(0,0,0,0.4);
        overflow: hidden;
        position: relative;
        color: white;
      }

      /* Círculos decorativos de fondo */
      .print-card::before {
        content: '';
        position: absolute;
        width: 120px;
        height: 120px;
        border-radius: 50%;
        background: rgba(255,255,255,0.04);
        top: -30px;
        left: -20px;
        pointer-events: none;
      }

      .print-card::after {
        content: '';
        position: absolute;
        width: 80px;
        height: 80px;
        border-radius: 50%;
        background: rgba(255,200,100,0.07);
        bottom: -20px;
        right: 60px;
        pointer-events: none;
      }

      .pc-accent-bar {
        height: 4px;
        background: linear-gradient(90deg, #c8860a, #f5c842, #c8860a);
        flex-shrink: 0;
      }

      .pc-body {
        flex: 1;
        display: flex;
        gap: 0;
        overflow: hidden;
      }

      .pc-left {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: center;
        padding: 10px 12px;
        border-right: 1px solid rgba(255,255,255,0.1);
        position: relative;
        z-index: 1;
      }

      .pc-logo-circle {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: linear-gradient(135deg, #c8860a, #f5c842);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        margin-bottom: 6px;
        box-shadow: 0 2px 8px rgba(200,134,10,0.4);
      }

      .pc-brand-name {
        font-size: 14px;
        font-weight: 900;
        letter-spacing: 0.5px;
        color: #ffffff;
        line-height: 1;
        text-shadow: 0 1px 4px rgba(0,0,0,0.3);
      }

      .pc-brand-tagline {
        font-size: 6px;
        letter-spacing: 2px;
        color: rgba(255,255,255,0.5);
        text-transform: uppercase;
        margin-top: 2px;
        margin-bottom: 8px;
      }

      .pc-divider {
        width: 24px;
        height: 1.5px;
        background: linear-gradient(90deg, #c8860a, transparent);
        margin-bottom: 8px;
      }

      .pc-program-title {
        font-size: 6px;
        letter-spacing: 2.5px;
        color: rgba(255,255,255,0.4);
        text-transform: uppercase;
        margin-bottom: 2px;
      }

      .pc-program-name {
        font-size: 12px;
        font-weight: 800;
        color: #f5c842;
        letter-spacing: 0.5px;
        line-height: 1.2;
        text-transform: uppercase;
      }

      .pc-client-chip {
        margin-top: 8px;
        font-size: 8px;
        font-weight: 700;
        color: rgba(255,255,255,0.8);
        background: rgba(255,255,255,0.1);
        border: 1px solid rgba(255,255,255,0.2);
        border-radius: 20px;
        padding: 3px 8px;
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .pc-right {
        width: 46mm;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 10px 10px;
        position: relative;
        z-index: 1;
      }

      .pc-qr-wrapper {
        background: white;
        border-radius: 6px;
        padding: 4px;
        box-shadow: 0 2px 12px rgba(0,0,0,0.3);
      }

      .pc-scan-text {
        font-size: 6px;
        letter-spacing: 1.5px;
        color: rgba(255,255,255,0.4);
        text-transform: uppercase;
        margin-top: 6px;
      }

      .pc-footer-bar {
        height: 18px;
        background: rgba(0,0,0,0.35);
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 12px;
        flex-shrink: 0;
        border-top: 1px solid rgba(255,255,255,0.07);
      }

      .pc-footer-text {
        font-size: 6px;
        color: rgba(255,255,255,0.35);
        letter-spacing: 0.5px;
      }

      .pc-footer-id {
        font-size: 6px;
        color: rgba(255,200,100,0.5);
        font-family: monospace;
        letter-spacing: 0.5px;
      }
    }
  `]
})
export class FidelidadComponent implements OnInit, OnDestroy {
  allowedFormats = [ BarcodeFormat.QR_CODE ];
  activarForm: FormGroup;
  individualForm: FormGroup;
  clienteEscaneado: any = null;
  
  hasDevices: boolean | null = null;
  hasPermission: boolean | null = null;
  camaras: MediaDeviceInfo[] = [];
  camaraSeleccionada: MediaDeviceInfo | undefined = undefined;

  onCamarasFound(cameras: MediaDeviceInfo[]) {
    this.hasDevices = cameras.length > 0;
    this.camaras = cameras;
    // Preferir cámara trasera automáticamente
    const trasera = cameras.find(c => c.label.toLowerCase().includes('back') || c.label.toLowerCase().includes('rear') || c.label.toLowerCase().includes('environment') || c.label.toLowerCase().includes('traser'));
    this.camaraSeleccionada = trasera || cameras[cameras.length - 1];
  }

  cambiarCamara(event: Event) {
    const id = (event.target as HTMLSelectElement).value;
    this.camaraSeleccionada = this.camaras.find(c => c.deviceId === id);
  }

  // Lote
  cantidadLote: number = 20;
  loteQRs: string[] = [];
  generando = false;

  // Individual
  qrIndividual: string = '';
  qrIndividualData: any = null;
  generandoIndividual = false;
  
  // Autoservicio
  tokenAutoservicio: string = '';
  generandoToken = false;
  monitoreoInterval: any;
  qrReclamadoExito = false;

  // Directorio
  listaClientes: any[] = [];
  columnasClientes: string[] = ['nombre', 'telefono', 'sellos', 'fecha'];

  modoImpresion: 'lote' | 'individual' = 'lote';

  constructor(private fb: FormBuilder, private api: ApiService, private snack: MatSnackBar) {
    this.activarForm = this.fb.group({
      nombre: ['', Validators.required],
      telefono: ['']
    });
    this.individualForm = this.fb.group({
      nombre: ['', Validators.required],
      telefono: ['']
    });
  }

  ngOnDestroy() {
    if (this.monitoreoInterval) clearInterval(this.monitoreoInterval);
  }

  ngOnInit() {
    this.cargarClientes();
  }

  cargarClientes() {
    this.api.get<any>('/clientes/', { solo_reales: 1, page_size: 1000 }).subscribe({
      next: (res) => {
        this.listaClientes = res.results ?? res;
      },
      error: () => {
        this.snack.open('Error al cargar la lista de clientes', '', {duration: 3000, panelClass: 'error'});
      }
    });
  }

  generarLote() {
    this.generando = true;
    this.api.post('/clientes/lote/', { cantidad: this.cantidadLote }).subscribe({
      next: (res: any) => {
        this.loteQRs = res.uuids;
        this.generando = false;
        this.snack.open(`Se generaron ${this.loteQRs.length} tarjetas`, '', {duration: 2000});
      },
      error: () => {
        this.generando = false;
        this.snack.open('Error al generar lote', '', {duration: 3000, panelClass: 'error'});
      }
    });
  }

  generarIndividual() {
    if (this.individualForm.invalid) return;
    this.generandoIndividual = true;
    this.api.post('/clientes/', this.individualForm.value).subscribe({
      next: (res: any) => {
        this.qrIndividualData = res;
        this.qrIndividual = this.getQrUrl(res.id);
        this.generandoIndividual = false;
        this.snack.open('Tarjeta generada con éxito', '', {duration: 2000});
        this.individualForm.reset();
      },
      error: () => {
        this.generandoIndividual = false;
        this.snack.open('Error al generar QR individual', '', {duration: 3000, panelClass: 'error'});
      }
    });
  }

  imprimir() {
    this.modoImpresion = 'lote';
    setTimeout(() => window.print(), 100);
  }

  imprimirIndividual() {
    this.modoImpresion = 'individual';
    setTimeout(() => window.print(), 100);
  }

  getClaimUrl(token: string): string {
    return `${window.location.origin}/reclamar-sello?token=${token}`;
  }

  generarTokenAutoservicio() {
    this.qrReclamadoExito = false;
    this.generandoToken = true;
    this.api.post<any>('/clientes/generar-token/', {}).subscribe({
      next: (res) => {
        this.tokenAutoservicio = res.token;
        this.generandoToken = false;
        this.iniciarMonitoreoToken();
      },
      error: () => {
        this.snack.open('Error al generar token', 'Cerrar', {duration: 3000});
        this.generandoToken = false;
      }
    });
  }

  iniciarMonitoreoToken() {
    if (this.monitoreoInterval) clearInterval(this.monitoreoInterval);
    
    this.monitoreoInterval = setInterval(() => {
      if (!this.tokenAutoservicio) return;
      
      this.api.get(`/clientes/check-token/${this.tokenAutoservicio}/`).subscribe({
        next: (res: any) => {
          if (res.usado) {
            clearInterval(this.monitoreoInterval);
            this.qrReclamadoExito = true;
            setTimeout(() => {
              this.qrReclamadoExito = false;
              this.generarTokenAutoservicio();
            }, 5000);
          }
        },
        error: () => clearInterval(this.monitoreoInterval)
      });
    }, 3000);
  }

  getQrUrl(id: string): string {
    return `${window.location.origin}/tarjeta/${id}`;
  }

  onCodeResult(resultString: string) {
    if (this.clienteEscaneado) return; 

    // Extraer ID si es una URL completa
    let clienteId = resultString.trim();
    if (clienteId.includes('/tarjeta/')) {
      const parts = clienteId.split('/tarjeta/');
      clienteId = parts[1].split('/')[0].split('?')[0];
    } else if (clienteId.includes('token=')) {
      this.snack.open('Este es un QR de reclamo, no una tarjeta de cliente', 'Cerrar', {duration: 3000});
      return;
    }
    
    this.api.get(`/clientes/${clienteId}/`).subscribe({
      next: (res: any) => {
        this.clienteEscaneado = res;
        
        // Solo sumamos automáticamente si NO es una tarjeta nueva
        if (this.clienteEscaneado.nombre !== 'Tarjeta Nueva') {
          if (this.clienteEscaneado.sellos < 7) {
            this.api.post(`/clientes/${this.clienteEscaneado.id}/sumar/`, {}).subscribe({
              next: (resSuma: any) => {
                this.clienteEscaneado.sellos = resSuma.sellos;
                this.snack.open(`¡Sello agregado automáticamente! Lleva ${this.clienteEscaneado.sellos}/7`, 'OK', {duration: 3000});
              }
            });
          } else {
            this.snack.open('¡Este cliente tiene un premio gratis listo para canjear!', 'OK', {duration: 4000});
          }
        }
      },
      error: () => this.snack.open('QR Inválido o cliente no encontrado', '', {duration: 3000, panelClass: 'error'})
    });
  }

  activarTarjeta() {
    if (this.activarForm.invalid || !this.clienteEscaneado) return;
    const data = this.activarForm.value;
    
    // 1. Actualizamos el nombre del cliente usando PATCH para modificar solo esos campos
    this.api.patch(`/clientes/${this.clienteEscaneado.id}/`, data).subscribe({
      next: (resCliente: any) => {
        // 2. Le sumamos automáticamente su primer sello
        this.api.post(`/clientes/${this.clienteEscaneado.id}/sumar/`, {}).subscribe({
          next: (resSuma: any) => {
            this.clienteEscaneado = resCliente;
            this.clienteEscaneado.sellos = resSuma.sellos;
            this.snack.open('Tarjeta vinculada al cliente y 1er sello agregado con éxito', 'OK', {duration: 4000});
          }
        });
      },
      error: () => this.snack.open('Error al activar tarjeta', '', {duration: 3000, panelClass: 'error'})
    });
  }

  sumarSello() {
    if (!this.clienteEscaneado) return;
    this.api.post(`/clientes/${this.clienteEscaneado.id}/sumar/`, {}).subscribe({
      next: (res: any) => {
        this.clienteEscaneado.sellos = res.sellos;
        this.snack.open('Sello agregado', '', {duration: 2000});
      }
    });
  }

  canjear() {
    if (!this.clienteEscaneado) return;
    this.api.post(`/clientes/${this.clienteEscaneado.id}/canjear/`, {}).subscribe({
      next: (res: any) => {
        this.clienteEscaneado.sellos = res.sellos_restantes;
        this.snack.open('¡Premio canjeado con éxito!', '', {duration: 3000});
      }
    });
  }

  reiniciarEscaneo() {
    this.clienteEscaneado = null;
    this.activarForm.reset();
  }
}
