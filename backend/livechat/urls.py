from django.urls import path
from .views.user_view import *
from .views.chat_view import *

urlpatterns = [
    path('user/login/', LoginView.as_view(), name='user-view'),
    path('user/', UserView.as_view(), name='user-view'),
    path('users/', UsersView.as_view(), name='user-view'),
    path('user/refresh/', RefreshTokenView.as_view(), name='refresh-token'),
	path('history/<str:room_name>/', ChatHistoryView.as_view(), name='chat-history'),
]