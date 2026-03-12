from rest_framework.test import APIClient
from rest_framework import status
from unittest.mock import patch
from unittest.mock import MagicMock

class TestUserView:
	@patch('livechat.views.user_view.UserService.get_user')
	def test_get_single_user(self, mock_user):
		"""
		Dado: Credenciais válidas
		Quando: fazemos GET /chat/user/?email=...&password=...
		Então: retorna 200 + dados do usuário
		"""
		mock_avatar = MagicMock()
		mock_avatar.url = '/media/avatars/matiutiu.png'
		mock_avatar.__str__.return_value = 'avatars/matiutiu.png'

		mock_user.return_value = {
			'id': 1, 
			'email': 'teste@email.com', 
			'name': 'Teste', 
			'created_at': '2023-01-01T00:00:00Z', 
			'avatar': mock_avatar
		}

		client = APIClient()
		response = client.get('/chat/user/?email=teste@email.com&password=senha_segura')

		assert response.status_code == status.HTTP_200_OK
		assert '/media/avatars/matiutiu.png' in response.data['avatar']
		assert response.data == {
			'id': 1, 
			'email': 'teste@email.com', 
			'name': 'Teste', 
			'created_at': '2023-01-01T00:00:00Z', 
			'avatar': '/media/avatars/matiutiu.png'
		}

	@patch('livechat.views.user_view.UserService.get_user')
	def test_get_single_user_not_found(self, mock_user):
		"""
		Dado: Credenciais inválidas
		Quando: fazemos GET /chat/user/?email=...&password=...
		Então: retorna 400 + mensagem de usuário não encontrado
		"""
		# Simulamos a exceção que o Service dispararia
		mock_user.side_effect = Exception("Senha inválida.")

		client = APIClient()
		response = client.get('/chat/user/?email=teste@email.com&password=123')

		assert response.status_code == status.HTTP_400_BAD_REQUEST
		assert response.data == {"error": "Senha inválida."}

	@patch('livechat.views.user_view.UserService.create_user')
	def test_create_user(self,mock_create):
		"""
		Dado: Dados de criação do usuário
		Quando: fazemos POST /chat/user/
		Então: retorna 201 + mensagem de usuário criado com sucesso
		"""
		mock_create.return_value = {"message": "Usuário criado com sucesso."}

		client = APIClient()
		
		# 2. Simulamos o Cookie JWT que é enviado pelo usuário
		client.cookies['jwt'] = 'token_fake_assinatura_valida'

		payload = {
			"name": "Mateus Fake",
			"email": "fake@gmail.com",
			"password": "123"
		}

		response = client.post('/chat/user/', payload, format='multipart')

		assert response.status_code == status.HTTP_201_CREATED
		assert response.data['message'] == "Usuário criado com sucesso."
		
		mock_create.assert_called_once()

	@patch('livechat.views.user_view.UserService.create_user')
	def teste_create_user_with_email_duplicated(self,mock_create):
		"""
		Dado: Dados de criação do usuário com email que já existe
		Quando: fazemos POST /chat/user/
		Então: retorna 400 + mensagem de usuário duplicado
		"""
		mock_create.side_effect = Exception("Usuário duplicado.")

		client = APIClient()
		client.cookies['jwt'] = 'token_fake_assinatura_valida'

		payload = {
			"name": "Mateus Fake",
			"email": "fake@gmail.com",
			"password": "123"
		}

		response = client.post('/chat/user/', payload, format='multipart')

		assert response.status_code == status.HTTP_400_BAD_REQUEST
		assert response.data == {"error": "Usuário duplicado."}
		
		mock_create.assert_called_once()

	@patch('livechat.views.user_view.UserService.create_user')
	def teste_create_user_with_invalid_data(self,mock_create):
		"""
		Dado: Dados de criação sem mandar email
		Quando: fazemos POST /chat/user/
		Então: retorna 400 + mensagem de dados inválidos
		"""
		mock_create.side_effect = Exception("Dados inválidos.")

		client = APIClient()
		client.cookies['jwt'] = 'token_fake_assinatura_valida'

		payload = {
			"name": "Mateus Fake",
			"password": "123"
		}

		response = client.post('/chat/user/', payload, format='multipart')

		assert response.status_code == status.HTTP_400_BAD_REQUEST
		assert response.data == {"error": "Dados inválidos."}
		
		mock_create.assert_called_once()

	@patch('livechat.views.user_view.JWTService.decode_token')
	@patch('livechat.views.user_view.UserService.update_user')
	def test_update_user_success(self, mock_update, mock_decode):
		"""
		Dado: Token válido, ID do usuário e novos dados
		Quando: fazemos PATCH /chat/user/
		Então: retorna 200 + dados atualizados
		"""
		mock_decode.return_value = {'success': True, 'payload': {'email': 'old@email.com'}}
		
		mock_user = MagicMock()
		mock_user.id = 1
		mock_user.name = "Novo Nome"
		mock_user.email = "novo@email.com"
		mock_user.created_at = "2023-01-01T00:00:00Z"
		mock_user.avatar = None
		mock_update.return_value = mock_user

		client = APIClient()
		client.cookies['access_token'] = 'token_auth'

		payload = {
			"name": "Novo Nome",
			"email": "novo@email.com"
		}

		response = client.patch('/chat/user/1/', payload, format='multipart')

		assert response.status_code == status.HTTP_200_OK
		assert response.data['name'] == "Novo Nome"
		# Note que payload de multipart parseia inteiros como string
		mock_update.assert_called_once_with(user_id=1, name='Novo Nome', email='novo@email.com', password=None, avatar=None)