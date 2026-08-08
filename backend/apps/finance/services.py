from calendar import monthrange
from datetime import date
from decimal import Decimal, ROUND_HALF_UP

from django.db.models import Count, Q

from apps.students.models import Group

from .models import FinanceSettings


UZBEK_MONTHS = {
    1: "Yanvar",
    2: "Fevral",
    3: "Mart",
    4: "Aprel",
    5: "May",
    6: "Iyun",
    7: "Iyul",
    8: "Avgust",
    9: "Sentabr",
    10: "Oktabr",
    11: "Noyabr",
    12: "Dekabr",
}


def get_month_start(month_value: str | None) -> date:
    if month_value:
        year, month = month_value.split("-")
        return date(int(year), int(month), 1)

    today = date.today()
    return date(today.year, today.month, 1)


def get_month_end(month_start: date) -> date:
    return month_start.replace(day=monthrange(month_start.year, month_start.month)[1])


def get_finance_settings() -> FinanceSettings:
    settings_obj, _created = FinanceSettings.objects.get_or_create(pk=1)
    return settings_obj


def decimal_to_uzs(value: Decimal) -> int:
    return int(value.quantize(Decimal("1"), rounding=ROUND_HALF_UP))


def decimal_to_number(value: Decimal):
    quantized = value.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    if quantized == quantized.to_integral():
        return int(quantized)
    return float(quantized)


def get_month_label(month_start: date) -> str:
    return f"{UZBEK_MONTHS[month_start.month]} {month_start.year}"


def build_finance_summary(teacher, month_start: date):
    month_end = get_month_end(month_start)
    settings_obj = get_finance_settings()

    groups = (
        Group.objects.filter(
            teacher=teacher,
            is_active=True,
            start_date__lte=month_end,
        )
        .annotate(
            active_student_count=Count(
                "enrollments",
                filter=Q(enrollments__is_active=True, enrollments__student__is_active=True),
                distinct=True,
            )
        )
        .order_by("name")
    )

    group_rows = []
    total_expected = Decimal("0")

    for group in groups:
        expected_revenue = Decimal(group.active_student_count) * group.monthly_price
        total_expected += expected_revenue
        group_rows.append(
            {
                "group_id": group.id,
                "group_name": group.name,
                "course_name": group.course_name,
                "student_count": group.active_student_count,
                "monthly_price": decimal_to_uzs(group.monthly_price),
                "expected_revenue": decimal_to_uzs(expected_revenue),
            }
        )

    teacher_share = total_expected * (settings_obj.split_percentage / Decimal("100"))
    owner_share = total_expected - teacher_share

    return {
        "month": month_start.strftime("%Y-%m"),
        "label": get_month_label(month_start),
        "groups": group_rows,
        "total_expected": decimal_to_uzs(total_expected),
        "split_percentage": decimal_to_number(settings_obj.split_percentage),
        "teacher_share": decimal_to_uzs(teacher_share),
        "owner_share": decimal_to_uzs(owner_share),
        "currency": "UZS",
    }
