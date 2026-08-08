WEEKDAY_ALIASES = {
    "monday": {"monday", "mon"},
    "tuesday": {"tuesday", "tue"},
    "wednesday": {"wednesday", "wed"},
    "thursday": {"thursday", "thu"},
    "friday": {"friday", "fri"},
    "saturday": {"saturday", "sat"},
    "sunday": {"sunday", "sun"},
}


def normalize_weekday(day):
    value = str(day).lower()
    for normalized, aliases in WEEKDAY_ALIASES.items():
        if value in aliases:
            return normalized
    return value


def is_lesson_weekday(weekday, days_of_week):
    normalized_weekday = normalize_weekday(weekday)
    normalized_days = {normalize_weekday(day) for day in (days_of_week or [])}
    return normalized_weekday in normalized_days
