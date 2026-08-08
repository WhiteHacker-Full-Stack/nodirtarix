from decimal import Decimal

from django.db import models


class FinanceSettings(models.Model):
    split_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=Decimal("50.00"))
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Finance Settings"
        verbose_name_plural = "Finance Settings"

    def save(self, *args, **kwargs):
        # Global bitta yozuv ishlatamiz, shu bois bir xil primary key saqlanadi.
        self.pk = 1
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"Finance Settings ({self.split_percentage}%)"
