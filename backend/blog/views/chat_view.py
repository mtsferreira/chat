
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from blog.services.chat_service import ChatService

class ChatHistoryView(APIView):
    def get(self, request, room_name):
        messages = ChatService.get_messages_by_room(room_name)
        data = []	
        for msg in messages:
            data.append({
                "message": msg.content,
                "sender_id": msg.sender.id,
                "timestamp": msg.timestamp
            })
        return Response(data, status=status.HTTP_200_OK)


# blog/views.py

class ChatHistoryView(APIView):
    def get(self, request, room_name):
        try:
            # Busca as mensagens via Service
            messages = ChatService.get_messages_by_room(room_name)
            
            # Formata a resposta para o frontend
            data = [
                {
                    "message": msg.content,
                    "sender_id": msg.sender.id,
                }
                for msg in messages
            ]
            
            return Response(data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)