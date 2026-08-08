from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("students", "0002_initial"),
    ]

    operations = [
        migrations.RenameField(
            model_name="group",
            old_name="valid_until",
            new_name="start_date",
        ),
        migrations.RemoveIndex(
            model_name="group",
            name="students_gr_valid_u_08a067_idx",
        ),
        migrations.AddIndex(
            model_name="group",
            index=models.Index(fields=["start_date"], name="students_gr_start_d_36bb49_idx"),
        ),
    ]
