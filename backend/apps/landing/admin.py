from django.contrib import admin

from .models import LandingContent


@admin.register(LandingContent)
class LandingContentAdmin(admin.ModelAdmin):
    list_display = ("id", "published_at", "updated_at")
    readonly_fields = ("published_at", "created_at", "updated_at")
