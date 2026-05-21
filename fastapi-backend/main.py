"""
出資馬管理アプリ - FastAPI バックエンド
"""
import os
from fastapi import FastAPI, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import sqlalchemy
from db import (
    database, users, horses, investments,
    race_results, billing_records, race_schedules, recent_updates,
)

# ── 設定 ──────────────────────────────────────────────────
SHARED_PASSWORD = os.environ.get("SHARED_PASSWORD", "pony2024")

app = FastAPI(title="出資馬管理 API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── DB接続 ────────────────────────────────────────────────
@app.on_event("startup")
async def startup():
    await database.connect()
    await _seed()

@app.on_event("shutdown")
async def shutdown():
    await database.disconnect()


# ── 初期データ投入 ────────────────────────────────────────
async def _seed():
    """DBが空の場合にサンプルデータを投入する"""
    count = await database.fetch_val(
        sqlalchemy.select(sqlalchemy.func.count()).select_from(users)
    )
    if count > 0:
        return

    # ユーザー
    await database.execute(users.insert().values(
        username="admin", display_name="管理者", is_admin=True
    ))
    await database.execute(users.insert().values(
        username="user1", display_name="ユーザー1", is_admin=False
    ))

    # 馬
    hid = await database.execute(horses.insert().values(
        horse_code="H001", name="サンプルホース",
        birth_date="2021-04-15", sex="牡", coat_color="鹿毛",
        father="ディープインパクト", mother="サンプルメア",
        stable="藤沢和雄厩舎", breeder="社台ファーム",
        club="シルク", club_class="1勝クラス",
        total_offering=4000, unit_price=40,
        is_active=True,
    ))

    # 出資
    await database.execute(investments.insert().values(
        horse_id=hid, user_id=2, units=10, status="active"
    ))

    # 成績
    await database.execute(race_results.insert().values(
        horse_id=hid, race_date="2024-03-10", race_name="未勝利戦",
        venue="東京", distance=1600, track_type="芝", track_condition="良",
        field_size=16, finish_position=3, prize_money=600000,
        jockey="川田将雅", time="1:34.5", odds=4.5, popularity=2,
        race_class="未勝利",
    ))

    # 請求
    await database.execute(billing_records.insert().values(
        horse_id=hid, year_month="2024-03", club="シルク",
        billing_amount=40000, distribution_amount=6000,
    ))

    # 出走予定
    await database.execute(race_schedules.insert().values(
        horse_id=hid, race_date="2024-04-20",
        race_name="1勝クラス", venue="東京",
    ))

    # 近況
    await database.execute(recent_updates.insert().values(
        horse_id=hid, update_date="2024-03-15",
        title="近況報告",
        content="順調に調教を積んでいます。次走は4月末を予定。",
    ))


# ── ヘルパー ──────────────────────────────────────────────
async def _require_admin(username: Optional[str]):
    if not username:
        raise HTTPException(401, "未認証")
    user = await database.fetch_one(
        users.select().where(users.c.username == username)
    )
    if not user or not user["is_admin"]:
        raise HTTPException(403, "管理者権限が必要です")


async def _horses_for_user(username: str):
    """ユーザーに紐づく馬リストを返す（Adminは全馬）"""
    user = await database.fetch_one(
        users.select().where(users.c.username == username)
    )
    if not user:
        return []
    if user["is_admin"]:
        return await database.fetch_all(horses.select().order_by(horses.c.name))
    inv_rows = await database.fetch_all(
        investments.select().where(investments.c.user_id == user["id"])
    )
    ids = [r["horse_id"] for r in inv_rows]
    if not ids:
        return []
    return await database.fetch_all(
        horses.select().where(horses.c.id.in_(ids)).order_by(horses.c.name)
    )


async def _billing_stats(horse_id: int):
    row = await database.fetch_one(
        sqlalchemy.select(
            sqlalchemy.func.coalesce(
                sqlalchemy.func.sum(billing_records.c.billing_amount), 0
            ).label("billing"),
            sqlalchemy.func.coalesce(
                sqlalchemy.func.sum(billing_records.c.distribution_amount), 0
            ).label("distribution"),
        ).where(billing_records.c.horse_id == horse_id)
    )
    b = row["billing"] if row else 0
    d = row["distribution"] if row else 0
    return b, d, round(d / b * 100, 1) if b > 0 else 0.0


# ────────────────────────────────────────────────────────
# 認証
# ────────────────────────────────────────────────────────

class LoginRequest(BaseModel):
    username: str
    password: str


@app.post("/auth/login")
async def login(req: LoginRequest):
    if req.password != SHARED_PASSWORD:
        raise HTTPException(401, "パスワードが違います")
    user = await database.fetch_one(
        users.select().where(users.c.username == req.username)
    )
    if not user:
        raise HTTPException(404, "ユーザーが見つかりません")
    return {
        "id": user["id"],
        "username": user["username"],
        "display_name": user["display_name"],
        "is_admin": user["is_admin"],
    }


@app.get("/auth/users")
async def list_auth_users():
    """ログイン画面のユーザー選択肢を返す"""
    rows = await database.fetch_all(users.select().order_by(users.c.display_name))
    return [{"username": r["username"], "display_name": r["display_name"]} for r in rows]


# ────────────────────────────────────────────────────────
# 馬
# ────────────────────────────────────────────────────────

class HorseIn(BaseModel):
    horse_code: str
    name: str
    birth_date: Optional[str] = None
    sex: Optional[str] = None
    coat_color: Optional[str] = None
    father: Optional[str] = None
    mother: Optional[str] = None
    stable: Optional[str] = None
    breeder: Optional[str] = None
    club: Optional[str] = None
    club_class: Optional[str] = None
    total_offering: Optional[int] = None
    unit_price: Optional[int] = None
    netkeiba_id: Optional[str] = None
    club_hp_url: Optional[str] = None
    catalog_pdf_url: Optional[str] = None
    notes: Optional[str] = None
    is_active: bool = True
    image_url: Optional[str] = None


@app.get("/horses")
async def get_horses(x_username: Optional[str] = Header(None)):
    if not x_username:
        raise HTTPException(401, "未認証")
    rows = await _horses_for_user(x_username)
    result = []
    for h in rows:
        b, d, r = await _billing_stats(h["id"])
        result.append({**dict(h), "total_billing": b, "total_distribution": d, "recovery_rate": r})
    return result


@app.get("/horses/{horse_id}")
async def get_horse(horse_id: int, x_username: Optional[str] = Header(None)):
    if not x_username:
        raise HTTPException(401, "未認証")
    horse = await database.fetch_one(horses.select().where(horses.c.id == horse_id))
    if not horse:
        raise HTTPException(404, "馬が見つかりません")

    user = await database.fetch_one(users.select().where(users.c.username == x_username))
    if not user["is_admin"]:
        inv = await database.fetch_one(
            investments.select().where(
                (investments.c.horse_id == horse_id) & (investments.c.user_id == user["id"])
            )
        )
        if not inv:
            raise HTTPException(403, "アクセス権がありません")

    inv_row = await database.fetch_one(
        investments.select().where(investments.c.horse_id == horse_id)
    )
    b, d, r = await _billing_stats(horse_id)

    results = await database.fetch_all(
        race_results.select().where(race_results.c.horse_id == horse_id)
        .order_by(race_results.c.race_date.desc())
    )
    billing_rows = await database.fetch_all(
        billing_records.select().where(billing_records.c.horse_id == horse_id)
        .order_by(billing_records.c.year_month.desc())
    )
    schedules = await database.fetch_all(
        race_schedules.select().where(race_schedules.c.horse_id == horse_id)
        .order_by(race_schedules.c.race_date)
    )
    updates = await database.fetch_all(
        recent_updates.select().where(recent_updates.c.horse_id == horse_id)
        .order_by(recent_updates.c.update_date.desc())
    )

    return {
        **dict(horse),
        "units": inv_row["units"] if inv_row else 0,
        "total_billing": b,
        "total_distribution": d,
        "recovery_rate": r,
        "total_prize": sum(rr["prize_money"] or 0 for rr in results),
        "race_results": [dict(rr) for rr in results],
        "billing_records": [dict(br) for br in billing_rows],
        "race_schedules": [dict(s) for s in schedules],
        "recent_updates": [dict(u) for u in updates],
    }


@app.post("/horses")
async def create_horse(data: HorseIn, x_username: Optional[str] = Header(None)):
    await _require_admin(x_username)
    hid = await database.execute(horses.insert().values(**data.dict()))
    return {"id": hid, **data.dict()}


@app.put("/horses/{horse_id}")
async def update_horse(horse_id: int, data: HorseIn, x_username: Optional[str] = Header(None)):
    await _require_admin(x_username)
    await database.execute(
        horses.update().where(horses.c.id == horse_id).values(**data.dict())
    )
    return {"id": horse_id, **data.dict()}


@app.delete("/horses/{horse_id}")
async def delete_horse(horse_id: int, x_username: Optional[str] = Header(None)):
    await _require_admin(x_username)
    await database.execute(horses.delete().where(horses.c.id == horse_id))
    return {"ok": True}


# ────────────────────────────────────────────────────────
# 出資情報
# ────────────────────────────────────────────────────────

class InvestmentIn(BaseModel):
    horse_id: int
    user_id: int
    units: int
    status: str = "active"


@app.post("/investments")
async def create_investment(data: InvestmentIn, x_username: Optional[str] = Header(None)):
    await _require_admin(x_username)
    iid = await database.execute(investments.insert().values(**data.dict()))
    return {"id": iid, **data.dict()}


# ────────────────────────────────────────────────────────
# 請求履歴
# ────────────────────────────────────────────────────────

class BillingIn(BaseModel):
    horse_id: int
    year_month: str
    club: str
    billing_amount: int = 0
    distribution_amount: int = 0
    notes: Optional[str] = None


@app.get("/billing/summary")
async def billing_summary(x_username: Optional[str] = Header(None)):
    if not x_username:
        raise HTTPException(401, "未認証")
    horse_rows = await _horses_for_user(x_username)
    ids = [h["id"] for h in horse_rows]
    if not ids:
        return []
    rows = await database.fetch_all(
        sqlalchemy.select(
            billing_records.c.year_month,
            billing_records.c.club,
            sqlalchemy.func.sum(billing_records.c.billing_amount).label("billing_amount"),
            sqlalchemy.func.sum(billing_records.c.distribution_amount).label("distribution_amount"),
        )
        .where(billing_records.c.horse_id.in_(ids))
        .group_by(billing_records.c.year_month, billing_records.c.club)
        .order_by(billing_records.c.year_month.desc())
    )
    return [dict(r) for r in rows]


@app.post("/billing")
async def create_billing(data: BillingIn, x_username: Optional[str] = Header(None)):
    await _require_admin(x_username)
    bid = await database.execute(billing_records.insert().values(**data.dict()))
    return {"id": bid, **data.dict()}


# ────────────────────────────────────────────────────────
# 出走予定
# ────────────────────────────────────────────────────────

class ScheduleIn(BaseModel):
    horse_id: int
    race_date: str
    race_name: Optional[str] = None
    venue: Optional[str] = None
    notes: Optional[str] = None


@app.get("/schedules")
async def get_schedules(x_username: Optional[str] = Header(None)):
    if not x_username:
        raise HTTPException(401, "未認証")
    horse_rows = await _horses_for_user(x_username)
    ids = [h["id"] for h in horse_rows]
    if not ids:
        return []
    rows = await database.fetch_all(
        race_schedules.select()
        .where(race_schedules.c.horse_id.in_(ids))
        .order_by(race_schedules.c.race_date)
    )
    result = []
    for s in rows:
        horse = await database.fetch_one(horses.select().where(horses.c.id == s["horse_id"]))
        result.append({**dict(s), "horse_name": horse["name"] if horse else ""})
    return result


@app.post("/schedules")
async def create_schedule(data: ScheduleIn, x_username: Optional[str] = Header(None)):
    await _require_admin(x_username)
    sid = await database.execute(race_schedules.insert().values(**data.dict()))
    return {"id": sid, **data.dict()}


# ────────────────────────────────────────────────────────
# ダッシュボード
# ────────────────────────────────────────────────────────

@app.get("/dashboard")
async def get_dashboard(x_username: Optional[str] = Header(None)):
    if not x_username:
        raise HTTPException(401, "未認証")
    horse_rows = await _horses_for_user(x_username)
    ids = [h["id"] for h in horse_rows]

    active = sum(1 for h in horse_rows if h["is_active"])
    retired = sum(1 for h in horse_rows if not h["is_active"])

    total_b, total_d = 0, 0
    if ids:
        row = await database.fetch_one(
            sqlalchemy.select(
                sqlalchemy.func.coalesce(
                    sqlalchemy.func.sum(billing_records.c.billing_amount), 0
                ).label("b"),
                sqlalchemy.func.coalesce(
                    sqlalchemy.func.sum(billing_records.c.distribution_amount), 0
                ).label("d"),
            ).where(billing_records.c.horse_id.in_(ids))
        )
        total_b, total_d = row["b"], row["d"]

    schedule_count = 0
    if ids:
        schedule_count = await database.fetch_val(
            sqlalchemy.select(sqlalchemy.func.count())
            .select_from(race_schedules)
            .where(race_schedules.c.horse_id.in_(ids))
        )

    recent = []
    if ids:
        rows = await database.fetch_all(
            race_results.select()
            .where(race_results.c.horse_id.in_(ids))
            .order_by(race_results.c.race_date.desc())
            .limit(5)
        )
        for rr in rows:
            h = await database.fetch_one(horses.select().where(horses.c.id == rr["horse_id"]))
            recent.append({**dict(rr), "horse_name": h["name"] if h else ""})

    club_summary = []
    if ids:
        club_rows = await database.fetch_all(
            sqlalchemy.select(
                billing_records.c.club,
                sqlalchemy.func.sum(billing_records.c.billing_amount).label("billing"),
                sqlalchemy.func.sum(billing_records.c.distribution_amount).label("distribution"),
            )
            .where(billing_records.c.horse_id.in_(ids))
            .group_by(billing_records.c.club)
        )
        club_summary = [
            {
                "club": r["club"], "billing": r["billing"], "distribution": r["distribution"],
                "recovery": round(r["distribution"] / r["billing"] * 100, 1) if r["billing"] else 0,
            }
            for r in club_rows
        ]

    horse_stats = []
    for h in horse_rows:
        b, d, r = await _billing_stats(h["id"])
        horse_stats.append({
            "id": h["id"], "name": h["name"], "club": h["club"],
            "is_active": h["is_active"],
            "total_billing": b, "total_distribution": d, "recovery_rate": r,
        })
    horse_stats.sort(key=lambda x: x["recovery_rate"], reverse=True)

    return {
        "active_horses": active,
        "retired_horses": retired,
        "total_billing": total_b,
        "total_distribution": total_d,
        "recovery_rate": round(total_d / total_b * 100, 1) if total_b else 0.0,
        "schedule_count": schedule_count,
        "recent_results": recent,
        "club_summary": club_summary,
        "horse_stats": horse_stats,
    }


# ────────────────────────────────────────────────────────
# ユーザー管理（Admin）
# ────────────────────────────────────────────────────────

class UserIn(BaseModel):
    username: str
    display_name: str
    is_admin: bool = False


@app.get("/users")
async def get_users(x_username: Optional[str] = Header(None)):
    await _require_admin(x_username)
    rows = await database.fetch_all(users.select().order_by(users.c.display_name))
    return [{"id": r["id"], "username": r["username"],
             "display_name": r["display_name"], "is_admin": r["is_admin"]} for r in rows]


@app.post("/users")
async def create_user(data: UserIn, x_username: Optional[str] = Header(None)):
    await _require_admin(x_username)
    uid = await database.execute(users.insert().values(**data.dict()))
    return {"id": uid, **data.dict()}


@app.delete("/users/{user_id}")
async def delete_user(user_id: int, x_username: Optional[str] = Header(None)):
    await _require_admin(x_username)
    await database.execute(users.delete().where(users.c.id == user_id))
    return {"ok": True}
