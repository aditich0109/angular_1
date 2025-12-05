
from datetime import datetime
from sqlalchemy import DateTime, ForeignKey, Integer, String, Table,Column

from config.db import meta,engine


users = Table(
    'users', meta,
    Column('id', Integer, primary_key=True),
    Column('username', String(255), unique=True),
    Column('password', String(255)),
    Column('role', String(50))  #'admin', 'user', 'viewer'
)


inventory=Table(
    'inventory',meta,
    Column('id' ,Integer, primary_key=True),
    Column('serverId' , String(255)),
    Column('serverName' ,String(255)),
    Column('osVersion' ,String(255)),
    Column('status' ,String(255)),
    Column('creationDate' ,DateTime,default=datetime.utcnow),
)


transaction = Table(
    'transaction', meta,
    Column('id', Integer, primary_key=True),
    Column('serverId', String(255), ForeignKey('inventory.serverId')),
    Column('patchdetails', String(255)),
    Column('patchingDate', DateTime, default=datetime.utcnow)
)


# Revoked tokens table (for token revocation / logout)
revoked_tokens = Table(
    'revoked_tokens', meta,
    Column('id', Integer, primary_key=True),
    Column('jti', String(128), unique=True, nullable=False),
    Column('expires_at', DateTime),
    Column('revoked_at', DateTime, default=datetime.utcnow)
)

meta.create_all(engine)