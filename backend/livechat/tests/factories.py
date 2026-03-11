import factory
from django.contrib.auth import get_user_model

User = get_user_model()

class UserFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = User

    # Faker gera dados aleatórios realistas a cada chamada
    email = factory.Faker('email')
    first_name = factory.Faker('first_name')
    
    # Define uma senha padrão, mas permite sobrescrever
    @factory.post_generation
    def password(self, create, extracted, **kwargs):
        password = extracted or "senha_padrao_123"
        self.set_password(password)