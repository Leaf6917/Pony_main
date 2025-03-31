# db.py
import databases
import sqlalchemy

DATABASE_URL = "sqlite:///./test.db"

database = databases.Database(DATABASE_URL)
metadata = sqlalchemy.MetaData()

# サンプルテーブル（例: usersテーブル）
users = sqlalchemy.Table(
    "users",
    metadata,
    sqlalchemy.Column("id", sqlalchemy.Integer, primary_key=True),
    sqlalchemy.Column("name", sqlalchemy.String, index=True),
    sqlalchemy.Column("email", sqlalchemy.String, unique=True, index=True),
)

engine = sqlalchemy.create_engine(DATABASE_URL)
metadata.create_all(engine)
