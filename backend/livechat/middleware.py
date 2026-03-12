from django.http import JsonResponse
from .services.jwt_service import JWTService

class JWTTokenMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # 1. Lista de caminhos que NÃO precisam de validação (ex: login e cadastro)
        # Se não colocar isso, você não consegue logar porque não tem cookie ainda!
        path_whitelist = ['/chat/user/login/', '/chat/user/', '/chat/users/', '/chat/user/refresh/']
        
        if request.path in path_whitelist:
            return self.get_response(request)

        # 2. Pega o cookie
        token = request.COOKIES.get('access_token')

        if not token:
            return JsonResponse({'error': 'Credenciais inválidas'}, status=403)

        # 3. Valida se está expirado ou inválido usando seu Service
        result = JWTService.decode_token(token)
        
        if not result['success']:
            return JsonResponse({'error': f'Acesso negado: {result["message"]}'}, status=403)

        # Se deu tudo certo, segue para a View
        return self.get_response(request)