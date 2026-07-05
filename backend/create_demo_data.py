import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from core.models import User, UploadedPaper, Question, SystemLog


def create_demo_data():
    # First, get the admin user
    admin = User.objects.get(username='admin')

    # Create a demo paper
    paper, created = UploadedPaper.objects.get_or_create(
        name='Demo NEET Test Paper',
        user=admin,
        defaults={
            'parsing_status': 'completed'
        }
    )

    if created:
        # Create some demo questions
        questions_data = [
            {
                'question_number': 1,
                'question_text': 'Which of the following is the correct order of increasing atomic radius?',
                'option_a': 'F < O < N < C',
                'option_b': 'C < N < O < F',
                'option_c': 'F < C < N < O',
                'option_d': 'O < N < F < C',
                'correct_answer': 'A'
            },
            {
                'question_number': 2,
                'question_text': 'The pH of a neutral solution at 25°C is:',
                'option_a': '0',
                'option_b': '7',
                'option_c': '14',
                'option_d': '1',
                'correct_answer': 'B'
            },
            {
                'question_number': 3,
                'question_text': 'Which cell organelle is known as the "powerhouse of the cell"?',
                'option_a': 'Nucleus',
                'option_b': 'Golgi Apparatus',
                'option_c': 'Mitochondria',
                'option_d': 'Endoplasmic Reticulum',
                'correct_answer': 'C'
            },
            {
                'question_number': 4,
                'question_text': 'The SI unit of force is:',
                'option_a': 'Joule',
                'option_b': 'Newton',
                'option_c': 'Watt',
                'option_d': 'Pascal',
                'correct_answer': 'B'
            }
        ]

        for q_data in questions_data:
            Question.objects.get_or_create(
                uploaded_paper=paper,
                question_number=q_data['question_number'],
                defaults=q_data
            )

        SystemLog.objects.create(
            log_type='upload',
            user=admin,
            message='Created demo test paper'
        )
        print('Demo data created successfully!')
    else:
        print('Demo data already exists!')


if __name__ == '__main__':
    create_demo_data()
