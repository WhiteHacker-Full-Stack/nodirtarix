# NodirTarix CRM

Full-stack CRM for an Uzbek educational center with a public landing page and Expo mobile app sharing the same Django REST API.

## Project Overview

- Backend: Django 4.2, Django REST Framework, SimpleJWT, PostgreSQL
- CRM frontend: React 18, Vite, TailwindCSS
- Public landing: separate React 18, Vite, TailwindCSS app
- Mobile: React Native with Expo
- Production services: PostgreSQL 15, Redis, Django + Gunicorn, Nginx, optional Certbot
- i18n: Uzbek, Russian, English

## Local Development

1. Create local env:

```bash
cp .env.example .env
```

2. Start the development stack:

```bash
docker-compose up --build
```

3. Run migrations and bootstrap data:

```bash
docker-compose exec backend python manage.py migrate
docker-compose exec backend python manage.py initial_setup
```

4. Open the apps:

- CRM frontend: `http://localhost:5173`
- Landing page: `http://localhost:5174`
- Backend API: `http://localhost:8000/api/v1/`
- Django admin: `http://localhost:8000/secure-admin/`

## Production Deployment

1. Create production env:

```bash
cp .env.production.example .env
```

2. Update these values before deploy:

- `DJANGO_SECRET_KEY`
- `POSTGRES_PASSWORD`
- `DATABASE_URL`
- `DJANGO_ALLOWED_HOSTS`
- `CORS_ALLOWED_ORIGINS`
- `CSRF_TRUSTED_ORIGINS`
- `NGINX_SERVER_NAME`
- `DOMAIN_NAME`
- `CERTBOT_EMAIL`
- `DJANGO_SUPERUSER_EMAIL`
- `DJANGO_SUPERUSER_PASSWORD`

3. Build and start production services:

```bash
docker compose -f docker-compose.prod.yml up --build -d
```

The backend production entrypoint automatically runs:

```bash
python manage.py migrate
python manage.py collectstatic --noinput
python manage.py initial_setup
```

4. Manual migration script, if needed:

```bash
docker compose -f docker-compose.prod.yml exec backend sh /app/scripts/migrate_prod.sh
```

For direct backend-container usage, the commands are:

```bash
python manage.py migrate
python manage.py collectstatic --noinput
python manage.py initial_setup
```

## SSL

Nginx is ready for Certbot webroot challenges via `/.well-known/acme-challenge/`.

Generate the first certificate:

```bash
docker compose -f docker-compose.prod.yml --profile ssl run --rm certbot
```

After certificates exist, adapt `deploy/nginx/ssl.conf.example` for your domain and mount/copy it as the active Nginx template. Keep `SECURE_SSL_REDIRECT=True`, `SESSION_COOKIE_SECURE=True`, and `CSRF_COOKIE_SECURE=True` in production.

## Backups

Run a manual PostgreSQL backup:

```bash
docker compose -f docker-compose.prod.yml --profile backup run --rm backup
```

Daily cron example on the host:

```cron
0 2 * * * cd /opt/nodirtarix && docker compose -f docker-compose.prod.yml --profile backup run --rm backup
```

Backups are stored in the `db_backups` Docker volume. Retention is controlled by `BACKUP_RETENTION_DAYS`.

## API Documentation

- DRF browsable API root: `https://your-domain.com/api/v1/`
- Auth login: `POST /api/v1/auth/login/`
- Auth refresh: `POST /api/v1/auth/refresh/`
- Dashboard: `GET /api/v1/dashboard/`
- Students: `/api/v1/students/`
- Groups: `/api/v1/groups/`
- Attendance: `/api/v1/attendance/`
- Finance: `/api/v1/finance/summary/`
- Leads: `/api/v1/leads/`
- Public landing content: `GET /api/v1/public/landing-content/`
- Public lead form: `POST /api/v1/public/leads/`

## Default Login Credentials

`python manage.py initial_setup` creates a superuser from env variables:

- Email: `DJANGO_SUPERUSER_EMAIL`
- Password: `DJANGO_SUPERUSER_PASSWORD`
- Admin URL: `/${DJANGO_ADMIN_URL}/`

In the example env, this is `admin@example.com` with `change-me-now`. Change it before any real deployment.

## Security Checklist

- Set `DJANGO_DEBUG=False`.
- Use a long random `DJANGO_SECRET_KEY`.
- Change `DJANGO_ADMIN_URL` from the default value.
- Keep HTTPS enabled and redirect HTTP to HTTPS after certificates are ready.
- Keep public lead rate limiting enabled with Redis cache.
- Keep JWT refresh rotation enabled: `JWT_ROTATE_REFRESH_TOKENS=True`.
- Schedule daily database backups.
- Store production `.env` securely and never commit real secrets.

## Useful Production Commands

```bash
docker compose -f docker-compose.prod.yml logs -f backend
docker compose -f docker-compose.prod.yml exec backend python manage.py check --deploy
docker compose -f docker-compose.prod.yml exec backend python manage.py createsuperuser
docker compose -f docker-compose.prod.yml down
```
