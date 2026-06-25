from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, UploadFile, File
from fastapi.staticfiles import StaticFiles
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import re
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timedelta, timezone
import jwt
import httpx
import io
from PIL import Image, ImageOps
from bs4 import BeautifulSoup
from slugify import slugify  # type: ignore

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

JWT_SECRET = os.environ.get('JWT_SECRET', 'change-me')
ADMIN_USERNAME = os.environ.get('ADMIN_USERNAME', 'admin')
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', 'admin')

app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()


# ---------- Models ----------
class Blog(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    slug: str
    title: str
    subtitle: Optional[str] = ""
    game_name: str = "Pet Simulator X: OG"
    date: str  # display date like "August 25, 2021"
    content_html: str
    cover_image: Optional[str] = ""
    source_url: Optional[str] = ""
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class BlogCreate(BaseModel):
    title: str
    subtitle: Optional[str] = ""
    date: Optional[str] = None
    content_html: str
    cover_image: Optional[str] = ""
    source_url: Optional[str] = ""
    slug: Optional[str] = None


class BlogUpdate(BaseModel):
    title: Optional[str] = None
    subtitle: Optional[str] = None
    date: Optional[str] = None
    content_html: Optional[str] = None
    cover_image: Optional[str] = None
    source_url: Optional[str] = None
    slug: Optional[str] = None


class LoginRequest(BaseModel):
    username: str
    password: str


class ImportRequest(BaseModel):
    url: str


class CountdownConfig(BaseModel):
    title: str = "Next Update"
    subtitle: str = ""
    target_iso: str = ""  # ISO datetime string for the target time
    enabled: bool = True


# ---------- Auth ----------
def create_token(username: str) -> str:
    payload = {
        "sub": username,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")


def verify_admin(credentials: HTTPAuthorizationCredentials = Depends(security)) -> str:
    token = credentials.credentials
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        username = payload.get("sub")
        if username != ADMIN_USERNAME:
            raise HTTPException(status_code=401, detail="Invalid token")
        return username
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")


# ---------- Helpers ----------
def _doc_to_blog(doc: dict) -> dict:
    doc.pop("_id", None)
    return doc


def _ensure_unique_slug(slug: str, exclude_id: Optional[str] = None) -> str:
    # synchronous wrapper would require async; handled inline at call site
    return slug


async def unique_slug(base_slug: str, exclude_id: Optional[str] = None) -> str:
    slug = base_slug
    i = 2
    while True:
        query = {"slug": slug}
        if exclude_id:
            query["id"] = {"$ne": exclude_id}
        existing = await db.blogs.find_one(query)
        if not existing:
            return slug
        slug = f"{base_slug}-{i}"
        i += 1


# ---------- Routes ----------
@api_router.get("/")
async def root():
    return {"message": "Pet Simulator X: OG Blog API"}


# ---------- Countdown ----------
COUNTDOWN_DOC_ID = "countdown"


@api_router.get("/countdown")
async def get_countdown():
    doc = await db.settings.find_one({"_id": COUNTDOWN_DOC_ID})
    if not doc:
        return CountdownConfig().dict()
    return {
        "title": doc.get("title", "Next Update"),
        "subtitle": doc.get("subtitle", ""),
        "target_iso": doc.get("target_iso", ""),
        "enabled": doc.get("enabled", True),
    }


@api_router.put("/admin/countdown")
async def update_countdown(req: CountdownConfig, user: str = Depends(verify_admin)):
    await db.settings.update_one(
        {"_id": COUNTDOWN_DOC_ID},
        {"$set": req.dict()},
        upsert=True,
    )
    return req.dict()


@api_router.post("/admin/login")
async def admin_login(req: LoginRequest):
    if req.username != ADMIN_USERNAME or req.password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_token(req.username)
    return {"token": token, "username": req.username}


@api_router.get("/admin/verify")
async def admin_verify(user: str = Depends(verify_admin)):
    return {"valid": True, "username": user}


@api_router.get("/blogs", response_model=List[Blog])
async def list_blogs():
    docs = await db.blogs.find().sort("created_at", -1).to_list(1000)
    return [Blog(**_doc_to_blog(d)) for d in docs]


@api_router.get("/blogs/{slug}", response_model=Blog)
async def get_blog(slug: str):
    doc = await db.blogs.find_one({"slug": slug})
    if not doc:
        # try by id too for admin use
        doc = await db.blogs.find_one({"id": slug})
        if not doc:
            raise HTTPException(status_code=404, detail="Blog not found")
    return Blog(**_doc_to_blog(doc))


@api_router.post("/blogs", response_model=Blog)
async def create_blog(req: BlogCreate, user: str = Depends(verify_admin)):
    base_slug = req.slug or slugify(req.title)
    if not base_slug:
        base_slug = "post-" + str(uuid.uuid4())[:8]
    slug = await unique_slug(base_slug)
    display_date = req.date or datetime.now(timezone.utc).strftime("%B %d, %Y")
    blog = Blog(
        slug=slug,
        title=req.title,
        subtitle=req.subtitle or "",
        date=display_date,
        content_html=req.content_html,
        cover_image=req.cover_image or "",
        source_url=req.source_url or "",
    )
    await db.blogs.insert_one(blog.dict())
    return blog


@api_router.put("/blogs/{blog_id}", response_model=Blog)
async def update_blog(blog_id: str, req: BlogUpdate, user: str = Depends(verify_admin)):
    doc = await db.blogs.find_one({"id": blog_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Blog not found")
    update_data = {k: v for k, v in req.dict().items() if v is not None}
    if "slug" in update_data and update_data["slug"]:
        update_data["slug"] = await unique_slug(slugify(update_data["slug"]), exclude_id=blog_id)
    update_data["updated_at"] = datetime.now(timezone.utc)
    await db.blogs.update_one({"id": blog_id}, {"$set": update_data})
    new_doc = await db.blogs.find_one({"id": blog_id})
    return Blog(**_doc_to_blog(new_doc))


@api_router.delete("/blogs/{blog_id}")
async def delete_blog(blog_id: str, user: str = Depends(verify_admin)):
    res = await db.blogs.delete_one({"id": blog_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Blog not found")
    return {"ok": True}


# ---------- Link Import (Scrape biggames.io blog) ----------
async def scrape_biggames_post(url: str) -> dict:
    async with httpx.AsyncClient(timeout=20.0, follow_redirects=True) as cx:
        r = await cx.get(url, headers={"User-Agent": "Mozilla/5.0"})
        r.raise_for_status()
        html = r.text

    soup = BeautifulSoup(html, "lxml")

    # Title
    title_tag = soup.find("h1") or soup.find("title")
    title = title_tag.get_text(strip=True) if title_tag else "Untitled"

    # Date - look for time element or specific patterns
    date_text = ""
    time_tag = soup.find("time")
    if time_tag:
        date_text = time_tag.get_text(strip=True)
    if not date_text:
        # look for "Month Day, Year" pattern in early text
        body_text = soup.get_text(" ", strip=True)
        m = re.search(r"(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},\s*\d{4}", body_text)
        if m:
            date_text = m.group(0)

    # Subtitle - description meta or first paragraph
    subtitle = ""
    desc_meta = soup.find("meta", attrs={"name": "description"})
    if desc_meta and desc_meta.get("content"):
        subtitle = desc_meta["content"]

    # Try to find the article/main content
    article = (
        soup.find("article")
        or soup.find("main")
        or soup.find("div", attrs={"class": re.compile(r"(post|blog|content)", re.I)})
    )

    # Cover image - look for og:image
    cover = ""
    og_image = soup.find("meta", property="og:image")
    if og_image and og_image.get("content"):
        cover = og_image["content"]

    # Build content HTML
    content_html = ""
    if article:
        # remove scripts/styles/nav/footers
        for bad in article.find_all(["script", "style", "nav", "footer", "form", "iframe"]):
            bad.decompose()
        # Normalize Next.js image URLs - extract original src
        for img in article.find_all("img"):
            src = img.get("src", "")
            m = re.search(r"url=([^&]+)", src)
            if m:
                from urllib.parse import unquote
                img["src"] = unquote(m.group(1))
        # Convert h1 within article to h2 (we render title separately)
        for h1 in article.find_all("h1"):
            h1.name = "h2"
        content_html = str(article)
    else:
        # fallback - get all paragraphs/headings from body
        body = soup.body
        if body:
            for bad in body.find_all(["script", "style", "nav", "header", "footer", "form"]):
                bad.decompose()
            content_html = str(body)

    # Clean up Next.js image URL params in cover too
    if cover:
        m = re.search(r"url=([^&]+)", cover)
        if m:
            from urllib.parse import unquote
            cover = unquote(m.group(1))

    return {
        "title": title,
        "subtitle": subtitle,
        "date": date_text or datetime.now(timezone.utc).strftime("%B %d, %Y"),
        "content_html": content_html,
        "cover_image": cover,
        "source_url": url,
    }


@api_router.post("/admin/import")
async def import_blog(req: ImportRequest, user: str = Depends(verify_admin)):
    try:
        data = await scrape_biggames_post(req.url)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to fetch URL: {e}")

    base_slug = slugify(data["title"]) or "imported-post"
    slug = await unique_slug(base_slug)
    blog = Blog(
        slug=slug,
        title=data["title"],
        subtitle=data["subtitle"],
        date=data["date"],
        content_html=data["content_html"],
        cover_image=data["cover_image"],
        source_url=data["source_url"],
    )
    await db.blogs.insert_one(blog.dict())
    return blog


@api_router.post("/admin/preview-import")
async def preview_import(req: ImportRequest, user: str = Depends(verify_admin)):
    """Returns scraped data without saving, so admin can review/edit before saving."""
    try:
        data = await scrape_biggames_post(req.url)
        return data
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to fetch URL: {e}")


# ---------- Image Upload ----------
UPLOAD_DIR = ROOT_DIR / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

ALLOWED_IMG_EXT = {".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg"}


@api_router.post("/admin/upload-image")
async def upload_image(file: UploadFile = File(...), user: str = Depends(verify_admin)):
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in ALLOWED_IMG_EXT:
        raise HTTPException(status_code=400, detail=f"Unsupported file type {ext}")
    contents = await file.read()
    if len(contents) > 15 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File too large (max 15MB)")

    # Skip resize for SVG (vector) - just store as-is
    if ext == ".svg":
        safe_name = f"{uuid.uuid4().hex}.svg"
        target = UPLOAD_DIR / safe_name
        with open(target, "wb") as f:
            f.write(contents)
        return {"url": f"/api/uploads/{safe_name}", "filename": safe_name}

    # Resize the image to fit the blog layout (max width 1280, preserve aspect ratio)
    MAX_WIDTH = 1280
    MAX_HEIGHT = 1600
    try:
        img = Image.open(io.BytesIO(contents))
        # Respect EXIF orientation (phone photos)
        img = ImageOps.exif_transpose(img)
        is_animated = getattr(img, "is_animated", False)

        # For animated GIFs, keep original to preserve animation
        if ext == ".gif" and is_animated:
            safe_name = f"{uuid.uuid4().hex}.gif"
            target = UPLOAD_DIR / safe_name
            with open(target, "wb") as f:
                f.write(contents)
            return {"url": f"/api/uploads/{safe_name}", "filename": safe_name}

        # Convert RGBA/P -> RGB for JPEG output if needed (we'll keep format mostly)
        out_format = (img.format or "JPEG").upper()
        if out_format not in {"JPEG", "PNG", "WEBP", "GIF"}:
            out_format = "JPEG"

        # Resize if too large
        if img.width > MAX_WIDTH or img.height > MAX_HEIGHT:
            img.thumbnail((MAX_WIDTH, MAX_HEIGHT), Image.LANCZOS)

        # Choose extension based on output format
        ext_map = {"JPEG": ".jpg", "PNG": ".png", "WEBP": ".webp", "GIF": ".gif"}
        save_ext = ext_map.get(out_format, ".jpg")
        safe_name = f"{uuid.uuid4().hex}{save_ext}"
        target = UPLOAD_DIR / safe_name

        save_kwargs = {"optimize": True}
        if out_format == "JPEG":
            # Flatten transparency on white background
            if img.mode in ("RGBA", "LA"):
                bg = Image.new("RGB", img.size, (255, 255, 255))
                bg.paste(img, mask=img.split()[-1])
                img = bg
            elif img.mode != "RGB":
                img = img.convert("RGB")
            save_kwargs["quality"] = 85
            save_kwargs["progressive"] = True
        elif out_format == "WEBP":
            save_kwargs["quality"] = 85
        # PNG / GIF: keep defaults

        img.save(target, format=out_format, **save_kwargs)
        return {
            "url": f"/api/uploads/{safe_name}",
            "filename": safe_name,
            "width": img.width,
            "height": img.height,
        }
    except Exception as e:
        # Fallback: save original
        logger.warning(f"Image resize failed, saving original: {e}")
        safe_name = f"{uuid.uuid4().hex}{ext}"
        target = UPLOAD_DIR / safe_name
        with open(target, "wb") as f:
            f.write(contents)
        return {"url": f"/api/uploads/{safe_name}", "filename": safe_name}


# ---------- Seed initial Hellish Update blog ----------
HELLISH_UPDATE_HTML = """
<p>Just a heads up - this update is a bit small.</p>
<p>I just got back from vacation and wanted to get an update out ASAP so I split the content in half.</p>
<p>I'm aiming to release another update this week, probably Sunday. Saving the best stuff until then - so stick around!</p>
<p>If you haven't already seen it, Pet Simulator X: OG plushies have been announced!</p>
<p>These will be on sale in very limited stock, very soon!</p>
<p>Trust me, <em>you don't want to miss out on these</em>.</p>
<p><img src="https://bigblog-storage.s3.amazonaws.com/mt_Aurmcywk_919f80aac0.jpg" alt="Plushies" /></p>
<p><em>(They are so cute!!)</em></p>
<h2>Added</h2>
<h3>Hell Island</h3>
<p>Brand new island filled to the brim with chests since you guys complained last time that there wasn't enough.</p>
<p>There you go! Enjoy :)</p>
<h3>10 New Pets</h3>
<p>A bunch of new pets have been added, including a new Mythical pet! <em>This includes 3 new Exclusive Pets.</em></p>
<h3>Auto Hatch Pass</h3>
<p>Want to AFK open eggs? Now you can!</p>
<p>This took a lot more work than I anticipated but it's a huge QOL boost, for sure.</p>
<p>Let me know if you want anything else added to this!</p>
<h3>Lucky Pass</h3>
<p>Highly requested! Purchasing this pass will give you a <strong>permanent</strong> Lucky boost - about half as good as the Super Lucky boost.</p>
<p>This stacks of course.</p>
<h3>New Rank</h3>
<p>Added a new &amp; extremely hard to obtain rank. Rewards are very plentiful if you are able to achieve it!</p>
<p>Can you guess what it is?</p>
<h2>Changes</h2>
<h3>Dupe Patch</h3>
<p>Let's talk about this for a second. While I was on vacation a couple things happened:</p>
<ul>
<li>Despite my best efforts, the duping situation (especially mythical pets) became very severe</li>
<li>An exploit allowed players to essentially create some of the best pets in the game out of thin air.</li>
</ul>
<p>I didn't have internet for a couple days so I couldn't fix it. That sucked.</p>
<p>Here's what I did about it:</p>
<ul>
<li>Totally revamped the trading code from the ground up</li>
<li>Switched over to Datastore v2. This should alleviate (or totally fix) the de-sync that caused duping in the first place</li>
<li>Tracked and banned top players that were using these exploit(s) before they were patched</li>
<li>Reverted most duped diamonds</li>
<li>Banned most dupe stash accounts</li>
<li>Setup better systems to monitor suspicious activity</li>
</ul>
<p>If all goes well, duping should be patched. <strong>For good.</strong></p>
<p>I'll be closely monitoring the situation. This has taken up the majority of my time for the past 3 weeks so hopefully I can relax a bit.</p>
<h3>Auto Delete Indicators</h3>
<p>Lots of people were complaining their pets were just 'vanishing' after last update...</p>
<p>so I added some pretty obvious indicators if you have Auto Delete enabled. Let me know if this helps!</p>
<h2>Fixes</h2>
<ul>
<li>Disabled MagicText which probably freed up a lot of performance. Oops</li>
<li>Fixed scrolling on the teleport menu</li>
<li>Fixed the Super Equip breaking the inventory</li>
<li>Patched a bug that caused the active boosts menu to lag the game</li>
<li>I made the area next to the glacier super expensive because I didn't want anyone to purchase it... yeah... nice. It's now impossible to purchase. Look what you made me do</li>
<li>Teleport shop button hover image is repaired</li>
<li>Fixed server notifications not working</li>
<li>Made some errors go away by asking very nicely</li>
</ul>
"""


@app.on_event("startup")
async def seed_initial_blog():
    count = await db.blogs.count_documents({})
    if count == 0:
        seed_blog = Blog(
            slug="pet-simulator-x-og-hellish-update",
            title="Hellish Update",
            subtitle="Full changelog for the 3rd Update in Pet Simulator X: OG!",
            date="August 25, 2021",
            content_html=HELLISH_UPDATE_HTML.strip(),
            cover_image="https://bigblog-storage.s3.amazonaws.com/mt_Aurmcywk_919f80aac0.jpg",
            source_url="",
        )
        await db.blogs.insert_one(seed_blog.dict())
        logger.info("Seeded Hellish Update blog post")


app.include_router(api_router)

# Serve uploaded images
app.mount("/api/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
