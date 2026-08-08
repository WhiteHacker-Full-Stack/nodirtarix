from django.conf import settings
from django.db import models


class Student(models.Model):
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="students",
    )
    first_name = models.CharField(max_length=120)
    last_name = models.CharField(max_length=120)
    phone_primary = models.CharField(max_length=20, blank=True)
    phone_secondary = models.CharField(max_length=20, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    groups = models.ManyToManyField("Group", through="Enrollment", related_name="students")

    class Meta:
        ordering = ["first_name", "last_name"]
        indexes = [
            models.Index(fields=["teacher", "is_active"]),
            models.Index(fields=["teacher", "created_at"]),
            models.Index(fields=["phone_primary"]),
            models.Index(fields=["phone_secondary"]),
        ]

    def __str__(self) -> str:
        return f"{self.first_name} {self.last_name}".strip()


class Group(models.Model):
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="teaching_groups",
    )
    name = models.CharField(max_length=120)
    course_name = models.CharField(max_length=120)
    monthly_price = models.DecimalField(max_digits=12, decimal_places=2)
    days_of_week = models.JSONField(default=list)
    start_time = models.TimeField()
    end_time = models.TimeField()
    start_date = models.DateField()
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]
        indexes = [
            models.Index(fields=["teacher", "is_active"]),
            models.Index(fields=["teacher", "course_name"]),
            models.Index(fields=["start_date"]),
        ]

    def __str__(self) -> str:
        return self.name


class Enrollment(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name="enrollments")
    group = models.ForeignKey(Group, on_delete=models.CASCADE, related_name="enrollments")
    enrolled_at = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-enrolled_at"]
        constraints = [
            models.UniqueConstraint(fields=["student", "group"], name="unique_student_group_enrollment")
        ]
        indexes = [
            models.Index(fields=["group", "is_active"]),
            models.Index(fields=["student", "is_active"]),
        ]

    def __str__(self) -> str:
        return f"{self.student} - {self.group}"
