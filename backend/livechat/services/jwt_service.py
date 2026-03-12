from django.conf import settings
from datetime import datetime, timedelta
import jwt

class JWTService:
    @staticmethod
    def generate_token(payload: dict, expires_delta: timedelta = None) -> str:
        token_payload = payload.copy()
        
        # Se não passar tempo, mantém o seu padrão de 12 horas
        if 'exp' not in token_payload:
            expiration = datetime.utcnow() + (expires_delta or timedelta(hours=12))
            token_payload['exp'] = expiration
        
        return jwt.encode(token_payload, settings.SECRET_KEY, algorithm="HS256")
        
    @staticmethod
    def decode_token(token_str: str):
        try:
            payload = jwt.decode(token_str, settings.SECRET_KEY, algorithms=["HS256"])
            return {'payload': payload, 'success': True}
        except Exception as e:
            return {'payload': None, 'success': False, 'message': str(e)}