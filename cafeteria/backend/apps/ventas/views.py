from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import OrderingFilter
from .models import Venta
from .serializers import VentaSerializer, CrearVentaSerializer


def _get_forced_sucursal(request):
    user = request.user
    if (user.is_authenticated
            and hasattr(user, 'rol') and user.rol
            and user.rol.nombre == 'ADMIN'
            and user.sucursal_id):
        return user.sucursal_id
    return None


class VentaListView(generics.ListAPIView):
    serializer_class = VentaSerializer
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_fields = ['sucursal', 'cajero', 'estado', 'metodo_pago', 'caja']
    ordering_fields = ['fecha', 'total']

    def get_queryset(self):
        qs = Venta.objects.select_related('sucursal', 'cajero', 'caja').prefetch_related('detalles__producto')
        
        desde = self.request.query_params.get('desde')
        hasta = self.request.query_params.get('hasta')
        cajero = self.request.query_params.get('cajero')
        
        if desde:
            qs = qs.filter(fecha__gte=f"{desde} 00:00:00")
        if hasta:
            qs = qs.filter(fecha__lte=f"{hasta} 23:59:59")
        if cajero:
            qs = qs.filter(cajero_id=cajero)
            
        forced = _get_forced_sucursal(self.request)
        if forced:
            qs = qs.filter(sucursal_id=forced)
            
        return qs


class VentaDetailView(generics.RetrieveAPIView):
    serializer_class = VentaSerializer
    queryset = Venta.objects.prefetch_related('detalles__producto').select_related('sucursal', 'cajero')


class CrearVentaView(APIView):
    def post(self, request):
        serializer = CrearVentaSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            venta = serializer.create_venta(usuario=request.user)
            return Response(VentaSerializer(venta).data, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({'detail': str(e)}, status=status.HTTP_400_BAD_REQUEST)


class AnularVentaView(APIView):
    def patch(self, request, pk):
        try:
            venta = Venta.objects.get(pk=pk)
            if venta.estado == Venta.ANULADA:
                return Response({'detail': 'Ya está anulada'}, status=status.HTTP_400_BAD_REQUEST)
            venta.estado = Venta.ANULADA
            venta.save()
            return Response(VentaSerializer(venta).data)
        except Venta.DoesNotExist:
            return Response({'detail': 'No encontrada'}, status=status.HTTP_404_NOT_FOUND)
from apps.clientes.models import Cliente

class ReclamarSelloView(APIView):
    permission_classes = [AllowAny]
    def post(self, request):
        token = request.data.get('token')
        cliente_id = request.data.get('cliente_id')
        
        if not token or not cliente_id:
            return Response({'detail': 'Token y Cliente ID requeridos'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            venta = Venta.objects.get(claim_token=token)
            
            if venta.sello_reclamado:
                return Response({'detail': 'Este sello ya fue reclamado'}, status=status.HTTP_400_BAD_REQUEST)
            
            try:
                cliente = Cliente.objects.get(id=cliente_id)
            except Cliente.DoesNotExist:
                return Response({'detail': 'Cliente no encontrado'}, status=status.HTTP_404_NOT_FOUND)
            
            # Sumar sello
            if cliente.sellos < 7:
                cliente.sellos += 1
                cliente.save()
            
            venta.sello_reclamado = True
            venta.save()
            
            return Response({
                'detail': '¡Sello reclamado con éxito!',
                'cliente_nombre': cliente.nombre,
                'sellos_actuales': cliente.sellos,
                'proximo_gratis': cliente.sellos >= 7
            })
            
        except Venta.DoesNotExist:
            return Response({'detail': 'Token de venta inválido'}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({'detail': str(e)}, status=status.HTTP_400_BAD_REQUEST)
