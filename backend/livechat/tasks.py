# livechat/tasks.py
from celery import shared_task
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync

@shared_task
def notify_user_task(sender_id, room_name, content):
    parts = room_name.split('_')
    user_ids = [int(p) for p in parts if p.isdigit()]
    recipients = [uid for uid in user_ids if uid != int(sender_id)]

    if recipients:
        channel_layer = get_channel_layer()
        for recipient_id in recipients:
            # Envia para um grupo específico do usuário (ex: user_12)
            async_to_sync(channel_layer.group_send)(
                f"user_{recipient_id}_notifications", 
                {
                    "type": "send_notification", # Nome da função no Consumer
                    "message": f"Nova mensagem",
                    "content": content,
                    "room_name": room_name,
                    "sender_id": sender_id
                }
            )