from django.urls import path
from .views import VentaListView, VentaDetailView, CrearVentaView, AnularVentaView, ReclamarSelloView

urlpatterns = [
    path('', VentaListView.as_view(), name='venta-list'),
    path('crear/', CrearVentaView.as_view(), name='venta-crear'),
    path('reclamar-sello/', ReclamarSelloView.as_view(), name='venta-reclamar-sello'),
    path('<int:pk>/', VentaDetailView.as_view(), name='venta-detail'),
    path('<int:pk>/anular/', AnularVentaView.as_view(), name='venta-anular'),
]
