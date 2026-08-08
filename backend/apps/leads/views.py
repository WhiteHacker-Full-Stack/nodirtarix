from django.db.models import Q
from django.utils.decorators import method_decorator
from django_ratelimit.decorators import ratelimit
from rest_framework import permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Lead
from .serializers import LeadSerializer, PrivateLeadUpdateSerializer, PublicLeadCreateSerializer


class LeadViewSet(viewsets.ModelViewSet):
    queryset = Lead.objects.select_related("assigned_teacher")
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    def get_queryset(self):
        queryset = self.queryset.filter(
            Q(assigned_teacher=self.request.user) | Q(assigned_teacher__isnull=True)
        )

        status_filter = self.request.query_params.get("status", "").strip()
        search = self.request.query_params.get("search", "").strip()

        if status_filter and status_filter != "all":
            queryset = queryset.filter(status=status_filter)

        if search:
            queryset = queryset.filter(
                Q(first_name__icontains=search)
                | Q(last_name__icontains=search)
                | Q(phone__icontains=search)
                | Q(interested_course__icontains=search)
            )

        return queryset

    def get_serializer_class(self):
        if self.action in {"partial_update", "update"}:
            return PrivateLeadUpdateSerializer
        return LeadSerializer

    def perform_create(self, serializer):
        serializer.save(assigned_teacher=self.request.user, source="manual")

@method_decorator(ratelimit(key="ip", rate="3/h", method="POST", block=False), name="dispatch")
class PublicLeadCreateView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        if getattr(request, "limited", False):
            return Response(
                {"success": False, "message": "Juda ko'p so'rov yuborildi. Keyinroq urinib ko'ring."},
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )

        serializer = PublicLeadCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"success": True, "message": "So'rovingiz qabul qilindi"},
            status=status.HTTP_201_CREATED,
        )
