import calendar
from datetime import datetime
from io import BytesIO

from django.http import FileResponse
from django.shortcuts import get_object_or_404
from django.db import transaction
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.students.models import Enrollment, Group
from apps.students.weekdays import is_lesson_weekday

from .models import AttendanceRecord
from .serializers import (
    AttendanceBulkMarkSerializer,
    AttendanceByGroupQuerySerializer,
    AttendanceJournalQuerySerializer,
    AttendanceMarkSerializer,
    AttendanceRecordSerializer,
)


STATUS_CODE_MAP = {
    AttendanceRecord.Status.PRESENT: "P",
    AttendanceRecord.Status.ABSENT: "A",
    AttendanceRecord.Status.LATE: "L",
}


def get_teacher_group(group_id, teacher):
    return get_object_or_404(Group, pk=group_id, teacher=teacher, is_active=True)


def get_group_students(group):
    return (
        Enrollment.objects.filter(group=group, is_active=True, student__is_active=True)
        .select_related("student")
        .order_by("student__first_name", "student__last_name")
    )


def build_journal_payload(group, month):
    month_start = datetime.strptime(f"{month}-01", "%Y-%m-%d").date()
    _, last_day = calendar.monthrange(month_start.year, month_start.month)
    days_in_month = [month_start.replace(day=day) for day in range(1, last_day + 1)]
    class_days = [day for day in days_in_month if is_lesson_weekday(day.strftime("%A").lower(), group.days_of_week)]

    enrollments = list(get_group_students(group))
    student_ids = [enrollment.student_id for enrollment in enrollments]
    records = AttendanceRecord.objects.filter(
        teacher=group.teacher,
        group=group,
        student_id__in=student_ids,
        date__gte=class_days[0] if class_days else month_start,
        date__lte=class_days[-1] if class_days else month_start,
    ).select_related("student")

    record_map = {(record.student_id, record.date): record for record in records}
    journal_rows = []

    for enrollment in enrollments:
        student = enrollment.student
        day_cells = []
        present_count = 0
        absent_count = 0

        for day in class_days:
            record = record_map.get((student.id, day))
            status_value = record.status if record else None
            if status_value == AttendanceRecord.Status.PRESENT:
                present_count += 1
            if status_value == AttendanceRecord.Status.ABSENT:
                absent_count += 1
            day_cells.append(
                {
                    "date": day.isoformat(),
                    "day": day.day,
                    "status": status_value,
                    "code": STATUS_CODE_MAP.get(status_value, ""),
                    "note": record.note if record else "",
                }
            )

        journal_rows.append(
            {
                "student_id": student.id,
                "student_name": str(student),
                "phone_primary": student.phone_primary,
                "days": day_cells,
                "summary": {
                    "present": present_count,
                    "absent": absent_count,
                },
            }
        )

    return {
        "group": {
            "id": group.id,
            "name": group.name,
            "course_name": group.course_name,
            "days_of_week": group.days_of_week,
        },
        "month": month,
        "class_days": [{"date": day.isoformat(), "day": day.day} for day in class_days],
        "rows": journal_rows,
    }


class AttendanceMarkView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = AttendanceMarkSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        group = get_teacher_group(data["group_id"], request.user)

        enrollment = Enrollment.objects.filter(
            group=group,
            student_id=data["student_id"],
            is_active=True,
            student__is_active=True,
        ).first()
        if not enrollment:
            return Response({"detail": "O'quvchi bu guruhga biriktirilmagan."}, status=status.HTTP_400_BAD_REQUEST)

        record, _created = AttendanceRecord.objects.update_or_create(
            teacher=request.user,
            group=group,
            student_id=data["student_id"],
            date=data["date"],
            defaults={
                "status": data["status"],
                "note": data.get("note", ""),
            },
        )
        return Response(AttendanceRecordSerializer(record).data, status=status.HTTP_200_OK)


