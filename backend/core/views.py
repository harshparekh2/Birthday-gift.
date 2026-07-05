from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.authtoken.views import ObtainAuthToken
from rest_framework.authtoken.models import Token
from django.db.models import Count
from .models import (
    User, UploadedPaper, Question, TestAttempt, Answer,
    SystemLog, SiteSettings
)
from .serializers import (
    UserSerializer, UserCreateSerializer,
    UploadedPaperSerializer, QuestionSerializer,
    TestAttemptSerializer, AnswerSerializer,
    SystemLogSerializer, SiteSettingsSerializer
)


class IsAdminUser(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'admin'


class CustomAuthToken(ObtainAuthToken):
    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        token, created = Token.objects.get_or_create(user=user)
        SystemLog.objects.create(log_type='login', user=user, message=f'User {user.username} logged in')
        return Response({
            'token': token.key,
            'user': UserSerializer(user).data
        })


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer

    def get_permissions(self):
        if self.action == 'create':
            return [permissions.AllowAny()]
        if self.action in ['list', 'destroy']:
            return [IsAdminUser()]
        return [permissions.IsAuthenticated()]

    def get_serializer_class(self):
        if self.action == 'create':
            return UserCreateSerializer
        return UserSerializer

    @action(detail=False, methods=['get'])
    def me(self, request):
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)

    @action(detail=True, methods=['get'])
    def test_history(self, request, pk=None):
        user = self.get_object()
        test_attempts = TestAttempt.objects.filter(user=user)
        serializer = TestAttemptSerializer(test_attempts, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def toggle_active(self, request, pk=None):
        if not request.user.role == 'admin':
            return Response(status=status.HTTP_403_FORBIDDEN)
        user = self.get_object()
        user.is_active = not user.is_active
        user.save()
        return Response(UserSerializer(user).data)


class UploadedPaperViewSet(viewsets.ModelViewSet):
    queryset = UploadedPaper.objects.all()
    serializer_class = UploadedPaperSerializer

    def get_permissions(self):
        if self.action in ['destroy']:
            return [IsAdminUser()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        if self.request.user.role == 'admin':
            return UploadedPaper.objects.all()
        return UploadedPaper.objects.all()

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
        SystemLog.objects.create(
            log_type='upload',
            user=self.request.user,
            message=f'User {self.request.user.username} uploaded paper {serializer.validated_data["name"]}'
        )


class QuestionViewSet(viewsets.ModelViewSet):
    queryset = Question.objects.all()
    serializer_class = QuestionSerializer
    permission_classes = [permissions.IsAuthenticated]


class TestAttemptViewSet(viewsets.ModelViewSet):
    queryset = TestAttempt.objects.all()
    serializer_class = TestAttemptSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role == 'admin':
            return TestAttempt.objects.all()
        return TestAttempt.objects.filter(user=self.request.user)


class AnswerViewSet(viewsets.ModelViewSet):
    queryset = Answer.objects.all()
    serializer_class = AnswerSerializer
    permission_classes = [permissions.IsAuthenticated]


class SystemLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = SystemLog.objects.all()
    serializer_class = SystemLogSerializer
    permission_classes = [IsAdminUser]


class SiteSettingsViewSet(viewsets.ModelViewSet):
    queryset = SiteSettings.objects.all()
    serializer_class = SiteSettingsSerializer
    permission_classes = [IsAdminUser]

    def get_object(self):
        return SiteSettings.objects.first() or SiteSettings.objects.create()


class AdminDashboardViewSet(viewsets.ViewSet):
    permission_classes = [IsAdminUser]

    def list(self, request):
        total_users = User.objects.count()
        total_papers = UploadedPaper.objects.count()
        total_questions = Question.objects.count()
        total_tests = TestAttempt.objects.count()
        recent_activity = SystemLog.objects.select_related('user').order_by('-created_at')[:10]

        return Response({
            'total_users': total_users,
            'total_papers': total_papers,
            'total_questions': total_questions,
            'total_tests': total_tests,
            'recent_activity': SystemLogSerializer(recent_activity, many=True).data
        })
