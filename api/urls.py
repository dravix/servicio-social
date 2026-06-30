from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    CustomTokenObtainPairView,
    RegisterView,
    MeView,
    ActivacionView,
    UsuarioListView,
    UsuarioDetailView,
    ProgramaListView,
    ProgramaDetailView,
    ActividadListView,
    ActividadValidarView,
)

urlpatterns = [
    # Auth
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/me/', MeView.as_view(), name='me'),
    path('auth/activate/', ActivacionView.as_view(), name='activate'),

    # Usuarios (coordinador only)
    path('usuarios/', UsuarioListView.as_view(), name='usuario-list'),
    path('usuarios/<int:pk>/', UsuarioDetailView.as_view(), name='usuario-detail'),

    # Programas
    path('programas/', ProgramaListView.as_view(), name='programa-list'),
    path('programas/<str:folio>/', ProgramaDetailView.as_view(), name='programa-detail'),

    # Actividades
    path('actividades/', ActividadListView.as_view(), name='actividad-list'),
    path('actividades/<int:pk>/validar/', ActividadValidarView.as_view(), name='actividad-validar'),
]
