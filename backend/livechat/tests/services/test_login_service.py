import pytest
from unittest.mock import patch, MagicMock
from datetime import timedelta
from livechat.services.user_service import UserService

class TestLoginService:
    @patch('livechat.models.models.User.objects.get')
    @patch('livechat.services.password_service.PasswordService.verify')
    @patch('livechat.services.jwt_service.JWTService.generate_token')
    def test_login_success(self, mock_jwt, mock_password, mock_user_get):
        """
        Dado: Um usuário válido e senha correta
        Quando: Chamamos o método POST /chat/user/login/
        Então: Deve retornar o dicionário com dados e o token
        """

        # 1. Mock do Usuário (O que o banco retornaria)
        fake_user = MagicMock()
        fake_user.name = "Mateus"
        fake_user.email = "mat@gmail.com"
        fake_user.password = "hash_do_banco"
        mock_user_get.return_value = fake_user

        # 2. Mock da Verificação de Senha (Sempre True para este teste)
        mock_password.return_value = True

        # 3. Mock do Token
        mock_jwt.side_effect = ["token_access", "token_refresh"]

        # Execução
        result = UserService.login(email="mat@gmail.com", password="123")

        # Asserts
        assert result["name"] == "Mateus"
        assert result["access"] == "token_access"
        assert result["refresh"] == "token_refresh"
        
        # Garante que gerou o token de acesso (primeira chamada)
        mock_jwt.assert_any_call({
            "name": "Mateus",
            "email": "mat@gmail.com",''
            "type": "access"
        }, expires_delta=timedelta(minutes=15))

    @patch('livechat.models.models.User.objects.get')
    @patch('livechat.services.password_service.PasswordService.verify')
    def test_login_invalid_password(self, mock_password, mock_user_get):
        """
        Dado: Um usuário que existe no banco
        Quando: Chamamos o método POST /chat/user/login/ e a senha fornecida não bate com o hash (PasswordService retorna False)
        Então: Deve levantar uma Exception com a mensagem "Senha inválida"
        """
        # 1. Simula que o usuário foi encontrado
        fake_user = MagicMock()
        fake_user.password = "hash_qualquer"
        mock_user_get.return_value = fake_user

        # 2. Simula que a verificação de senha FALHOU (Retorna False)
        mock_password.return_value = False

        # Verificamos se o service levanta a Exception esperada
        with pytest.raises(Exception) as excinfo:
            UserService.login(email="mat@gmail.com", password="senha_errada")

        # Verifica se a mensagem da exceção é a que você definiu no código
        assert str(excinfo.value) == "Senha inválida"
        
        # Garante que a verificação de senha foi chamada
        mock_password.assert_called_once()