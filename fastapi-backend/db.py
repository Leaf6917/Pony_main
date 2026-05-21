import databases
import sqlalchemy

DATABASE_URL = "sqlite:///./pony.db"

database = databases.Database(DATABASE_URL)
metadata = sqlalchemy.MetaData()

# ── ユーザー ──────────────────────────────────────────────
users = sqlalchemy.Table(
    "users", metadata,
    sqlalchemy.Column("id", sqlalchemy.Integer, primary_key=True),
    sqlalchemy.Column("username", sqlalchemy.String, unique=True, index=True),
    sqlalchemy.Column("display_name", sqlalchemy.String),
    sqlalchemy.Column("is_admin", sqlalchemy.Boolean, default=False),
)

# ── 馬 ───────────────────────────────────────────────────
horses = sqlalchemy.Table(
    "horses", metadata,
    sqlalchemy.Column("id", sqlalchemy.Integer, primary_key=True),
    sqlalchemy.Column("horse_code", sqlalchemy.String, unique=True, index=True),
    sqlalchemy.Column("name", sqlalchemy.String, index=True),
    sqlalchemy.Column("birth_date", sqlalchemy.String),
    sqlalchemy.Column("sex", sqlalchemy.String),           # 牡/牝/騸
    sqlalchemy.Column("coat_color", sqlalchemy.String),    # 毛色
    sqlalchemy.Column("father", sqlalchemy.String),
    sqlalchemy.Column("mother", sqlalchemy.String),
    sqlalchemy.Column("stable", sqlalchemy.String),        # 厩舎
    sqlalchemy.Column("breeder", sqlalchemy.String),       # 生産
    sqlalchemy.Column("club", sqlalchemy.String),          # クラブ
    sqlalchemy.Column("club_class", sqlalchemy.String),    # クラス
    sqlalchemy.Column("total_offering", sqlalchemy.Integer),  # 募集総額(万円)
    sqlalchemy.Column("unit_price", sqlalchemy.Integer),      # 一口価格(万円)
    sqlalchemy.Column("netkeiba_id", sqlalchemy.String),
    sqlalchemy.Column("club_hp_url", sqlalchemy.String),
    sqlalchemy.Column("catalog_pdf_url", sqlalchemy.String),
    sqlalchemy.Column("notes", sqlalchemy.Text),
    sqlalchemy.Column("is_active", sqlalchemy.Boolean, default=True),
    sqlalchemy.Column("image_url", sqlalchemy.String),
)

# ── 出資情報 ──────────────────────────────────────────────
investments = sqlalchemy.Table(
    "investments", metadata,
    sqlalchemy.Column("id", sqlalchemy.Integer, primary_key=True),
    sqlalchemy.Column("horse_id", sqlalchemy.Integer, sqlalchemy.ForeignKey("horses.id")),
    sqlalchemy.Column("user_id", sqlalchemy.Integer, sqlalchemy.ForeignKey("users.id")),
    sqlalchemy.Column("units", sqlalchemy.Integer),        # 出資口数
    sqlalchemy.Column("status", sqlalchemy.String, default="active"),
)

# ── 競走成績 ──────────────────────────────────────────────
race_results = sqlalchemy.Table(
    "race_results", metadata,
    sqlalchemy.Column("id", sqlalchemy.Integer, primary_key=True),
    sqlalchemy.Column("horse_id", sqlalchemy.Integer, sqlalchemy.ForeignKey("horses.id")),
    sqlalchemy.Column("race_date", sqlalchemy.String),
    sqlalchemy.Column("race_name", sqlalchemy.String),
    sqlalchemy.Column("venue", sqlalchemy.String),
    sqlalchemy.Column("race_number", sqlalchemy.Integer),
    sqlalchemy.Column("distance", sqlalchemy.Integer),
    sqlalchemy.Column("track_type", sqlalchemy.String),
    sqlalchemy.Column("track_condition", sqlalchemy.String),
    sqlalchemy.Column("weather", sqlalchemy.String),
    sqlalchemy.Column("field_size", sqlalchemy.Integer),
    sqlalchemy.Column("finish_position", sqlalchemy.Integer),
    sqlalchemy.Column("prize_money", sqlalchemy.Integer),
    sqlalchemy.Column("jockey", sqlalchemy.String),
    sqlalchemy.Column("horse_weight", sqlalchemy.Integer),
    sqlalchemy.Column("time", sqlalchemy.String),
    sqlalchemy.Column("margin", sqlalchemy.String),
    sqlalchemy.Column("odds", sqlalchemy.Float),
    sqlalchemy.Column("popularity", sqlalchemy.Integer),
    sqlalchemy.Column("race_class", sqlalchemy.String),
)

# ── 請求・分配 ────────────────────────────────────────────
billing_records = sqlalchemy.Table(
    "billing_records", metadata,
    sqlalchemy.Column("id", sqlalchemy.Integer, primary_key=True),
    sqlalchemy.Column("horse_id", sqlalchemy.Integer, sqlalchemy.ForeignKey("horses.id")),
    sqlalchemy.Column("year_month", sqlalchemy.String),
    sqlalchemy.Column("club", sqlalchemy.String),
    sqlalchemy.Column("billing_amount", sqlalchemy.Integer, default=0),
    sqlalchemy.Column("distribution_amount", sqlalchemy.Integer, default=0),
    sqlalchemy.Column("notes", sqlalchemy.Text),
)

# ── 出走予定 ──────────────────────────────────────────────
race_schedules = sqlalchemy.Table(
    "race_schedules", metadata,
    sqlalchemy.Column("id", sqlalchemy.Integer, primary_key=True),
    sqlalchemy.Column("horse_id", sqlalchemy.Integer, sqlalchemy.ForeignKey("horses.id")),
    sqlalchemy.Column("race_date", sqlalchemy.String),
    sqlalchemy.Column("race_name", sqlalchemy.String),
    sqlalchemy.Column("venue", sqlalchemy.String),
    sqlalchemy.Column("notes", sqlalchemy.Text),
)

# ── 近況情報 ──────────────────────────────────────────────
recent_updates = sqlalchemy.Table(
    "recent_updates", metadata,
    sqlalchemy.Column("id", sqlalchemy.Integer, primary_key=True),
    sqlalchemy.Column("horse_id", sqlalchemy.Integer, sqlalchemy.ForeignKey("horses.id")),
    sqlalchemy.Column("update_date", sqlalchemy.String),
    sqlalchemy.Column("title", sqlalchemy.String),
    sqlalchemy.Column("content", sqlalchemy.Text),
    sqlalchemy.Column("source_url", sqlalchemy.String),
)

engine = sqlalchemy.create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
metadata.create_all(engine)
