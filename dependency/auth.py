from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from auth import SECRET_KEY, ALGORITHM
from config.db import conn
from models.index import revoked_tokens
from datetime import datetime

# Extract token from Authorization header

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/inventory/token")


# Get Current User from Token
def get_current_user(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        # Check token revocation (jti)
        jti = payload.get("jti")
        if jti:
            revoked = conn.execute(revoked_tokens.select().where(revoked_tokens.c.jti == jti)).fetchone()
            if revoked:
                # Token has been revoked
                raise HTTPException(status_code=401, detail="Token revoked")
        return payload  # contains sub (username) and role
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")


# Role-Based Access Checker
def require_role(required_role: str):
    def role_checker(user=Depends(get_current_user)):
        if user.get("role") != required_role:
            raise HTTPException(status_code=403, detail="Forbidden: Insufficient role")
        return user
    return role_checker
