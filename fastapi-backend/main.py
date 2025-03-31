from fastapi import FastAPI
from db import database, users
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Next.jsアプリのURLを許可
    allow_methods=["*"],
    allow_headers=["*"],
)


# 起動時のDB接続
@app.on_event("startup")
async def startup():
    await database.connect()

# 終了時のDB切断
@app.on_event("shutdown")
async def shutdown():
    await database.disconnect()

@app.get("/")
async def root():
    return {"message": "Hello FastAPI!"}

# ユーザーを追加するAPI
@app.post("/users/")
async def create_user(name: str, email: str):
    query = users.insert().values(name=name, email=email)
    last_record_id = await database.execute(query)
    return {"id": last_record_id, "name": name, "email": email}

# 全ユーザーを取得するAPI
@app.get("/users/")
async def read_users():
    query = users.select()
    return await database.fetch_all(query)
