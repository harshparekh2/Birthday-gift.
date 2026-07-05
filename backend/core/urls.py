from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    UserViewSet, UploadedPaperViewSet, QuestionViewSet, TestAttemptViewSet,
    AnswerViewSet, SystemLogViewSet, SiteSettingsViewSet, AdminDashboardViewSet,
    CustomAuthToken
)

router = DefaultRouter()
router.register(r'users', UserViewSet)
router.register(r'papers', UploadedPaperViewSet)
router.register(r'questions', QuestionViewSet)
router.register(r'test-attempts', TestAttemptViewSet)
router.register(r'answers', AnswerViewSet)
router.register(r'logs', SystemLogViewSet)
router.register(r'settings', SiteSettingsViewSet, basename='settings')
router.register(r'admin-dashboard', AdminDashboardViewSet, basename='admin-dashboard')

urlpatterns = [
    path('api-token-auth/', CustomAuthToken.as_view(), name='api-token-auth'),
    path('', include(router.urls)),
]
