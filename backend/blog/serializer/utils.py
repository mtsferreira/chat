from rest_framework import serializers

class DynamicFieldsModelSerializer(serializers.ModelSerializer):
    """
    Um ModelSerializer que aceita um argumento adicional `fields`
    que controla quais campos devem ser exibidos.
    """

    def __init__(self, *args, **kwargs):
        # Não passa o argumento 'fields' para a superclasse
        fields = kwargs.pop('fields', None)

        super().__init__(*args, **kwargs)

        if fields is not None:
            # Remove campos que não foram especificados no argumento `fields`
            allowed = set(fields)
            existing = set(self.fields)
            for field_name in existing - allowed:
                self.fields.pop(field_name)