# c:\Users\User\Desktop\RPG_com_IA\authentication\urls.py
from django.urls import path
from . import views

urlpatterns = [
    path('register/', views.register_user, name='register'),
    path('login/', views.login_user, name='login'),
    path('logout/', views.logout_user, name='logout'),
    path('status/', views.check_auth_status, name='status'), # Nova URL para verificar status de autenticação
]
