from django.db import IntegrityError
from django.db.models import Count, Q
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Enrollment, Group, Student
from .serializers import EnrollStudentSerializer, GroupSerializer, GroupStudentSerializer, StudentSerializer


class TeacherOwnedViewSet(viewsets.ModelViewSet):
    def get_queryset(self):
        return self.queryset.filter(teacher=self.request.user)

    def perform_create(self, serializer):
        serializer.save(teacher=self.request.user)


class StudentViewSet(TeacherOwnedViewSet):
    serializer_class = StudentSerializer
    queryset = Student.objects.select_related("teacher").annotate(
        active_groups_count=Count("enrollments", filter=Q(enrollments__is_active=True), distinct=True)
    )

    def get_queryset(self):
        queryset = super().get_queryset().filter(is_active=True)
        search = self.request.query_params.get("search", "").strip()
        if search:
            queryset = queryset.filter(
                Q(first_name__icontains=search)
                | Q(last_name__icontains=search)
                | Q(phone_primary__icontains=search)
                | Q(phone_secondary__icontains=search)
            )
        return queryset

    def perform_destroy(self, instance):
        instance.is_active = False
        instance.save(update_fields=["is_active", "updated_at"])
        instance.enrollments.filter(is_active=True).update(is_active=False)


class GroupViewSet(TeacherOwnedViewSet):
    serializer_class = GroupSerializer
    queryset = Group.objects.select_related("teacher").annotate(
        student_count=Count("enrollments", filter=Q(enrollments__is_active=True), distinct=True)
    )

    def get_queryset(self):
        return super().get_queryset().filter(is_active=True)

    def perform_destroy(self, instance):
        instance.is_active = False
        instance.save(update_fields=["is_active", "updated_at"])
        instance.enrollments.filter(is_active=True).update(is_active=False)

    @action(detail=True, methods=["get"], url_path="students")
    def students(self, request, pk=None):
        group = self.get_object()
        enrollments = group.enrollments.filter(is_active=True, student__is_active=True).select_related("student")
        serializer = GroupStudentSerializer(enrollments, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=["post"], url_path="enroll")
    def enroll(self, request, pk=None):
        group = self.get_object()
        serializer = EnrollStudentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        student = Student.objects.filter(
            pk=serializer.validated_data["student_id"],
            teacher=request.user,
            is_active=True,
        ).first()
        if not student:
            return Response({"detail": "O'quvchi topilmadi."}, status=status.HTTP_404_NOT_FOUND)

        try:
            enrollment, created = Enrollment.objects.get_or_create(
                student=student,
                group=group,
                defaults={"is_active": True},
            )
        except IntegrityError:
            enrollment = Enrollment.objects.filter(student=student, group=group).first()
            created = False

        if not created and enrollment.is_active:
            return Response(
                {"detail": "O'quvchi allaqachon guruhga biriktirilgan."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not created:
            enrollment.is_active = True
            enrollment.save(update_fields=["is_active", "updated_at"])

        return Response(GroupStudentSerializer(enrollment).data, status=status.HTTP_200_OK)

    @action(detail=True, methods=["delete"], url_path="unenroll")
    def unenroll(self, request, pk=None):
        group = self.get_object()
        serializer = EnrollStudentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        enrollment = Enrollment.objects.filter(
            group=group,
            student_id=serializer.validated_data["student_id"],
            is_active=True,
        ).first()
        if not enrollment:
            return Response({"detail": "Aktiv enrollment topilmadi."}, status=status.HTTP_404_NOT_FOUND)

        enrollment.is_active = False
        enrollment.save(update_fields=["is_active", "updated_at"])
        return Response(status=status.HTTP_204_NO_CONTENT)
