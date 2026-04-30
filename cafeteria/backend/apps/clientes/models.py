from django.conf import settings
import uuid
from django.db import models

class Cliente(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, null=True, blank=True, related_name='cliente_profile')
    nombre = models.CharField(max_length=150)
    telefono = models.CharField(max_length=20, blank=True, null=True)
    email = models.EmailField(blank=True, null=True)
    sellos = models.IntegerField(default=0)
    fecha_registro = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'{self.nombre} ({self.sellos} sellos)'

    class Meta:
        verbose_name = 'Cliente'
        verbose_name_plural = 'Clientes'
        ordering = ['-fecha_registro']
from django.utils import timezone

class SelloToken(models.Model):
    token = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    sucursal = models.ForeignKey('sucursales.Sucursal', on_delete=models.CASCADE, related_name='sello_tokens', null=True, blank=True)
    cliente = models.ForeignKey(Cliente, on_delete=models.SET_NULL, null=True, blank=True, related_name='tokens_reclamados')
    usado = models.BooleanField(default=False)
    fecha_creacion = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Token {self.token} - {"Usado" if self.usado else "Disponible"}'
