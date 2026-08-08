import os
from uuid import uuid4

from django.core.files.storage import default_storage
from django.utils.text import slugify
from rest_framework import generics, permissions, status
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import LandingContent
from .serializers import LandingAssetUploadSerializer, LandingContentPublicSerializer, LandingContentSerializer


def get_landing_content():
    landing_content, _created = LandingContent.objects.get_or_create(pk=1)
    return landing_content


class LandingContentView(generics.RetrieveUpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = LandingContentSerializer
    http_method_names = ["get", "patch"]

    def get_object(self):
        return get_landing_content()


class LandingAssetUploadView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        serializer = LandingAssetUploadSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        asset = serializer.validated_data["file"]
        folder = slugify(serializer.validated_data.get("folder") or "assets") or "assets"
        extension = os.path.splitext(asset.name)[1].lower() or ".jpg"
        file_name = f"{uuid4().hex}{extension}"
        file_path = default_storage.save(f"landing/{folder}/{file_name}", asset)
        file_url = request.build_absolute_uri(default_storage.url(file_path))

        return Response({"url": file_url, "path": file_path}, status=status.HTTP_201_CREATED)


class PublicLandingContentView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, _request):
        landing_content = get_landing_content()
        return Response(LandingContentPublicSerializer(landing_content).data)