class AttendanceBulkMarkView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = AttendanceBulkMarkSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        group = get_teacher_group(data["group_id"], request.user)

        active_student_ids = set(
            Enrollment.objects.filter(group=group, is_active=True, student__is_active=True).values_list("student_id", flat=True)
        )
        payload_student_ids = {item["student_id"] for item in data["records"]}
        if not payload_student_ids.issubset(active_student_ids):
            return Response(
                {"detail": "Ba'zi o'quvchilar bu guruhga biriktirilmagan."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        saved_records = []
        with transaction.atomic():
            for item in data["records"]:
                record, _created = AttendanceRecord.objects.update_or_create(
                    teacher=request.user,
                    group=group,
                    student_id=item["student_id"],
                    date=data["date"],
                    defaults={
                        "status": item["status"],
                        "note": item.get("note", ""),
                    },
                )
                saved_records.append(record)

        return Response(AttendanceRecordSerializer(saved_records, many=True).data, status=status.HTTP_200_OK)


class AttendanceByGroupView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, group_id):
        query_serializer = AttendanceByGroupQuerySerializer(data=request.query_params)
        query_serializer.is_valid(raise_exception=True)
        group = get_teacher_group(group_id, request.user)
        target_date = query_serializer.validated_data["date"]

        enrollments = list(get_group_students(group))
        records = AttendanceRecord.objects.filter(
            teacher=request.user,
            group=group,
            date=target_date,
            student_id__in=[enrollment.student_id for enrollment in enrollments],
        )
        record_map = {record.student_id: record for record in records}

        students = []
        for enrollment in enrollments:
            student = enrollment.student
            record = record_map.get(student.id)
            students.append(
                {
                    "student_id": student.id,
                    "student_name": str(student),
                    "phone_primary": student.phone_primary,
                    "status": record.status if record else None,
                    "note": record.note if record else "",
                }
            )

        return Response(
            {
                "group": {
                    "id": group.id,
                    "name": group.name,
                    "course_name": group.course_name,
                    "days_of_week": group.days_of_week,
                    "start_time": group.start_time,
                    "end_time": group.end_time,
                },
                "date": target_date,
                "students": students,
            }
        )


class AttendanceJournalView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, group_id):
        query_serializer = AttendanceJournalQuerySerializer(data=request.query_params)
        query_serializer.is_valid(raise_exception=True)
        group = get_teacher_group(group_id, request.user)
        payload = build_journal_payload(group, query_serializer.validated_data["month"])
        return Response(payload)


class AttendanceJournalPdfView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, group_id):
        query_serializer = AttendanceJournalQuerySerializer(data=request.query_params)
        query_serializer.is_valid(raise_exception=True)
        group = get_teacher_group(group_id, request.user)
        payload = build_journal_payload(group, query_serializer.validated_data["month"])

        buffer = BytesIO()
        document = SimpleDocTemplate(buffer, pagesize=landscape(A4), leftMargin=20, rightMargin=20, topMargin=20, bottomMargin=20)
        styles = getSampleStyleSheet()
        elements = [
            Paragraph(f"{group.name} - {payload['month']} jurnal", styles["Title"]),
            Spacer(1, 12),
        ]

        table_rows = [["O'quvchi"] + [str(day["day"]) for day in payload["class_days"]] + ["P", "A"]]
        for row in payload["rows"]:
            table_rows.append(
                [row["student_name"]]
                + [cell["code"] for cell in row["days"]]
                + [str(row["summary"]["present"]), str(row["summary"]["absent"])]
            )

        table = Table(table_rows, repeatRows=1)
        table.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1d4ed8")),
                    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                    ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#94a3b8")),
                    ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                    ("BACKGROUND", (0, 1), (0, -1), colors.HexColor("#e2e8f0")),
                    ("ALIGN", (1, 0), (-1, -1), "CENTER"),
                ]
            )
        )

        # Qog'oz jurnal o'qilishi uchun jadvalni ixcham saqlaymiz.
        elements.append(table)
        document.build(elements)
        buffer.seek(0)

        return FileResponse(buffer, as_attachment=True, filename=f"attendance-journal-{group.id}-{payload['month']}.pdf")
