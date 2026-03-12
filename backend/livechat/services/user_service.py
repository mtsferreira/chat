from ..services.jwt_service import JWTService
from livechat.models.models import User
from datetime import timedelta
from livechat.services.password_service import PasswordService
from rest_framework.exceptions import NotFound, AuthenticationFailed


class UserService:

	@staticmethod
	def login(email, password):
		try:
			user = User.objects.get(email=email)
		except User.DoesNotExist:
			raise Exception("Usuário não encontrado.")

		is_valid = PasswordService.verify(password, user.password)

		if not is_valid:
			raise Exception("Senha inválida")

		access_payload = {
			"name": user.name,
			"email": user.email,
			"type": "access"
		}

		refresh_payload = {
			"email": user.email,
			"type": "refresh"
		}

		access_token = JWTService.generate_token(access_payload, expires_delta=timedelta(minutes=5))
		refresh_token = JWTService.generate_token(refresh_payload, expires_delta=timedelta(hours=1))

		return {
			"name": user.name,
			"email": user.email,
			"access": access_token,
			"refresh": refresh_token
		}

	@staticmethod
	def create_user(name, email, password, avatar=None):
		if not name or not email or not password:
			raise ValueError("Nome, e-mail e senha são obrigatórios.")	
			
		if User.objects.filter(email=email).exists():
			raise ValueError("Usuário já existe.")

		try:
			hashed_password = PasswordService.encode(password)

			User.objects.create(
				name=name,
				email=email,
				password=hashed_password,
				avatar=avatar
			)

			return True
		except Exception:
			raise Exception("Erro ao criar usuário.")
			
	@staticmethod
	def update_user(user_id, name=None, email=None, password=None, avatar=None):
		try:
			user = User.objects.get(id=user_id)
		except User.DoesNotExist:
			raise Exception("Usuário não encontrado.")

		if email and email != user.email:
			if User.objects.filter(email=email).exists():
				raise ValueError("Este e-mail já está em uso.")
			user.email = email

		if name:
			user.name = name
			
		if password:
			user.password = PasswordService.encode(password)
			
		if avatar:
			user.avatar = avatar

		user.save()
		return user
		
	@staticmethod
	def get_user(email: str, password: str):
		try:
			user = User.objects.get(email=email)
		except User.DoesNotExist:
			raise NotFound("Usuário não encontrado.")

		if not PasswordService.verify(password, user.password):
			raise AuthenticationFailed("Senha inválida.")

		return user

	@staticmethod
	def list_users():
		return User.objects.all()

	@staticmethod
	def refresh_access_token(refresh_token):
		if not refresh_token:
			raise Exception("Refresh token ausente.")

		# Valida o token usando o seu JWTService
		decoded = JWTService.decode_token(refresh_token)

		if not decoded['success'] or decoded['payload'].get('type') != 'refresh':
			raise Exception("Refresh token inválido ou expirado.")

		# Busca o usuário pelo email que está no payload do refresh
		email = decoded['payload'].get('email')
		try:
			user = User.objects.get(email=email)
		except User.DoesNotExist:
			raise Exception("Usuário não encontrado.")

		# Gera APENAS um novo Access Token
		access_payload = {
			"name": user.name,
			"email": user.email,
			"type": "access"
		}
		
		new_access_token = JWTService.generate_token(access_payload, expires_delta=timedelta(minutes=15))

		return new_access_token