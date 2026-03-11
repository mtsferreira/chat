from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from livechat.services.user_service import UserService
from livechat.serializer.user_serializer import UserSerializer


class LoginView(APIView):
    def post(self, request):
        email = request.data.get("email")
        password = request.data.get("password")
        try:
            auth_login = UserService.login(email, password)
            response = Response({}, status=status.HTTP_200_OK)

            max_age = 3600

            response.set_cookie( key='jwt', value=auth_login['token'], max_age=max_age, httponly=True, secure=False, samesite='Lax')

            return response
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_401_UNAUTHORIZED)


class UserView(APIView):
    def post(self, request):
        name = request.data.get("name")
        email = request.data.get("email")
        password = request.data.get("password")
        avatar = request.FILES.get("avatar")

        try:
            UserService.create_user(name, email, password, avatar)

            return Response({"message": "Usuário criado com sucesso."}, status=status.HTTP_201_CREATED)
        
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)


    def get(self, request):
        email = request.query_params.get("email")
        password = request.query_params.get("password")

        try:
            user = UserService.get_user(email, password)
            serializer = UserSerializer(user)
			
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_404_NOT_FOUND)
        

class UsersView(APIView):

    def get(self, request):
        try:
            users = UserService.list_users()
            serializer = UserSerializer(users, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"error": "Erro ao listar usuários.", "details": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)