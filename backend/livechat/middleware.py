from django.http import JsonResponse
from .services.jwt_service import JWTService

class JWTTokenMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # 1. Lista de caminhos que NÃO precisam de validação (ex: login, cadastro e refresh)
        path_whitelist = ['/chat/user/login/', '/chat/user/logout/', '/chat/user/', '/chat/users/', '/chat/user/refresh/']
        
        if request.path in path_whitelist:
            return self.get_response(request)

        # 2. Pega o access_token do cookie
        token = request.COOKIES.get('access_token')

        if not token:
            # 401 = não autenticado (sem credenciais)
            return JsonResponse({'error': 'Token ausente. Faça login.'}, status=401)

        # 3. Valida o token
        result = JWTService.decode_token(token)
        
        if not result['success']:
            # 401 = token inválido ou expirado — o front vai interceptar e tentar o refresh
            return JsonResponse({'error': 'Token expirado ou inválido.', 'code': 'token_expired'}, status=401)

        # Se deu tudo certo, segue para a View
        return self.get_response(request)