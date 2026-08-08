from django.urls import path

from .views import LandingAssetUploadView, LandingContentView


urlpatterns = [
    path("", LandingContentView.as_view(), name="landing-content"),
    path("upload/", LandingAssetUploadView.as_view(), name="landing-content-upload"),
]
