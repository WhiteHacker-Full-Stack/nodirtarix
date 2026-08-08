from django.contrib import admin

from .models import AttendanceRecord


@admin.register(AttendanceRecord)
class AttendanceRecordAdmin(admin.ModelAdmin):
    list_display = ("student", "group", "date", "status", "teacher")
    list_filter = ("status", "date", "teacher")
    search_fields = ("student__first_name", "student__last_name", "group__name", "note")
