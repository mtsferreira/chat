from livechat.models import Message, User

class ChatService:
    @staticmethod
    def save_message(sender_id, room_name, content):
        try:
            user = User.objects.get(id=sender_id)
            Message.objects.create(
                sender=user,
                room_name=room_name,
                content=content
            )
            return True
        except Exception:
            return False

    @staticmethod
    def get_messages_by_room(room_name):
        return Message.objects.filter(room_name=room_name)