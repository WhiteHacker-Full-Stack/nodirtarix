from django.contrib import admin

from .models import Lead


@admin.register(Lead)
class LeadAdmin(admin.ModelAdmin):
    list_display = ("full_name", "phone", "interested_course", "status", "assigned_teacher", "created_at")
    list_filter = ("status", "assigned_teacher", "source")
    search_fields = ("first_name", "last_name", "phone", "interested_course", "message", "notes")
