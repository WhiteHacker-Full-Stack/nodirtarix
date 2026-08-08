from django.contrib import admin
from django.http import JsonResponse
from django.conf import settings
from django.conf.urls.static import static
from django.urls import include, path

from apps.finance.views import FinanceSettingsView
from apps.landing.views import PublicLandingContentView
from apps.leads.views import PublicLeadCreateView


def health_check(_request):
    return JsonResponse({"status": "ok", "service": "crm-backend"})


urlpatterns = [
    path(f"{settings.ADMIN_URL}/", admin.site.urls),
    path("health/", health_check, name="health-check"),
    path("api/v1/auth/", include("apps.users.urls")),
    path("api/v1/dashboard/", include("apps.dashboard.urls")),
    path("api/v1/", include("apps.students.urls")),
    path("api/v1/public/leads/", PublicLeadCreateView.as_view(), name="public-leads"),
    path("api/v1/public/landing-content/", PublicLandingContentView.as_view(), name="public-landing-content"),
    path("api/v1/settings/", FinanceSettingsView.as_view(), name="finance-settings"),
    path("api/v1/landing/public/", PublicLandingContentView.as_view(), name="landing-public-content"),
    path("api/v1/landing-content/", include("apps.landing.urls")),
    path("api/v1/attendance/", include("apps.attendance.urls")),
    path("api/v1/finance/", include("apps.finance.urls")),
    path("api/v1/leads/", include("apps.leads.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
