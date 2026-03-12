import pytest
import jwt
from rest_framework.test import APIClient
from rest_framework import status
from unittest.mock import patch
from livechat.tests.factories import UserFactory

class TestLoginView:
    @patch('livechat.views.user_view.UserService.login')
    def test_login_success_with_cookies(self, mock_login):
        """
        Dado: Credenciais válidas
        Quando: fazemos POST /chat/user/login/
        Então: retorna 200 + seta cookies access_token e refresh_token
        """
        payload_enviado = {
            "email": "teste@email.com",
            "password": "senha_segura"
        }

        # Criamos o novo formato de retorno do Service (Access e Refresh)
        access_jwt = jwt.encode({"email": "teste@email.com", "type": "access"}, "secret", algorithm="HS256")
        refresh_jwt = jwt.encode({"email": "teste@email.com", "type": "refresh"}, "secret", algorithm="HS256")
        
        # Ajustado para o novo retorno do UserService.login
        mock_login.return_value = {
            'name': 'Teste',
            'email': 'teste@email.com',
            'access': access_jwt,
            'refresh': refresh_jwt
        }
        
        client = APIClient()
        response = client.post('/chat/user/login/', payload_enviado, format='json')

        assert response.status_code == status.HTTP_200_OK
        
        # Validando o Access Token
        assert 'access_token' in response.cookies
        access_cookie = response.cookies['access_token']
        assert access_cookie.value == access_jwt
        assert access_cookie['max-age'] == 900 # 15 min
        
        # Validando o Refresh Token
        assert 'refresh_token' in response.cookies
        refresh_cookie = response.cookies['refresh_token']
        assert refresh_cookie.value == refresh_jwt
        assert refresh_cookie['max-age'] == 3600 # 7 dias
        assert refresh_cookie['httponly'] is True

    @pytest.mark.django_db
    def test_login_wrong_password(self):
        """
        Dado: Um usuário cadastrado via Factory
        Quando: Tentamos login com a senha incorreta
        Então: Retorna 401 Unauthorized
        """
        # Criamos o usuário com uma senha específica
        senha_real = "senha-correta-123"
        user = UserFactory(password=senha_real)

        payload_enviado = {
            "email": user.email,
            "password": "senha-errada-total" # Senha propositalmente errada
        }

        client = APIClient()

        response = client.post("/chat/user/login/", payload_enviado, format='json')

        assert response.status_code == status.HTTP_401_UNAUTHORIZED