import pytest
import jwt
from rest_framework.test import APIClient
from rest_framework import status
from unittest.mock import patch
from livechat.tests.factories import UserFactory

class TestLoginView:
    @patch('livechat.views.user_view.UserService.login')
    def test_login_success_with_cookie(self, mock_login):
        """
        Dado: Credenciais válidas
        Quando: fazemos POST /chat/user/login/
        Então: retorna 200 + seta cookie jwt com max_age correto e valores válidos
        """
        payload_enviado = {
            "email": "teste@email.com",
            "password": "senha_segura"
        }

        # JWT fake
        token_jwt = jwt.encode({"email": payload_enviado["email"], "name": "Teste"}, "secret_key", algorithm="HS256")
        
        # Mock para o service retornar esse token que nós mesmos geramos
        mock_login.return_value = {'token': token_jwt}
        
        client = APIClient()

        response = client.post('/chat/user/login/', payload_enviado, format='json')

        assert response.status_code == status.HTTP_200_OK
        assert 'jwt' in response.cookies
        cookie = response.cookies['jwt']
        assert cookie.value == token_jwt
        assert cookie['httponly'] is True
        assert cookie['samesite'] == 'Lax'
        assert cookie['max-age'] == 3600
        token_extraido = cookie.value
        token_decodificado = jwt.decode(token_extraido, options={"verify_signature": False})
        assert token_decodificado["email"] == payload_enviado["email"]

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