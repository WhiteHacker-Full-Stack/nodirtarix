from datetime import date
from decimal import Decimal

from rest_framework import serializers

from .models import FinanceSettings


class FinanceSettingsSerializer(serializers.ModelSerializer):
    owner_percentage = serializers.SerializerMethodField()

    def get_owner_percentage(self, obj):
        return float(Decimal("100.00") - obj.split_percentage)

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data["split_percentage"] = float(instance.split_percentage)
        return data

    def validate_split_percentage(self, value):
        if value < 0 or value > 100:
            raise serializers.ValidationError("Foiz 0 va 100 oralig'ida bo'lishi kerak.")
        return value

    class Meta:
        model = FinanceSettings
        fields = ["id", "split_percentage", "owner_percentage", "created_at", "updated_at"]
        read_only_fields = ["id", "owner_percentage", "created_at", "updated_at"]


class FinanceSummaryQuerySerializer(serializers.Serializer):
    month = serializers.CharField(required=False)

    def validate_month(self, value):
        try:
            year, month = value.split("-")
            date(int(year), int(month), 1)
        except (TypeError, ValueError):
            raise serializers.ValidationError("Month YYYY-MM formatida bo'lishi kerak.")
        return value
