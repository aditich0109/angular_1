from passlib.context import CryptContext
from config.db import conn
from sqlalchemy import Table, Column, Integer, String, MetaData

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
meta = MetaData()

# Define users table (same as in your main code)
users = Table(
    'users', meta,
    Column('id', Integer, primary_key=True),
    Column('username', String(255)),
    Column('password', String(255)),
    Column('role', String(50))
)

# # Insert sample users
# conn.execute(users.insert().values(username='admin', password='admin123', role='admin'))
# conn.execute(users.insert().values(username='user', password='user123', role='user'))
# conn.execute(users.insert().values(username='viewer', password='viewer123', role='viewer'))


def create_user(username, password, role):
    existing = conn.execute(users.select().where(users.c.username == username)).fetchone()
    if existing:
        print(f"User {username} already exists. Skipping.")
        return
    conn.execute(users.insert().values(username=username, password=pwd_context.hash(password), role=role))


# Seed sample users (idempotent)
create_user('admin', 'admin123', 'admin')
create_user('user', 'user123', 'user')
create_user('viewer', 'viewer123', 'viewer')


conn.commit()
print("Users seeded successfully!")
