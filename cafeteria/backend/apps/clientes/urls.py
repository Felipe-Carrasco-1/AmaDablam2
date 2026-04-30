from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    ClienteViewSet, GenerarTokenView, ReclamarSelloStandaloneView, 
    CrearClienteAnonimoView, DetalleClientePublicoView, CheckTokenView
)

router = DefaultRouter()
router.register(r'', ClienteViewSet, basename='cliente')

urlpatterns = [
    path('generar-token/', GenerarTokenView.as_view(), name='generar-token'),
    path('reclamar-sello/', ReclamarSelloStandaloneView.as_view(), name='reclamar-sello'),
    path('check-token/<uuid:token_uuid>/', CheckTokenView.as_view(), name='check-token'),
    path('crear-anonimo/', CrearClienteAnonimoView.as_view(), name='crear-anonimo'),
    path('publico/<uuid:pk>/', DetalleClientePublicoView.as_view(), name='detalle-publico'),
    path('', include(router.urls)),
]
