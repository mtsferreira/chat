import factory
from livechat.models.models import User # Use o caminho real do seu model

class UserFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = User

    name = factory.Faker('name')
    email = factory.Faker('email')
    password = factory.LazyFunction(lambda: "senha_padrao_123")
    avatar = None