from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from livechat.services.user_service import UserService
from livechat.services.jwt_service import JWTService
from livechat.serializer.user_serializer import UserSerializer

class LogoutView(APIView):
    def post(self, request):
        response = Response({"message": "Logout realizado com sucesso."}, status=status.HTTP_200_OK)
        response.delete_cookie("access_token", samesite="Lax")
        response.delete_cookie("refresh_token", samesite="Lax")
        return response

class LoginView(APIView):
	def post(self, request):
		email = request.data.get("email")
		password = request.data.get("password")
		
		try:
			auth_login = UserService.login(email, password)
			
			response = Response({
				"message": "Login realizado com sucesso",
			}, status=status.HTTP_200_OK)

			# Cookie do Access Token (15 minutos)
			response.set_cookie(
				key='access_token', 
				value=auth_login['access'], 
				max_age=900, # 15 min em segundos
				httponly=True, 
				secure=False,
				samesite='Lax'
			)

			# Cookie do Refresh Token (1 hora)
			response.set_cookie(
				key='refresh_token', 
				value=auth_login['refresh'], 
				max_age=3600, # 1 hora em segundos
				httponly=True, 
				secure=False, 
				samesite='Lax'
			)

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

	def patch(self, request, pk=None):	
		user_id = pk
		if not user_id:
			return Response({"error": "O ID do usuário na URL é obrigatório."}, status=status.HTTP_400_BAD_REQUEST)
		name = request.data.get("name")
		email = request.data.get("email")
		password = request.data.get("password")
		avatar = request.FILES.get("avatar")
		
		try:
			updated_user = UserService.update_user(
				user_id=user_id,
				name=name if name else None,
				email=email if email else None,
				password=password if password else None,
				avatar=avatar if avatar else None
			)
			serializer = UserSerializer(updated_user)
			return Response(serializer.data, status=status.HTTP_200_OK)
			
		except ValueError as ve:
			return Response({"error": str(ve)}, status=status.HTTP_400_BAD_REQUEST)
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
			return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
		

class UsersView(APIView):
	def get(self, request):
		try:
			users = UserService.list_users()
			serializer = UserSerializer(users, many=True)
			return Response(serializer.data, status=status.HTTP_200_OK)
		except Exception as e:
			return Response({"error": "Erro ao listar usuários.", "details": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class RefreshTokenView(APIView):
    def post(self, request):
        refresh_token = request.COOKIES.get('refresh_token')

        if not refresh_token:
            return Response(
                {"error": "Refresh token ausente.", "code": "refresh_expired"},
                status=status.HTTP_401_UNAUTHORIZED
            )

        try:
            new_access_token = UserService.refresh_access_token(refresh_token)

            response = Response({"message": "Token renovado com sucesso."}, status=status.HTTP_200_OK)
            response.set_cookie(
                key='access_token',
                value=new_access_token,
                max_age=900, # 15 minutos
                httponly=True,
                secure=False,
                samesite='Lax'
            )

            return response

        except Exception as e:
            # Refresh token inválido ou expirado -> desloga o usuário
            return Response(
                {"error": str(e), "code": "refresh_expired"},
                status=status.HTTP_401_UNAUTHORIZED
            )