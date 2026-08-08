from django.db import migrations
from django.utils import timezone


def backfill_group_start_date(apps, schema_editor):
    Group = apps.get_model("students", "Group")

    for group in Group.objects.all():
        if not group.created_at:
            continue

        created_date = timezone.localtime(group.created_at).date()
        if group.start_date > created_date:
            group.start_date = created_date
            group.save(update_fields=["start_date"])


class Migration(migrations.Migration):

    dependencies = [
        ("students", "0004_rename_students_gr_start_d_36bb49_idx_students_gr_start_d_823a26_idx"),
    ]

    operations = [
        migrations.RunPython(backfill_group_start_date, migrations.RunPython.noop),
    ]
