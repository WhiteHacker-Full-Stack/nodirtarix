from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import FinanceSettings
from .serializers import FinanceSettingsSerializer, FinanceSummaryQuerySerializer
from .services import build_finance_summary, get_finance_settings, get_month_start


class FinanceSummaryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        query_serializer = FinanceSummaryQuerySerializer(data=request.query_params)
        query_serializer.is_valid(raise_exception=True)
        month_start = get_month_start(query_serializer.validated_data.get("month"))
        return Response(build_finance_summary(request.user, month_start))


class FinanceSettingsView(generics.RetrieveUpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = FinanceSettingsSerializer
    http_method_names = ["get", "patch"]

    def get_object(self):
        return get_finance_settings()
