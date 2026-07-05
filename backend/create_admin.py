import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from core.models import User

if not User.objects.filter(username='Harsh').exists():
    user = User.objects.create_superuser(
        username='Harsh',
        email='harshparekh726@gmail.com',
        password='Harsh@911',
        role='admin'
    )
    print('Admin user created!')
else:
    print('Admin user already exists!')
