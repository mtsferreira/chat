from rest_framework.test import APIClient
from rest_framework import status
from unittest.mock import patch

class TestRefreshView:
    @patch('livechat.views.user_view.UserService.refresh_access_token')
    def test_refresh_token_success(self, mock_refresh):
        mock_refresh.return_value = "novo_access_token_fake"

        # Use o APIClient padrão
        client = APIClient()
        
        # Garante que não trave em redirecionamentos ou CSRF
        client.cookies['refresh_token'] = 'token_refresh_valido'

        # ACT - Verifique se a URL termina com / ou não conforme seu urls.py
        response = client.post('/chat/user/refresh/', format='json')

        # Se o erro 'AttributeError' aparecer aqui, é porque o status não é 200.
        # Vamos checar o status primeiro:
        assert response.status_code == status.HTTP_200_OK
        
        # Só acessamos .data ou cookies se o status for o que esperamos
        assert response.cookies['access_token'].value == "novo_access_token_fake"