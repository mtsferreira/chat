from django.conf import settings
from datetime import datetime, timedelta
import jwt


class JWTService:
    
    def generate_token(payload: dict) -> str:
        token_payload = payload.copy()
        
        if 'exp' not in token_payload:
            token_payload['exp'] = datetime.utcnow() + timedelta(hours=12)
        
        token = jwt.encode(token_payload, settings.SECRET_KEY, algorithm="HS256")
        return token
        
    def decode_token(token_str: str):
        try:
            payload = jwt.decode(token_str, settings.SECRET_KEY, algorithms=["HS256"])
            return {'payload': payload, 'success': True}
        except Exception as e:
            return {'payload': None, 'success': False, 'message': str(e)}