from django.conf import settings
from django.db import models

from apps.students.models import Group, Student


class AttendanceRecord(models.Model):
    class Status(models.TextChoices):
        PRESENT = "present", "Keldi"
        ABSENT = "absent", "Kelmadi"
        LATE = "late", "Kech qoldi"

    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="attendance_records",
    )
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name="attendance_records")
    group = models.ForeignKey(Group, on_delete=models.CASCADE, related_name="attendance_records")
    date = models.DateField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PRESENT)
    note = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-date", "student__first_name"]
        constraints = [
            models.UniqueConstraint(
                fields=["student", "group", "date"],
                name="unique_attendance_per_student_group_day",
            )
        ]
        indexes = [
            models.Index(fields=["teacher", "date"]),
            models.Index(fields=["student", "date"]),
            models.Index(fields=["group", "date"]),
        ]

    def __str__(self) -> str:
        return f"{self.student} - {self.date} - {self.status}"
