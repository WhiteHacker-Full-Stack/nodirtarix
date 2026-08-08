from django.contrib import admin

from .models import Enrollment, Group, Student


@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = ("first_name", "last_name", "phone_primary", "phone_secondary", "is_active", "teacher")
    list_filter = ("is_active", "teacher")
    search_fields = ("first_name", "last_name", "phone_primary", "phone_secondary")


@admin.register(Group)
class GroupAdmin(admin.ModelAdmin):
    list_display = ("name", "course_name", "monthly_price", "start_date", "start_time", "end_time", "is_active", "teacher")
    list_filter = ("is_active", "course_name", "teacher")
    search_fields = ("name", "course_name")


@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = ("student", "group", "enrolled_at", "is_active")
    list_filter = ("is_active", "group")
    search_fields = ("student__first_name", "student__last_name", "group__name")
