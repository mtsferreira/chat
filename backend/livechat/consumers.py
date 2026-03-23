from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from livechat.services.chat_service import ChatService
import json

from .tasks import notify_user_task


class ChatConsumer(AsyncWebsocketConsumer):

    async def connect(self):
        self.room_name = self.scope["url_route"]["kwargs"]["room_name"]
        self.room_group_name = f"chat_{self.room_name}"

        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

        await self.accept()


    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )


    async def receive(self, text_data):
        data = json.loads(text_data)
        message = data["message"]
        sender_id = data["sender_id"]

       # SALVAR NO BANCO
        await self.save_chat_message(sender_id, self.room_group_name, message)

        # ENVIAR PARA O CHAT ATUAL (Tempo real)
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                "type": "chat_message",
                "message": message,
                "sender_id": sender_id,
            }
        )

        # 2. DISPARAR PARA O RABBITMQ
        # O .delay() cria a tarefa no RabbitMQ de forma quase instantânea.
        # Ele não espera os 2 segundos do 'sleep' que você colocou na task.
        notify_user_task.delay(sender_id, self.room_group_name, message)

    async def chat_message(self, event):
        # Envia a mensagem real para o WebSocket do navegador
        await self.send(text_data=json.dumps({
            "message": event["message"],
            "sender_id": event["sender_id"],
        }))

    @database_sync_to_async
    def save_chat_message(self, sender_id, room_name, message):
        return ChatService.save_message(sender_id, room_name, message)


class NotificationConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.user_id = self.scope["url_route"]["kwargs"]["user_id"]
        self.group_name = f"user_{self.user_id}_notifications"

        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def send_notification(self, event):
        await self.send(text_data=json.dumps({
            "type": "notification",
            "message": event["message"],
            "content": event["content"],
            "room_name": event.get("room_name"),
            "sender_id": event.get("sender_id")
        }))