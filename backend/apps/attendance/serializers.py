from django.utils.dateparse import parse_date
from rest_framework import serializers

from .models import AttendanceRecord


class AttendanceRecordSerializer(serializers.ModelSerializer):
    student_name = serializers.SerializerMethodField()
    group_name = serializers.CharField(source="group.name", read_only=True)

    def get_student_name(self, obj):
        return str(obj.student)

    class Meta:
        model = AttendanceRecord
        fields = [
            "id",
            "teacher",
            "student",
            "student_name",
            "group",
            "group_name",
            "date",
            "status",
            "note",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "teacher", "created_at", "updated_at", "student_name", "group_name"]


class AttendanceMarkSerializer(serializers.Serializer):
    student_id = serializers.IntegerField()
    group_id = serializers.IntegerField()
    date = serializers.DateField()
    status = serializers.ChoiceField(choices=AttendanceRecord.Status.choices)
    note = serializers.CharField(required=False, allow_blank=True)


class AttendanceBulkRecordSerializer(serializers.Serializer):
    student_id = serializers.IntegerField()
    status = serializers.ChoiceField(choices=AttendanceRecord.Status.choices)
    note = serializers.CharField(required=False, allow_blank=True)


class AttendanceBulkMarkSerializer(serializers.Serializer):
    group_id = serializers.IntegerField()
    date = serializers.DateField()
    records = AttendanceBulkRecordSerializer(many=True)


class AttendanceByGroupQuerySerializer(serializers.Serializer):
    date = serializers.DateField()


class AttendanceJournalQuerySerializer(serializers.Serializer):
    month = serializers.CharField()

    def validate_month(self, value):
        parsed_date = parse_date(f"{value}-01")
        if not parsed_date:
            raise serializers.ValidationError("Month YYYY-MM formatida bo'lishi kerak.")
        return value
