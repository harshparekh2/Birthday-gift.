# HPverse 💕

A beautiful NEET mock test platform built as a gift from Harsh to Sakshi!

## Tech Stack

### Frontend
- React 18 + TypeScript
- Vite (build tool)
- Tailwind CSS (styling)
- React Router (routing)
- Axios (API client)

### Backend
- Django
- Django REST Framework
- SQLite (database)
- PyMuPDF + pdfplumber (PDF processing)

## Local Development

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
python manage.py migrate
python create_admin.py
python create_demo_data.py
python manage.py runserver
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## Deployment Recommendations

### For HPverse, I recommend this setup:

1. **Frontend**: Deploy to **Vercel**
2. **Backend**: Deploy to **Render.com**

Why this combination? 🚀

### Why Vercel for Frontend?
- **Easiest deployment for Vite/React apps** - just push your repo!
- Automatic HTTPS
- Lightning-fast CDN
- Built-in preview deployments
- Perfect for React/Vite apps

### Why Render for Backend?
- **Easy Django deployment** - works with gunicorn
- Free tier available
- Automatic HTTPS
- Great for small-scale apps like HPverse
- Supports SQLite (though if you scale later you can switch to PostgreSQL)

## Deployment Steps

### Step 1: Deploy Backend to Render
1. Create a [Render.com](https://render.com) account
2. Create a new **Web Service**
3. Connect your GitHub repo
4. Set:
   - **Root Directory**: `backend`
   - **Runtime**: Python
   - **Build Command**: `pip install -r requirements.txt && python manage.py collectstatic --noinput && python manage.py migrate`
   - **Start Command**: `gunicorn config.wsgi`
5. Add environment variables in Render dashboard:
   - `DJANGO_SECRET_KEY` (generate a secure one)
   - `DJANGO_DEBUG`: `False`
   - `DJANGO_ALLOWED_HOSTS`: `.onrender.com`
   - `DJANGO_CORS_ALLOWED_ORIGINS`: `https://your-vercel-app.vercel.app`

### Step 2: Deploy Frontend to Vercel
1. Create a [Vercel](https://vercel.com) account
2. Import your GitHub repo
3. Set **Root Directory**: `frontend`
4. In Vercel dashboard, add environment variable:
   - `VITE_API_URL`: `https://your-render-backend-url.onrender.com`
5. Deploy!

### Step 3: Test it!
Open your Vercel frontend URL, and you should see HPverse! 🎉

## Alternative Deployments

### Frontend on Netlify (instead of Vercel)
1. Connect your repo to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `dist`
4. Add environment variable: `VITE_API_URL` = your backend URL
5. Deploy!

### Backend on Vercel (instead of Render)
Possible with Vercel Serverless Functions, but Render is easier for Django.

## Features
- User authentication (student and admin)
- Upload test papers
- Take mock tests
- Detailed results & analytics
- Test history
- Admin panel
- Cute, modern UI perfect for Sakshi!

Made with 💖 by Harsh
