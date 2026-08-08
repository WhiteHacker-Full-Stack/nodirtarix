from copy import deepcopy

from django.db import models
from django.utils import timezone


def default_landing_content():
    return {
        "branding": {
            "site_name": "NodirTarix",
            "logo_url": "",
        },
        "hero": {
            "title": "NodirTarix bilan natijaga yo'naltirilgan ta'lim",
            "subtitle": "Tarix, ingliz tili va aniq fanlar bo'yicha tizimli tayyorgarlik kurslari.",
            "cta_text": "Darsga yozilish",
        },
        "stats": [
            {"label": "Bitiruvchilar", "value": "500+"},
            {"label": "Faol guruhlar", "value": "12"},
            {"label": "Tajriba", "value": "8 yil"},
        ],
        "courses": [
            {
                "name": "Tarix",
                "description": "DTM va maktab dasturi uchun chuqurlashtirilgan tarix kursi.",
                "duration": "8 oy",
                "price": "500000",
                "image_url": "",
            }
        ],
        "why_us": [
            {
                "title": "Natijador metodika",
                "description": "Har bir mavzu test va tahlil bilan mustahkamlanadi.",
                "icon": "book-open",
            }
        ],
        "teacher": {
            "name": "Nodir aka",
            "title": "Asosiy o'qituvchi",
            "bio": "O'quvchilarni imtihon va olimpiadalarga tayyorlash bo'yicha katta tajribaga ega.",
            "photo_url": "",
            "experience_years": 8,
        },
        "achievements": [
            {
                "title": "Grant yutug'i",
                "description": "O'quvchimiz davlat granti asosida talabalikka qabul qilindi.",
                "image_url": "",
                "student_name": "Aziza",
            }
        ],
        "location": {
            "address": "Toshkent shahri",
            "map_embed_url": "",
            "phone": "+998901234567",
            "working_hours": "Du-Sha 09:00 - 19:00",
        },
        "footer": {
            "description": "NodirTarix markazi bilan o'quv rejangizni kuchaytiring.",
            "social_links": {
                "telegram": "https://t.me/example",
            },
        },
        "seo": {
            "meta_title": "NodirTarix o'quv markazi",
            "meta_description": "Tarix, ingliz tili va aniq fanlar bo'yicha zamonaviy ta'lim markazi.",
            "og_image_url": "",
        },
    }


def _string(value):
    if value is None:
        return ""
    return str(value).strip()


def _integer(value, default=0):
    try:
        return int(value)
    except (TypeError, ValueError):
        return default


def normalize_landing_content(value):
    payload = value if isinstance(value, dict) else {}
    content = deepcopy(default_landing_content())

    branding = payload.get("branding") if isinstance(payload.get("branding"), dict) else {}
    content["branding"] = {
        "site_name": _string(branding.get("site_name")) or content["branding"]["site_name"],
        "logo_url": _string(branding.get("logo_url")),
    }

    hero = payload.get("hero") if isinstance(payload.get("hero"), dict) else {}
    content["hero"] = {
        "title": _string(hero.get("title")) or content["hero"]["title"],
        "subtitle": _string(hero.get("subtitle")) or content["hero"]["subtitle"],
        "cta_text": _string(hero.get("cta_text")) or content["hero"]["cta_text"],
    }

    stats = []
    for item in payload.get("stats", []):
        if isinstance(item, dict):
            stats.append(
                {
                    "label": _string(item.get("label")),
                    "value": _string(item.get("value")),
                }
            )
    content["stats"] = stats or content["stats"]

    courses = []
    for item in payload.get("courses", []):
        if isinstance(item, dict):
            courses.append(
                {
                    "name": _string(item.get("name")),
                    "description": _string(item.get("description")),
                    "duration": _string(item.get("duration")),
                    "price": _string(item.get("price")),
                    "image_url": _string(item.get("image_url")),
                }
            )
    content["courses"] = courses or content["courses"]

    why_us = []
    for item in payload.get("why_us", []):
        if isinstance(item, dict):
            why_us.append(
                {
                    "title": _string(item.get("title")),
                    "description": _string(item.get("description")),
                    "icon": _string(item.get("icon")),
                }
            )
    content["why_us"] = why_us or content["why_us"]

    teacher = payload.get("teacher") if isinstance(payload.get("teacher"), dict) else {}
    content["teacher"] = {
        "name": _string(teacher.get("name")) or content["teacher"]["name"],
        "title": _string(teacher.get("title")) or content["teacher"]["title"],
        "bio": _string(teacher.get("bio")) or content["teacher"]["bio"],
        "photo_url": _string(teacher.get("photo_url")),
        "experience_years": _integer(
            teacher.get("experience_years"),
            content["teacher"]["experience_years"],
        ),
    }

    achievements = []
    for item in payload.get("achievements", []):
        if isinstance(item, dict):
            achievements.append(
                {
                    "title": _string(item.get("title")),
                    "description": _string(item.get("description")),
                    "image_url": _string(item.get("image_url")),
                    "student_name": _string(item.get("student_name")),
                }
            )
    content["achievements"] = achievements or content["achievements"]

    location = payload.get("location") if isinstance(payload.get("location"), dict) else {}
    content["location"] = {
        "address": _string(location.get("address")) or content["location"]["address"],
        "map_embed_url": _string(location.get("map_embed_url")),
        "phone": _string(location.get("phone")) or content["location"]["phone"],
        "working_hours": _string(location.get("working_hours")) or content["location"]["working_hours"],
    }

    footer = payload.get("footer") if isinstance(payload.get("footer"), dict) else {}
    social_links = footer.get("social_links") if isinstance(footer.get("social_links"), dict) else {}
    content["footer"] = {
        "description": _string(footer.get("description")) or content["footer"]["description"],
        "social_links": {
            _string(key): _string(link)
            for key, link in social_links.items()
            if _string(key) and _string(link)
        },
    }
    if not content["footer"]["social_links"]:
        content["footer"]["social_links"] = {"telegram": "https://t.me/example"}

    seo = payload.get("seo") if isinstance(payload.get("seo"), dict) else {}
    content["seo"] = {
        "meta_title": _string(seo.get("meta_title")) or content["seo"]["meta_title"],
        "meta_description": _string(seo.get("meta_description")) or content["seo"]["meta_description"],
        "og_image_url": _string(seo.get("og_image_url")),
    }

    return content


class LandingContent(models.Model):
    content = models.JSONField(default=default_landing_content)
    draft_content = models.JSONField(default=default_landing_content)
    published_at = models.DateTimeField(default=timezone.now)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Landing Content"
        verbose_name_plural = "Landing Content"

    def save(self, *args, **kwargs):
        self.pk = 1
        self.content = normalize_landing_content(self.content)
        self.draft_content = normalize_landing_content(self.draft_content)
        super().save(*args, **kwargs)

    @property
    def has_unpublished_changes(self):
        return self.content != self.draft_content

    def publish(self):
        # Admin panel va CRM bir xil ma'lumotdan ishlashi uchun draftni nashr qilamiz.
        self.content = deepcopy(self.draft_content)
        self.published_at = timezone.now()

    def __str__(self) -> str:
        return "Landing Content"
