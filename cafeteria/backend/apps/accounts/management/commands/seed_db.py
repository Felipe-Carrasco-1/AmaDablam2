from django.core.management.base import BaseCommand
from django.contrib.auth.hashers import make_password
from apps.accounts.models import Usuario, Rol
from apps.sucursales.models import Sucursal
from apps.productos.models import Categoria, Producto
from apps.inventario.models import Inventario, MovimientoStock
from apps.clientes.models import Cliente, SelloToken
from apps.caja.models import AperturaCaja
from apps.ventas.models import Venta, DetalleVenta
from django.utils import timezone
from datetime import timedelta

class Command(BaseCommand):
    help = 'Carga datos iniciales (seed) en la base de datos'

    def handle(self, *args, **kwargs):
        self.stdout.write(self.style.SUCCESS('Iniciando carga de datos de prueba...'))

        # 1. Crear Roles
        rol_admin, _ = Rol.objects.get_or_create(nombre=Rol.ADMIN)
        rol_cajero, _ = Rol.objects.get_or_create(nombre=Rol.CAJERO)
        rol_stock, _ = Rol.objects.get_or_create(nombre=Rol.STOCK)
        rol_cliente, _ = Rol.objects.get_or_create(nombre=Rol.CLIENTE)
        self.stdout.write('Roles creados')

        # 2. Crear Sucursales
        suc_provi, _ = Sucursal.objects.get_or_create(
            nombre='AmaDablam Providencia',
            defaults={
                'direccion': 'Av. Providencia 1234, Local 5',
                'telefono': '+56912345678',
                'latitud': -33.42628,
                'longitud': -70.61200
            }
        )
        suc_condes, _ = Sucursal.objects.get_or_create(
            nombre='AmaDablam Las Condes',
            defaults={
                'direccion': 'Av. Apoquindo 4567',
                'telefono': '+56987654321',
                'latitud': -33.41113,
                'longitud': -70.58284
            }
        )
        self.stdout.write('Sucursales creadas')

        # 3. Crear Usuarios
        admin_user, _ = Usuario.objects.get_or_create(
            username='admin_general',
            defaults={
                'first_name': 'Carlos',
                'last_name': 'Admin',
                'email': 'admin@amadablam.cl',
                'password': make_password('admin123'),
                'rol': rol_admin,
                'is_staff': True,
                'is_superuser': True
            }
        )
        cajero_provi, _ = Usuario.objects.get_or_create(
            username='cajero_provi',
            defaults={
                'first_name': 'Ana',
                'last_name': 'López',
                'email': 'ana@amadablam.cl',
                'password': make_password('cajero123'),
                'rol': rol_cajero,
                'sucursal': suc_provi
            }
        )
        cajero_condes, _ = Usuario.objects.get_or_create(
            username='cajero_condes',
            defaults={
                'first_name': 'Luis',
                'last_name': 'Pérez',
                'email': 'luis@amadablam.cl',
                'password': make_password('cajero123'),
                'rol': rol_cajero,
                'sucursal': suc_condes
            }
        )
        user_cliente, _ = Usuario.objects.get_or_create(
            username='jperez_cliente',
            defaults={
                'first_name': 'Juan',
                'last_name': 'Pérez',
                'email': 'juan@mail.com',
                'password': make_password('cliente123'),
                'rol': rol_cliente
            }
        )
        self.stdout.write('Usuarios creados')

        # 4. Crear Categorías
        cat_cafes, _ = Categoria.objects.get_or_create(nombre='Cafés Calientes', defaults={'descripcion': 'Espresso, Americano, Lattes'})
        cat_pasteleria, _ = Categoria.objects.get_or_create(nombre='Pastelería', defaults={'descripcion': 'Dulces, tortas, galletas'})
        cat_sandwiches, _ = Categoria.objects.get_or_create(nombre='Sándwiches', defaults={'descripcion': 'Opciones saladas'})
        self.stdout.write('Categorías creadas')

        # 5. Crear Productos
        prod_espresso, _ = Producto.objects.get_or_create(
            nombre='Espresso',
            defaults={'precio': 2000.00, 'categoria': cat_cafes, 'imagen_url': 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04'}
        )
        prod_cappuccino, _ = Producto.objects.get_or_create(
            nombre='Cappuccino',
            defaults={'precio': 2800.00, 'categoria': cat_cafes, 'imagen_url': 'https://images.unsplash.com/photo-1534778101976-62847782c213'}
        )
        prod_croissant, _ = Producto.objects.get_or_create(
            nombre='Croissant Mantequilla',
            defaults={'precio': 1800.00, 'categoria': cat_pasteleria, 'imagen_url': 'https://images.unsplash.com/photo-1555507036-ab1f40ce88cb'}
        )
        prod_muffin, _ = Producto.objects.get_or_create(
            nombre='Muffin de Arándanos',
            defaults={'precio': 2200.00, 'categoria': cat_pasteleria, 'imagen_url': 'https://images.unsplash.com/photo-1607958996333-41aef7caefaa'}
        )
        prod_avepalta, _ = Producto.objects.get_or_create(
            nombre='Ave Palta',
            defaults={'precio': 4500.00, 'categoria': cat_sandwiches, 'imagen_url': 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af'}
        )
        self.stdout.write('Productos creados')

        # 6. Crear Inventario
        inv_croissant, created = Inventario.objects.get_or_create(
            producto=prod_croissant, sucursal=suc_provi,
            defaults={'cantidad': 15, 'stock_minimo': 5}
        )
        inv_muffin, created = Inventario.objects.get_or_create(
            producto=prod_muffin, sucursal=suc_provi,
            defaults={'cantidad': 3, 'stock_minimo': 5}
        )
        inv_espresso, created = Inventario.objects.get_or_create(
            producto=prod_espresso, sucursal=suc_provi,
            defaults={'cantidad': 1000, 'stock_minimo': 100}
        )
        
        if created:
            # Registrar un movimiento de entrada inicial para el muffin
            MovimientoStock.objects.create(
                inventario=inv_muffin,
                tipo=MovimientoStock.ENTRADA,
                cantidad=20,
                cantidad_anterior=0,
                cantidad_posterior=20,
                motivo='Ingreso proveedores mañana',
                usuario=admin_user
            )
            # Simular salidas (ventas) para llegar a 3
            MovimientoStock.objects.create(
                inventario=inv_muffin,
                tipo=MovimientoStock.SALIDA,
                cantidad=17,
                cantidad_anterior=20,
                cantidad_posterior=3,
                motivo='Ventas del día',
                usuario=cajero_provi
            )
        self.stdout.write('Inventario y movimientos creados')

        # 7. Crear Clientes y Fidelidad
        cliente_juan, _ = Cliente.objects.get_or_create(
            email='juan@mail.com',
            defaults={
                'user': user_cliente,
                'nombre': 'Juan Pérez',
                'telefono': '+56911223344',
                'sellos': 3
            }
        )
        cliente_maria, _ = Cliente.objects.get_or_create(
            email='maria@mail.com',
            defaults={
                'nombre': 'María González',
                'telefono': '+56955667788',
                'sellos': 8
            }
        )
        
        # Token usado
        SelloToken.objects.get_or_create(
            cliente=cliente_juan,
            sucursal=suc_provi,
            usado=True
        )
        # Token disponible
        SelloToken.objects.get_or_create(
            sucursal=suc_provi,
            usado=False
        )
        self.stdout.write('Clientes y tokens de fidelidad creados')

        # 8. Cajas y Ventas
        caja_provi, _ = AperturaCaja.objects.get_or_create(
            sucursal=suc_provi,
            cajero=cajero_provi,
            estado=AperturaCaja.ABIERTA,
            defaults={'monto_inicial': 50000.00}
        )
        
        caja_condes, _ = AperturaCaja.objects.get_or_create(
            sucursal=suc_condes,
            cajero=cajero_condes,
            estado=AperturaCaja.CERRADA,
            defaults={
                'monto_inicial': 50000.00,
                'monto_final': 185000.00,
                'monto_esperado': 185000.00,
                'diferencia': 0.00,
                'cierre': timezone.now() - timedelta(hours=1)
            }
        )

        # Crear una venta de ejemplo
        venta1, created_venta = Venta.objects.get_or_create(
            sucursal=suc_provi,
            cajero=cajero_provi,
            caja=caja_provi,
            total=4600.00,
            estado=Venta.COMPLETADA,
            metodo_pago=Venta.DEBITO,
            sello_reclamado=True
        )

        if created_venta:
            DetalleVenta.objects.create(venta=venta1, producto=prod_cappuccino, cantidad=1, precio_unitario=2800.00, subtotal=2800.00)
            DetalleVenta.objects.create(venta=venta1, producto=prod_croissant, cantidad=1, precio_unitario=1800.00, subtotal=1800.00)

        self.stdout.write('Cajas y ventas creadas')

        self.stdout.write(self.style.SUCCESS('Base de datos poblada con exito!'))
