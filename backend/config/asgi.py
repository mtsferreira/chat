import os
from django.core.asgi import get_asgi_application
from channels.routing import ProtocolTypeRouter, URLRouter
from django.urls import path

# Importe os seus consumers
from livechat.consumers import ChatConsumer, NotificationConsumer 

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

django_asgi_app = get_asgi_application()

application = ProtocolTypeRouter({
    "http": django_asgi_app,
    "websocket": URLRouter([
        path("ws/chat/<str:room_name>/", ChatConsumer.as_asgi()),
        path("ws/notifications/<str:user_id>/", NotificationConsumer.as_asgi()), # Nova rota com user_id
    ]),
})