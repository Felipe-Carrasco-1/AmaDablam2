export interface Usuario {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  rol_nombre: 'ADMIN' | 'CAJERO' | 'STOCK' | 'CLIENTE';
  sucursal_id: number | null;
  sucursal_nombre: string | null;
}

export interface Sucursal {
  id: number;
  nombre: string;
  direccion: string;
  telefono: string;
  activa: boolean;
  latitud: number | null;
  longitud: number | null;
}

export interface Categoria {
  id: number;
  nombre: string;
  descripcion: string;
  sucursal: number | null;
  sucursal_nombre: string | null;
}

export interface Producto {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  categoria: number | null;
  categoria_nombre: string | null;
  sucursal: number | null;
  sucursal_nombre: string | null;
  activo: boolean;
}

export interface Inventario {
  id: number;
  producto: number;
  producto_nombre: string;
  producto_precio: number;
  sucursal: number;
  sucursal_nombre: string;
  cantidad: number;
  stock_minimo: number;
  activo: boolean;
  estado_stock: 'OK' | 'BAJO' | 'AGOTADO';
  actualizado_en: string;
}

export interface AlertaStock {
  id: number;
  inventario: number;
  producto_nombre: string;
  sucursal_nombre: string;
  nivel: string;
  estado: 'PENDIENTE' | 'RESUELTA';
  cantidad_actual: number;
  stock_minimo: number;
  creada_en: string;
}

export interface DetalleVenta {
  id?: number;
  producto: number;
  producto_nombre?: string;
  cantidad: number;
  precio_unitario: number;
  subtotal?: number;
}

export interface Venta {
  id: number;
  sucursal: number;
  sucursal_nombre: string;
  cajero: number;
  cajero_nombre: string;
  caja: number | null;
  estado: 'COMPLETADA' | 'ANULADA' | 'PENDIENTE';
  metodo_pago: 'EFECTIVO' | 'DEBITO' | 'CREDITO' | 'TARJETA' | 'TRANSFERENCIA';
  total: number;
  monto_recibido: number;
  vuelto: number;
  nota: string;
  referencia?: string;
  fecha: string;
  detalles: DetalleVenta[];
  claim_token?: string;
  sello_reclamado?: boolean;
}

export interface AperturaCaja {
  id: number;
  sucursal: number;
  sucursal_nombre: string;
  cajero: number;
  cajero_nombre: string;
  monto_inicial: number;
  monto_final: number | null;
  monto_esperado: number | null;
  diferencia: number | null;
  estado: 'ABIERTA' | 'CERRADA';
  observacion_cierre: string;
  apertura: string;
  cierre: string | null;
  total_ventas: number;
  total_efectivo: number;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface LoginResponse {
  access: string;
  refresh: string;
  user: Usuario;
}
