from blog.models.models import User
from blog.services.password_service import PasswordService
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

        return user

    @staticmethod
    def create_user(name, email, password, avatar=None):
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