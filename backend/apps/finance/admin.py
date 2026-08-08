from django.contrib import admin

from .models import FinanceSettings


@admin.register(FinanceSettings)
class FinanceSettingsAdmin(admin.ModelAdmin):
    list_display = ("split_percentage", "updated_at")
