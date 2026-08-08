import re

from rest_framework import serializers

from .models import Lead


PHONE_REGEX = re.compile(r"^\+?\d{9,15}$")


def normalize_phone(phone: str) -> str:
    return re.sub(r"[^\d+]", "", phone)


class LeadSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)

    def validate_phone(self, value):
        normalized = normalize_phone(value)
        if not PHONE_REGEX.match(normalized):
            raise serializers.ValidationError("Telefon raqami noto'g'ri formatda.")
        return normalized

    class Meta:
        model = Lead
        fields = [
            "id",
            "assigned_teacher",
            "first_name",
            "last_name",
            "full_name",
            "phone",
            "interested_course",
            "message",
            "status",
            "status_display",
            "source",
            "notes",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "assigned_teacher", "full_name", "status_display", "source", "created_at", "updated_at"]


class PublicLeadCreateSerializer(serializers.ModelSerializer):
    def validate_phone(self, value):
        normalized = normalize_phone(value)
        if not PHONE_REGEX.match(normalized):
            raise serializers.ValidationError("Telefon raqami noto'g'ri formatda.")
        return normalized

    class Meta:
        model = Lead
        fields = ["first_name", "last_name", "phone", "interested_course", "message"]

    def create(self, validated_data):
        return Lead.objects.create(source="landing", status=Lead.Status.NEW, **validated_data)


class PrivateLeadUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lead
        fields = ["status", "notes"]
