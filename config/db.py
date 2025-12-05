
from sqlalchemy import create_engine, MetaData

# SQLite database connection
engine = create_engine("sqlite:///inventory.db", connect_args={"check_same_thread": False})

# MetaData object for table definitions
meta = MetaData()

# Connection object
conn = engine.connect()
