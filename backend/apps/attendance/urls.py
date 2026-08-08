from django.urls import path

from .views import (
    AttendanceBulkMarkView,
    AttendanceByGroupView,
    AttendanceJournalPdfView,
    AttendanceJournalView,
    AttendanceMarkView,
)

urlpatterns = [
    path("mark/", AttendanceMarkView.as_view(), name="attendance-mark"),
    path("mark-bulk/", AttendanceBulkMarkView.as_view(), name="attendance-mark-bulk"),
    path("by-group/<int:group_id>/", AttendanceByGroupView.as_view(), name="attendance-by-group"),
    path("journal/<int:group_id>/", AttendanceJournalView.as_view(), name="attendance-journal"),
    path("journal/<int:group_id>/export-pdf/", AttendanceJournalPdfView.as_view(), name="attendance-journal-pdf"),
]
