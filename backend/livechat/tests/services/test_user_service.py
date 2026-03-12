import pytest
from unittest.mock import patch
from livechat.tests.factories import UserFactory
from livechat.services.user_service import UserService

@pytest.mark.django_db
class TestUserService:
	@patch('livechat.services.user_service.PasswordService.verify')
	def test_get_user_success(self, mock_verify):
		"""
		Dado: Email e senha de um usuário válido
		Quando: Chamamos o Service get_user
		Então: Retorna o objeto do usuário corretamente
		"""
	   
		mock_verify.return_value = True
		
		UserFactory.create(id=1, name='mat', email='mat@gmail.com')

		# --- ACT ---
		result = UserService.get_user(email='mat@gmail.com', password='valid_password')

		
		assert result.id == 1
		assert result.name == "mat"
		assert result.email == "mat@gmail.com"

		mock_verify.assert_called_once()

	@patch('livechat.services.user_service.PasswordService.verify')
	def test_get_user_invalid_password(self, mock_verify):
		"""
		Dado: Email e senha inválida de um usuário válido
		Quando: Chamamos o Service get_user
		Então: Retorna erro de senha inválida
		"""
		mock_verify.return_value = False

		UserFactory.create(name='mat', email='mat@gmail.com')

		# 2. ACT & ASSERT: "Eu espero que o código abaixo dê erro"
		with pytest.raises(Exception) as excinfo:
			UserService.get_user(email='mat@gmail.com', password='123')

		assert "Senha inválida." in str(excinfo.value)

	@patch('livechat.services.user_service.User.objects.create')
	@patch('livechat.services.user_service.PasswordService.encode')
	def test_create_user_success(self, mock_encode, mock_create):
		"""
		Dado: Nome, Email e senha válidos
		Quando: Chamamos o Service create_user
		Então: O usuário é criado com a senha criptografada e retorna True
		"""
		
		mock_encode.return_value = "senha_criptografada_123"
		
		
		payload = {
			"name": "Mateus",
			"email": "mateus@email.com",
			"password": "senha_real"
		}

		result = UserService.create_user(
			name=payload["name"], 
			email=payload["email"], 
			password=payload["password"]
		)
		
		assert result is True
		mock_encode.assert_called_once_with("senha_real")
		mock_create.assert_called_once_with(
			name="Mateus",
			email="mateus@email.com",
			password="senha_criptografada_123",
			avatar=None
		)

	@patch('livechat.services.user_service.User.objects.create')
	def test_create_user_missing_name_fail(self, mock_create):
		"""
		Dado: Nome ausente (campo obrigatório)
		Quando: Chamamos o Service create_user
		Então: Deve lançar ValueError e NÃO tentar criar no banco
		"""
		
		name = ""
		email = "mat@email.com"
		password = "123"

		with pytest.raises(ValueError) as excinfo:
			UserService.create_user(name=name, email=email, password=password)
		
		assert "são obrigatórios" in str(excinfo.value)
		mock_create.assert_not_called()

	@patch('livechat.services.user_service.PasswordService.encode')
	def test_update_user_success(self, mock_encode):
		"""
		Dado: Dados de atualização válidos para um usuário existente
		Quando: Chamamos o Service update_user
		Então: O usuário é atualizado e retornado
		"""
		user = UserFactory.create(id=1, name='old', email='old@gmail.com')
		mock_encode.return_value = "nova_senha_hash"

		result = UserService.update_user(
			user_id=1,
			name="new name",
			email="new@gmail.com",
			password="new_password"
		)

		assert result.name == "new name"
		assert result.email == "new@gmail.com"
		assert result.password == "nova_senha_hash"
		
		user.refresh_from_db()
		assert user.name == "new name"
		assert user.email == "new@gmail.com"
		assert user.password == "nova_senha_hash"
		
		mock_encode.assert_called_once_with("new_password")