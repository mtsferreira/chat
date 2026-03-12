import pytest
from livechat.tests.factories import UserFactory
from livechat.services.user_service import UserService

@pytest.mark.django_db
class TestUserService:
    def test_list_users_success(self):
        """
        Dado: 2 usuários no banco
        Quando: Chamamos o Service list_users
        Então: Retorna um QuerySet com 2 objetos User
        """
		
        UserFactory.create(name="mateus", email="mat@gmail.com")
        UserFactory.create(name="tiago", email="tiago@gmail.com")

        response = UserService.list_users()

        assert len(response) == 2
        
        names = [user.name for user in response]
        
        assert "mateus" in names
        assert "tiago" in names