from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone


class User(AbstractUser):
    ROLE_CHOICES = [
        ('student', 'Student'),
        ('admin', 'Admin'),
    ]
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='student')
    profile_picture = models.ImageField(upload_to='profile_pics/', null=True, blank=True)
    is_active = models.BooleanField(default=True)
    joined_date = models.DateTimeField(default=timezone.now)


class UploadedPaper(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='uploaded_papers')
    question_paper = models.FileField(upload_to='question_papers/')
    answer_key = models.FileField(upload_to='answer_keys/', null=True, blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    name = models.CharField(max_length=255)
    parsing_status = models.CharField(max_length=50, default='pending')
    error_message = models.TextField(null=True, blank=True)


class Question(models.Model):
    uploaded_paper = models.ForeignKey(UploadedPaper, on_delete=models.CASCADE, related_name='questions')
    question_number = models.IntegerField()
    question_text = models.TextField()
    option_a = models.TextField()
    option_b = models.TextField()
    option_c = models.TextField()
    option_d = models.TextField()
    correct_answer = models.CharField(max_length=1)
    has_image = models.BooleanField(default=False)
    image = models.ImageField(upload_to='question_images/', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)


class TestAttempt(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='test_attempts')
    uploaded_paper = models.ForeignKey(UploadedPaper, on_delete=models.CASCADE, related_name='test_attempts')
    started_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    total_questions = models.IntegerField()
    correct_answers = models.IntegerField(default=0)
    wrong_answers = models.IntegerField(default=0)
    skipped_questions = models.IntegerField(default=0)
    score = models.FloatField(default=0.0)
    percentage = models.FloatField(default=0.0)
    time_taken = models.IntegerField(null=True, blank=True)


class Answer(models.Model):
    test_attempt = models.ForeignKey(TestAttempt, on_delete=models.CASCADE, related_name='answers')
    question = models.ForeignKey(Question, on_delete=models.CASCADE)
    selected_option = models.CharField(max_length=1, null=True, blank=True)
    is_correct = models.BooleanField(null=True, blank=True)
    answered_at = models.DateTimeField(auto_now=True)


class SystemLog(models.Model):
    LOG_TYPE_CHOICES = [
        ('upload', 'Upload'),
        ('login', 'Login'),
        ('parsing', 'Parsing'),
        ('error', 'Error'),
    ]
    log_type = models.CharField(max_length=20, choices=LOG_TYPE_CHOICES)
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)


class SiteSettings(models.Model):
    website_title = models.CharField(max_length=255, default='NEET Mock Test Platform')
    welcome_message = models.TextField(default='Welcome to your NEET Mock Test Platform!')
    homepage_quote = models.TextField(default='Success is the sum of small efforts repeated day in and day out.')
    logo = models.ImageField(upload_to='site_logo/', null=True, blank=True)
    accent_color = models.CharField(max_length=20, default='#ec4899')
    updated_at = models.DateTimeField(auto_now=True)
