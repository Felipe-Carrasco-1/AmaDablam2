from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from django.core.exceptions import ValidationError
from django.utils import timezone
from datetime import timedelta
from .models import Cliente, SelloToken
from .serializers import ClienteSerializer

class GenerarTokenView(APIView):
    def post(self, request):
        if not request.user.is_authenticated:
            return Response({'detail': 'No autorizado'}, status=status.HTTP_401_UNAUTHORIZED)
        
        sucursal_id = request.data.get('sucursal') or request.user.sucursal_id
            
        token = SelloToken.objects.create(sucursal_id=sucursal_id)
        return Response({'token': str(token.token)})

class CheckTokenView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    
    def get(self, request, token_uuid):
        try:
            token = SelloToken.objects.get(token=token_uuid)
            return Response({'usado': token.usado})
        except (SelloToken.DoesNotExist, ValidationError):
            return Response({'error': 'Token no encontrado'}, status=status.HTTP_404_NOT_FOUND)

class ReclamarSelloStandaloneView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    def post(self, request):
        try:
            token_uuid = request.data.get('token')
            cliente_id = request.data.get('cliente_id')
            
            try:
                token_obj = SelloToken.objects.get(token=token_uuid)
            except (SelloToken.DoesNotExist, ValidationError):
                return Response({'detail': f'Código escaneado no válido ({token_uuid})'}, status=status.HTTP_404_NOT_FOUND)

            if token_obj.usado:
                return Response({'detail': 'Este código ya ha sido utilizado'}, status=status.HTTP_400_BAD_REQUEST)
                
            try:
                cliente = Cliente.objects.get(id=cliente_id)
            except (Cliente.DoesNotExist, ValidationError):
                return Response({'detail': f'La tarjeta escaneada ({cliente_id}) no existe'}, status=status.HTTP_404_NOT_FOUND)

            # --- NUEVO: Límite de 30 minutos ---
            hace_30_minutos = timezone.now() - timedelta(minutes=30)
            sello_reciente = SelloToken.objects.filter(
                cliente=cliente, 
                usado=True, 
                fecha_creacion__gte=hace_30_minutos
            ).exists()
            
            if sello_reciente:
                return Response({
                    'detail': 'Límite alcanzado: Solo puedes reclamar 1 sello cada 30 minutos.'
                }, status=status.HTTP_400_BAD_REQUEST)
            # ----------------------------------
                
            # Sumar sello
            if cliente.sellos < 7:
                cliente.sellos += 1
                cliente.save()
                
                token_obj.usado = True
                token_obj.cliente = cliente # Guardamos quién lo usó
                token_obj.save()
                
                return Response({
                    'status': 'exito',
                    'sellos_actuales': cliente.sellos,
                    'cliente_nombre': cliente.nombre
                })
            else:
                return Response({'detail': 'Ya tienes tu tarjeta completa. ¡Canjea tu premio primero!'}, status=status.HTTP_400_BAD_REQUEST)
            
        except Exception as e:
            return Response({'detail': f'Error interno: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class DetalleClientePublicoView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    
    def get(self, request, pk):
        try:
            cliente = Cliente.objects.get(id=pk)
            return Response(ClienteSerializer(cliente).data)
        except (Cliente.DoesNotExist, ValidationError):
            return Response({'detail': 'Tarjeta no encontrada'}, status=status.HTTP_404_NOT_FOUND)

class CrearClienteAnonimoView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    
    def post(self, request):
        try:
            nombre = request.data.get('nombre', 'Cliente Digital')
            telefono = request.data.get('telefono', '')
            cliente = Cliente.objects.create(nombre=nombre, telefono=telefono)
            return Response(ClienteSerializer(cliente).data, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({'detail': str(e)}, status=status.HTTP_400_BAD_REQUEST)

class ClienteViewSet(viewsets.ModelViewSet):
    serializer_class = ClienteSerializer

    def get_queryset(self):
        qs = Cliente.objects.all()
        solo_reales = self.request.query_params.get('solo_reales')
        if solo_reales:
            qs = qs.exclude(nombre='Tarjeta Nueva')
        return qs.order_by('-fecha_registro')

    @action(detail=True, methods=['post'])
    def sumar(self, request, pk=None):
        cliente = self.get_object()
        cliente.sellos += 1
        cliente.save()
        return Response({'status': 'sello_sumado', 'sellos': cliente.sellos})

    @action(detail=True, methods=['post'])
    def canjear(self, request, pk=None):
        cliente = self.get_object()
        if cliente.sellos >= 7:
            cliente.sellos -= 7
            cliente.save()
            return Response({'status': 'canje_exitoso', 'sellos_restantes': cliente.sellos})
        return Response({'error': 'No tiene suficientes sellos'}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['post'])
    def lote(self, request):
        cantidad = int(request.data.get('cantidad', 10))
        nuevos = []
        for _ in range(cantidad):
            nuevos.append(Cliente(nombre="Tarjeta Nueva"))
        creados = Cliente.objects.bulk_create(nuevos)
        uuids = [str(c.id) for c in creados]
        return Response({'uuids': uuids})
    @action(detail=False, methods=['get'])
    def mi_perfil(self, request):
        if not request.user.is_authenticated:
            return Response({'detail': 'No autenticado'}, status=status.HTTP_401_UNAUTHORIZED)
        try:
            cliente = Cliente.objects.get(user=request.user)
            return Response(ClienteSerializer(cliente).data)
        except Cliente.DoesNotExist:
            return Response({'detail': 'Perfil no encontrado'}, status=status.HTTP_404_NOT_FOUND)
