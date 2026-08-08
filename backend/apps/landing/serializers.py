from copy import deepcopy

from rest_framework import serializers

from .models import LandingContent, normalize_landing_content


class LandingContentSerializer(serializers.ModelSerializer):
    has_unpublished_changes = serializers.BooleanField(read_only=True)
    publish = serializers.BooleanField(write_only=True, required=False, default=False)

    class Meta:
        model = LandingContent
        fields = [
            "id",
            "content",
            "draft_content",
            "has_unpublished_changes",
            "publish",
            "published_at",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "has_unpublished_changes", "published_at", "created_at", "updated_at"]

    def validate_content(self, value):
        return normalize_landing_content(value)

    def validate_draft_content(self, value):
        return normalize_landing_content(value)

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data["content"] = normalize_landing_content(data["content"])
        data["draft_content"] = normalize_landing_content(data["draft_content"])
        return data

    def update(self, instance, validated_data):
        publish = validated_data.pop("publish", False)

        if "content" in validated_data:
            instance.content = validated_data["content"]

        if "draft_content" in validated_data:
            instance.draft_content = validated_data["draft_content"]

        if publish:
            if "draft_content" not in validated_data:
                instance.draft_content = deepcopy(instance.content)
            instance.publish()

        instance.save()
        return instance


class LandingContentPublicSerializer(serializers.ModelSerializer):
    class Meta:
        model = LandingContent
        fields = ["content"]

    def to_representation(self, instance):
        return normalize_landing_content(instance.content)


class LandingAssetUploadSerializer(serializers.Serializer):
    file = serializers.FileField()
    folder = serializers.CharField(required=False, allow_blank=True, max_length=64)

    def validate_file(self, value):
        if not getattr(value, "content_type", "").startswith("image/"):
            raise serializers.ValidationError("Faqat rasm faylini yuklash mumkin.")
        return value
