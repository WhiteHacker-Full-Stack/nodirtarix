from django.db.models import Count, Q
from django.utils import timezone
from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.attendance.models import AttendanceRecord
from apps.finance.services import build_finance_summary, get_month_start
from apps.leads.models import Lead
from apps.students.models import Group, Student
from apps.students.weekdays import is_lesson_weekday


WEEKDAY_NAMES = {
    0: "monday",
    1: "tuesday",
    2: "wednesday",
    3: "thursday",
    4: "friday",
    5: "saturday",
    6: "sunday",
}


class DashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        today = timezone.localdate()
        weekday = WEEKDAY_NAMES[today.weekday()]
        month_start = get_month_start(today.strftime("%Y-%m"))
        finance_summary = build_finance_summary(request.user, month_start)

        candidate_classes = list(
            Group.objects.filter(
                teacher=request.user,
                is_active=True,
                start_date__lte=today,
            )
            .annotate(
                active_student_count=Count(
                    "enrollments",
                    filter=Q(enrollments__is_active=True, enrollments__student__is_active=True),
                    distinct=True,
                )
            )
            .order_by("start_time", "name")
        )
        classes = [group for group in candidate_classes if is_lesson_weekday(weekday, group.days_of_week)]

        class_group_ids = [group.id for group in classes]
        attendance_counts = {
            item["group_id"]: item["record_count"]
            for item in AttendanceRecord.objects.filter(
                teacher=request.user,
                date=today,
                group_id__in=class_group_ids,
            )
            .values("group_id")
            .annotate(record_count=Count("id"))
        }

        today_classes = []
        for group in classes:
            marked_count = attendance_counts.get(group.id, 0)
            today_classes.append(
                {
                    "group_id": group.id,
                    "group_name": group.name,
                    "course_name": group.course_name,
                    "start_time": group.start_time.strftime("%H:%M"),
                    "end_time": group.end_time.strftime("%H:%M"),
                    "student_count": group.active_student_count,
                    "attendance_marked": group.active_student_count > 0 and marked_count >= group.active_student_count,
                }
            )

        total_groups = Group.objects.filter(teacher=request.user).count()
        active_groups = Group.objects.filter(teacher=request.user, is_active=True).count()
        total_students = Student.objects.filter(teacher=request.user).count()
        active_students = Student.objects.filter(teacher=request.user, is_active=True).count()
        new_leads_count = Lead.objects.filter(
            Q(assigned_teacher=request.user) | Q(assigned_teacher__isnull=True),
            status=Lead.Status.NEW,
        ).count()

        return Response(
            {
                "today": {
                    "date": today.isoformat(),
                    "weekday": weekday,
                    "classes": today_classes,
                },
                "current_month": {
                    "label": finance_summary["label"],
                    "total_expected": finance_summary["total_expected"],
                    "teacher_share": finance_summary["teacher_share"],
                    "owner_share": finance_summary["owner_share"],
                    "split_percentage": finance_summary["split_percentage"],
                },
                "stats": {
                    "total_groups": total_groups,
                    "active_groups": active_groups,
                    "total_students": total_students,
                    "active_students": active_students,
                },
                "new_leads_count": new_leads_count,
            }
        )
