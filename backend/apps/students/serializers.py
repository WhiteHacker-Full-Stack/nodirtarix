from rest_framework import serializers

from .models import Enrollment, Group, Student
from .weekdays import normalize_weekday


class StudentSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()
    active_groups_count = serializers.SerializerMethodField()

    def get_full_name(self, obj):
        return str(obj)

    def get_active_groups_count(self, obj):
        annotated_count = getattr(obj, "active_groups_count", None)
        if annotated_count is not None:
            return annotated_count
        return obj.enrollments.filter(is_active=True).count()

    class Meta:
        model = Student
        fields = [
            "id",
            "teacher",
            "first_name",
            "last_name",
            "full_name",
            "phone_primary",
            "phone_secondary",
            "is_active",
            "active_groups_count",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "teacher", "created_at", "updated_at", "full_name", "active_groups_count"]


class GroupSerializer(serializers.ModelSerializer):
    student_count = serializers.SerializerMethodField()

    def get_student_count(self, obj):
        annotated_count = getattr(obj, "student_count", None)
        if annotated_count is not None:
            return annotated_count
        return obj.enrollments.filter(is_active=True).count()

    def validate_days_of_week(self, value):
        allowed_days = {
            "monday",
            "tuesday",
            "wednesday",
            "thursday",
            "friday",
            "saturday",
            "sunday",
        }
        normalized_days = [normalize_weekday(day) for day in value]
        if not normalized_days:
            raise serializers.ValidationError("Kamida bitta dars kuni tanlanishi kerak.")
        if len(set(normalized_days)) != len(normalized_days):
            raise serializers.ValidationError("Dars kunlari takrorlanmasligi kerak.")
        if any(day not in allowed_days for day in normalized_days):
            raise serializers.ValidationError("Dars kunlari noto'g'ri formatda yuborildi.")
        return normalized_days

    def validate(self, attrs):
        teacher = self.instance.teacher if self.instance else self.context["request"].user
        start_time = attrs.get("start_time", getattr(self.instance, "start_time", None))
        end_time = attrs.get("end_time", getattr(self.instance, "end_time", None))
        days_of_week = attrs.get("days_of_week", getattr(self.instance, "days_of_week", []))

        if start_time and end_time and start_time >= end_time:
            raise serializers.ValidationError(
                {"end_time": "Dars tugash vaqti boshlanish vaqtidan keyin bo'lishi kerak."}
            )

        queryset = Group.objects.filter(teacher=teacher, is_active=True)
        if self.instance:
            queryset = queryset.exclude(pk=self.instance.pk)

        if start_time and end_time and days_of_week:
            time_overlaps = queryset.filter(
                start_time__lt=end_time,
                end_time__gt=start_time,
            )
            selected_days = set(days_of_week)
            conflict_exists = any(
                selected_days.intersection(existing_group.days_of_week or [])
                for existing_group in time_overlaps
            )
            if conflict_exists:
                raise serializers.ValidationError({"non_field_errors": ["O'qituvchi bu vaqtda band"]})

        return attrs

    class Meta:
        model = Group
        fields = [
            "id",
            "teacher",
            "name",
            "course_name",
            "monthly_price",
            "days_of_week",
            "start_time",
            "end_time",
            "start_date",
            "student_count",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "teacher", "created_at", "updated_at", "student_count"]


class EnrollmentSerializer(serializers.ModelSerializer):
    student_name = serializers.SerializerMethodField()
    group_name = serializers.CharField(source="group.name", read_only=True)

    def get_student_name(self, obj):
        return str(obj.student)

    class Meta:
        model = Enrollment
        fields = [
            "id",
            "student",
            "student_name",
            "group",
            "group_name",
            "enrolled_at",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "student_name",
            "group_name",
            "enrolled_at",
            "created_at",
            "updated_at",
        ]


class GroupStudentSerializer(serializers.ModelSerializer):
    student_id = serializers.IntegerField(source="student.id", read_only=True)
    first_name = serializers.CharField(source="student.first_name", read_only=True)
    last_name = serializers.CharField(source="student.last_name", read_only=True)
    phone_primary = serializers.CharField(source="student.phone_primary", read_only=True)
    phone_secondary = serializers.CharField(source="student.phone_secondary", read_only=True)
    full_name = serializers.SerializerMethodField()

    def get_full_name(self, obj):
        return str(obj.student)

    class Meta:
        model = Enrollment
        fields = [
            "id",
            "student_id",
            "first_name",
            "last_name",
            "full_name",
            "phone_primary",
            "phone_secondary",
            "enrolled_at",
            "is_active",
        ]


class EnrollStudentSerializer(serializers.Serializer):
    student_id = serializers.IntegerField()
