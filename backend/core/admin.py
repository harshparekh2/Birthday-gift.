from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, UploadedPaper, Question, TestAttempt, Answer, SystemLog, SiteSettings


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ('username', 'email', 'role', 'is_active', 'date_joined')
    list_filter = ('role', 'is_active', 'date_joined')
    search_fields = ('username', 'email', 'first_name', 'last_name')
    fieldsets = UserAdmin.fieldsets + (
        ('Additional Info', {'fields': ('role', 'profile_picture', 'joined_date')}),
    )


@admin.register(UploadedPaper)
class UploadedPaperAdmin(admin.ModelAdmin):
    list_display = ('name', 'user', 'uploaded_at', 'parsing_status')
    list_filter = ('parsing_status', 'uploaded_at')
    search_fields = ('name', 'user__username')


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ('question_number', 'uploaded_paper', 'correct_answer')
    list_filter = ('uploaded_paper',)
    search_fields = ('question_text',)


@admin.register(TestAttempt)
class TestAttemptAdmin(admin.ModelAdmin):
    list_display = ('user', 'uploaded_paper', 'started_at', 'score', 'percentage')
    list_filter = ('started_at',)
    search_fields = ('user__username', 'uploaded_paper__name')


@admin.register(Answer)
class AnswerAdmin(admin.ModelAdmin):
    list_display = ('test_attempt', 'question', 'selected_option', 'is_correct')
    list_filter = ('is_correct',)


@admin.register(SystemLog)
class SystemLogAdmin(admin.ModelAdmin):
    list_display = ('log_type', 'user', 'created_at')
    list_filter = ('log_type', 'created_at')


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    list_display = ('website_title', 'updated_at')
