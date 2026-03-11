from livechat.models import User
from .utils import DynamicFieldsModelSerializer


class UserSerializer(DynamicFieldsModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'name', 'email', 'created_at', 'avatar']
