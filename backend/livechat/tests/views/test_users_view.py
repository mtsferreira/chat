import pytest
from rest_framework.test import APIClient
from rest_framework import status
from unittest.mock import patch

@pytest.mark.django_db
class TestUsersView:
	@patch('livechat.views.user_view.UserService.list_users')
	def test_list_users_returned(self, mock_users):
		"""
        Dado: Usuários retornados
        Quando: fazemos GET /chat/users/
        Então: retorna 200 + lista de usuários
        """
		mock_users.return_value = []

		client = APIClient()
		response = client.get('/chat/users/')

		mock_users.assert_called_once()

		assert response.status_code == status.HTTP_200_OK

