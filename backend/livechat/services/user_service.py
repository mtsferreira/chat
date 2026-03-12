from ..services.jwt_service import JWTService
from livechat.models.models import User
from livechat.services.password_service import PasswordService
from rest_framework.exceptions import NotFound, AuthenticationFailed


class UserService:

    @staticmethod
    def login(email, password):
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            raise NotFound("Usuário não encontrado.")

        is_valid = PasswordService.verify(password, user.password)

        if not is_valid:
            raise Exception("Senha inválida")

        payload = {
			"name": user.name,
			"email": user.email
		}

        token = JWTService.generate_token(payload)

        login_result = {
            "name": user.name,
			"email": user.email,
            "token": token
        }

        return login_result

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