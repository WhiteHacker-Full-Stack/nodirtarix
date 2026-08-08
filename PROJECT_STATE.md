# PROJECT STATE — NodirTarix CRM

## 1. Loyiha Umumiy Tavsifi

`NodirTarix CRM` — O'zbekistondagi o'quv markazi uchun full-stack CRM loyiha. Loyiha bitta Django REST API atrofida qurilgan va uchta asosiy klientga xizmat qiladi:

- CRM web ilova: o'qituvchi/administrator uchun ichki boshqaruv paneli.
- Public landing page: kurslar, o'qituvchi, yutuqlar, lokatsiya va ro'yxatdan o'tish formasi.
- Mobile app: Expo/React Native orqali shu backend API bilan ishlaydigan mobil CRM.

README va mavjud papkalarga ko'ra loyiha quyidagi biznes sohalarni qamrab oladi:

- foydalanuvchi autentifikatsiyasi va profil boshqaruvi;
- o'quvchilar va guruhlar;
- guruhlarga o'quvchi biriktirish;
- davomat;
- kutilayotgan oylik tushum va foiz bo'linishi;
- dashboard;
- landing sahifadan keladigan so'rovlar;
- landing CMS kontenti va rasm yuklash.

## 2. Arxitektura

### Texnologiyalar

- Backend: Django 4.2.23, Django REST Framework 3.15.2.
- Auth: JWT, `djangorestframework-simplejwt`, token rotation va blacklist yoqilgan.
- Database: production/local Docker uchun PostgreSQL; settings `DATABASE_URL` orqali boshqa DB URL ham qabul qiladi.
- Cache/rate limit: Redis production compose ichida; Redis bo'lmasa local memory cache.
- Static/media: WhiteNoise static uchun, local media yoki optional S3 (`django-storages`).
- CRM frontend: React 18 + Vite + TailwindCSS + React Router + Axios + i18next.
- Landing frontend: alohida React 18 + Vite + TailwindCSS + Axios + i18next app.
- Mobile: Expo SDK 51, React Native 0.74.5, React Navigation, SecureStore, AsyncStorage, NetInfo, Expo Notifications.
- Deployment: Docker Compose, Gunicorn, Nginx, optional Certbot, backup service.

### Papka Strukturasi

- `backend/` — Django project.
- `backend/config/` — Django settings, root URL config, ASGI/WSGI.
- `backend/apps/users/` — custom user, auth, profile, password change, initial setup command.
- `backend/apps/students/` — students, groups, enrollments.
- `backend/apps/attendance/` — daily attendance, journal, PDF export.
- `backend/apps/finance/` — finance settings and revenue summary.
- `backend/apps/leads/` — public and private lead/inquiry APIs.
- `backend/apps/landing/` — landing CMS content and image upload.
- `backend/apps/dashboard/` — dashboard summary API.
- `frontend/` — private CRM React app.
- `landing/` — public landing React app.
- `mobile/` — Expo React Native app.
- `deploy/nginx/` — production Nginx Dockerfile/config templates.
- `scripts/` va `backend/scripts/` — migration/deployment/backup scripts.
- `docker-compose.yml` — local Docker stack.
- `docker-compose.prod.yml` — production stack.

## 3. Mavjud Apps/Modullar Ro'yxati

### `users`

#### Modellar

- `User(AbstractUser)`
- `username = None`
- `email`: unique email, login field.
- `phone`: optional char field.
- `role`: choices, hozir `teacher`.
- `preferred_language`: `uz`, `ru`, `en`, default `uz`.
- `created_at`, `updated_at`.
- Indexes: `email`, `role`.

#### Serializers

- `UserSerializer`: user response fields, `full_name`.
- `ProfileSerializer`: profile update/read, email unique validation.
- `ChangePasswordSerializer`: current password, new password, confirmation, Django password validation.
- `LoginTokenObtainPairSerializer`: SimpleJWT login, token ichiga `email` va `role` qo'shadi, response ichida user qaytaradi.

#### Views/Endpointlar

- `POST /api/v1/auth/login/` — JWT login.
- `POST /api/v1/auth/refresh/` — JWT refresh.
- `GET /api/v1/auth/profile/` — current user profile.
- `PATCH /api/v1/auth/profile/` — profile update.
- `POST /api/v1/auth/change-password/` — password change.

#### Holat

- Tugagan: custom user, JWT login/refresh, profile update, password change, language field.
- Tugallanmagan aniq TODO topilmadi.

### `students`

#### Modellar

- `Student`
- `teacher`: FK `AUTH_USER_MODEL`, related name `students`.
- `first_name`, `last_name`.
- `phone_primary`, `phone_secondary`.
- `is_active`, `created_at`, `updated_at`.
- `groups`: M2M `Group` through `Enrollment`.
- Indexes: teacher/is_active, teacher/created_at, primary/secondary phone.

- `Group`
- `teacher`: FK `AUTH_USER_MODEL`, related name `teaching_groups`.
- `name`, `course_name`.
- `monthly_price`: decimal.
- `days_of_week`: JSON list.
- `start_time`, `end_time`.
- `valid_until`.
- `is_active`, `created_at`, `updated_at`.
- Indexes: teacher/is_active, teacher/course_name, valid_until.

- `Enrollment`
- `student`: FK `Student`.
- `group`: FK `Group`.
- `enrolled_at`, `is_active`, `created_at`, `updated_at`.
- Unique constraint: `student + group`.
- Indexes: group/is_active, student/is_active.

#### Serializers

- `StudentSerializer`: CRUD fields, `full_name`, `active_groups_count`.
- `GroupSerializer`: CRUD fields, `student_count`, days validation, time validation, teacher schedule conflict validation.
- `EnrollmentSerializer`: enrollment detail serializer.
- `GroupStudentSerializer`: group student list serializer.
- `EnrollStudentSerializer`: `student_id`.

#### Views/Endpointlar

Router base: `/api/v1/`

- `GET /api/v1/students/` — active students list, optional `?search=`.
- `POST /api/v1/students/` — create student.
- `GET /api/v1/students/{id}/` — student detail.
- `PUT /api/v1/students/{id}/` — update student.
- `PATCH /api/v1/students/{id}/` — partial update.
- `DELETE /api/v1/students/{id}/` — soft delete student and active enrollments.
- `GET /api/v1/groups/` — active groups list.
- `POST /api/v1/groups/` — create group.
- `GET /api/v1/groups/{id}/` — group detail.
- `PUT /api/v1/groups/{id}/` — update group.
- `PATCH /api/v1/groups/{id}/` — partial update.
- `DELETE /api/v1/groups/{id}/` — soft delete group and active enrollments.
- `GET /api/v1/groups/{id}/students/` — active students in group.
- `POST /api/v1/groups/{id}/enroll/` — enroll active student to group.
- `DELETE /api/v1/groups/{id}/unenroll/` — soft unenroll student from group.

#### Holat

- Tugagan: students CRUD, groups CRUD, search, soft delete, enroll/unenroll, conflict validation.
- Tugallanmagan aniq TODO topilmadi.

### `attendance`

#### Modellar

- `AttendanceRecord`
- `teacher`: FK `AUTH_USER_MODEL`.
- `student`: FK `Student`.
- `group`: FK `Group`.
- `date`: date.
- `status`: `present`, `absent`, `late`.
- `note`: optional text.
- `created_at`, `updated_at`.
- Unique constraint: `student + group + date`.
- Indexes: teacher/date, student/date, group/date.

#### Serializers

- `AttendanceRecordSerializer`.
- `AttendanceMarkSerializer`.
- `AttendanceBulkRecordSerializer`.
- `AttendanceBulkMarkSerializer`.
- `AttendanceByGroupQuerySerializer`.
- `AttendanceJournalQuerySerializer`.

#### Views/Endpointlar

Base: `/api/v1/attendance/`

- `POST /api/v1/attendance/mark/` — single student attendance mark/update.
- `POST /api/v1/attendance/mark-bulk/` — group attendance bulk mark/update.
- `GET /api/v1/attendance/by-group/{group_id}/?date=YYYY-MM-DD` — daily attendance payload.
- `GET /api/v1/attendance/journal/{group_id}/?month=YYYY-MM` — monthly journal.
- `GET /api/v1/attendance/journal/{group_id}/export-pdf/?month=YYYY-MM` — PDF export.

#### Holat

- Tugagan: single mark, bulk mark, by-group daily view data, monthly journal data, ReportLab PDF export.
- Tugallanmagan aniq TODO topilmadi.

### `finance`

#### Modellar

- `FinanceSettings`
- `split_percentage`: decimal, default `50.00`.
- `created_at`, `updated_at`.
- `save()` always sets `pk=1`, ya'ni global single row.

#### Serializers

- `FinanceSettingsSerializer`: `split_percentage`, computed `owner_percentage`.
- `FinanceSummaryQuerySerializer`: optional `month`, `YYYY-MM` validation.

#### Views/Endpointlar

- `GET /api/v1/finance/summary/?month=YYYY-MM` — expected revenue summary.
- `GET /api/v1/settings/` — finance/global settings.
- `PATCH /api/v1/settings/` — update split percentage.

#### Holat

- Tugagan: expected revenue calculation, split settings, month label, UZS integer formatting.
- Hozir haqiqiy payment tracking yo'q; loyiha talabiga ko'ra faqat expected revenue hisoblanadi.

### `leads`

#### Modellar

- `Lead`
- `assigned_teacher`: optional FK `AUTH_USER_MODEL`.
- `first_name`, `last_name`.
- `phone`.
- `interested_course`.
- `message`.
- `status`: `new`, `contacted`, `enrolled`, `cancelled`.
- `source`: default `landing`.
- `notes`.
- `created_at`, `updated_at`.
- Indexes: status/created_at, phone, assigned_teacher/status, interested_course.

#### Serializers

- `LeadSerializer`: private list/detail, phone validation, status display.
- `PublicLeadCreateSerializer`: public form create, phone validation.
- `PrivateLeadUpdateSerializer`: `status`, `notes`.

#### Views/Endpointlar

- `POST /api/v1/public/leads/` — no auth, rate limit `3/h` per IP.
- `GET /api/v1/leads/?status=new&search=...` — authenticated lead list.
- `GET /api/v1/leads/{id}/` — authenticated detail.
- `PATCH /api/v1/leads/{id}/` — update status/notes.
- `DELETE /api/v1/leads/{id}/` — delete lead.

#### Holat

- Tugagan: public lead create, rate limiting, phone validation, private filter/search/update/delete.
- Tugallanmagan aniq TODO topilmadi.

### `landing`

#### Modellar

- `LandingContent`
- `content`: JSON published content.
- `draft_content`: JSON draft content.
- `published_at`, `created_at`, `updated_at`.
- `save()` always sets `pk=1` and normalizes content.
- `has_unpublished_changes` property.
- `publish()` copies draft to published content.

CMS JSON sections:

- `branding`: `site_name`, `logo_url`.
- `hero`: `title`, `subtitle`, `cta_text`.
- `stats`: list of `label`, `value`.
- `courses`: list of `name`, `description`, `duration`, `price`, `image_url`.
- `why_us`: list of `title`, `description`, `icon`.
- `teacher`: `name`, `title`, `bio`, `photo_url`, `experience_years`.
- `achievements`: list of `title`, `description`, `image_url`, `student_name`.
- `location`: `address`, `map_embed_url`, `phone`, `working_hours`.
- `footer`: `description`, `social_links`.
- `seo`: `meta_title`, `meta_description`, `og_image_url`.

#### Serializers

- `LandingContentSerializer`: authenticated CMS read/update, `publish` write-only flag.
- `LandingContentPublicSerializer`: published content only.
- `LandingAssetUploadSerializer`: image file + optional folder.

#### Views/Endpointlar

- `GET /api/v1/landing-content/` — authenticated CMS get.
- `PATCH /api/v1/landing-content/` — authenticated CMS update/publish.
- `POST /api/v1/landing-content/upload/` — image upload.
- `GET /api/v1/public/landing-content/` — public published landing content.
- `GET /api/v1/landing/public/` — alternate public endpoint mapped in `config/urls.py`.

#### Holat

- Tugagan: JSON CMS, draft/publish model, public read endpoint, authenticated update, image upload.
- Tugallanmagan aniq TODO topilmadi.

### `dashboard`

#### Modellar

- Alohida model yo'q.

#### Serializers

- Alohida serializer yo'q; `DashboardView` response dict qaytaradi.

#### Views/Endpointlar

- `GET /api/v1/dashboard/` — today classes, current month finance summary, stats, new leads count.

#### Holat

- Tugagan: dashboard summary API.
- Tugallanmagan aniq TODO topilmadi.

## 4. Migratsiyalar Holati

`DATABASE_URL=sqlite:///.../backend/dev.sqlite3 python manage.py showmigrations` natijasiga ko'ra joriy local SQLite bazada quyidagi migrationlar qo'llangan:

- `admin`: `0001_initial`, `0002_logentry_remove_auto_add`, `0003_logentry_add_action_flag_choices`.
- `attendance`: `0001_initial`, `0002_initial`, `0003_initial`.
- `auth`: `0001_initial` dan `0014_alter_user_email` gacha.
- `contenttypes`: `0001_initial`, `0002_remove_content_type_name`.
- `finance`: `0001_initial`.
- `landing`: `0001_initial`.
- `leads`: `0001_initial`, `0002_initial`.
- `sessions`: `0001_initial`.
- `students`: `0001_initial`, `0002_initial`.
- `token_blacklist`: `0001_initial`, `0002_outstandingtoken_jti_hex`, `0003_auto_20171017_2007`, `0004_auto_20171017_2013`, `0005_remove_outstandingtoken_jti`, `0006_auto_20171017_2113`, `0007_auto_20171017_2214`, `0008_migrate_to_bigautofield`, `0010_fix_migrate_to_bigautofield`, `0011_linearizes_history`, `0012_alter_outstandingtoken_user`.
- `users`: `0001_initial`.

## 5. Sozlamalar

Muhim `backend/config/settings.py` konfiguratsiyalari:

- `SECRET_KEY`: `DJANGO_SECRET_KEY`, default `django-insecure-change-me`.
- `DEBUG`: `DJANGO_DEBUG`, default `True`.
- `ALLOWED_HOSTS`: `DJANGO_ALLOWED_HOSTS`, default `localhost, 127.0.0.1, 0.0.0.0`.
- `ADMIN_URL`: `DJANGO_ADMIN_URL`, default `secure-admin`.
- `AUTH_USER_MODEL`: `users.User`.
- `LANGUAGE_CODE`: `uz`.
- `TIME_ZONE`: env `TIME_ZONE`, default `Asia/Tashkent`.
- `LANGUAGES`: Uzbek, Russian, English.
- `DATABASE_URL` bo'lsa `dj_database_url.parse()` ishlatiladi.
- `DATABASE_URL` bo'lmasa PostgreSQL default qiymatlari ishlatiladi: host `db`, db `crm_db`, user `crm_user`.
- `REST_FRAMEWORK` default auth: JWT.
- `REST_FRAMEWORK` default permission: authenticated.
- `SIMPLE_JWT`:
- access lifetime: `JWT_ACCESS_TOKEN_LIFETIME`, default 30 minutes;
- refresh lifetime: `JWT_REFRESH_TOKEN_LIFETIME`, default 7 days;
- header type: `Bearer`;
- refresh rotation: `JWT_ROTATE_REFRESH_TOKENS`, default true;
- blacklist after rotation: `JWT_BLACKLIST_AFTER_ROTATION`, default true.
- CORS dev origins: `localhost:5173`, `127.0.0.1:5173`, `localhost:5174`, `127.0.0.1:5174`, `localhost:8081`.
- Cache: Redis if `REDIS_URL` exists, otherwise local memory cache.
- Static: `/static/`, `STATIC_ROOT`.
- Media: `/media/`, `MEDIA_ROOT`.
- Storage: optional S3 when `USE_S3=True`; otherwise local filesystem.
- WhiteNoise compressed manifest static files enabled.
- Security: SSL redirect/cookie/HSTS env driven, production defaults enabled when `DEBUG=False`.
- Logging: console + rotating file at `DJANGO_LOG_DIR` or `backend/logs`.
- Sentry optional via `SENTRY_DSN`.

## 6. Ishga Tushirish Yo'riqnomasi

Bu bo'lim loyihani birinchi marta ko'rgan odam ishga tushirishi uchun yozilgan.

### 6.1. Talablar

Kerakli dasturlar:

- Docker va Docker Compose: tavsiya qilingan local ishga tushirish usuli.
- Node.js: frontend/landing manual ishga tushirish uchun.
- Python 3.12+ yoki 3.13: backend manual ishga tushirish uchun.
- PostgreSQL: manual Docker'siz ishga tushirishda kerak.

### 6.2. Local Docker Orqali To'liq Web Stack

Root papkada bo'ling:

```bash
cd "/Users/whitehacker/Desktop/Real Work/NodirTarix"
```

`.env` yarating:

```bash
cp .env.example .env
```

`.env` ichidagi muhim local qiymatlar:

```env
DJANGO_SECRET_KEY=change-me
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1,0.0.0.0
DJANGO_ADMIN_URL=secure-admin
TIME_ZONE=Asia/Tashkent
POSTGRES_DB=crm_db
POSTGRES_USER=crm_user
POSTGRES_PASSWORD=crm_password
POSTGRES_HOST=db
POSTGRES_PORT=5432
DATABASE_URL=postgres://crm_user:crm_password@db:5432/crm_db
REDIS_URL=
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174,http://localhost:8081
CSRF_TRUSTED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174
JWT_ACCESS_TOKEN_LIFETIME=60
JWT_REFRESH_TOKEN_LIFETIME=7
DJANGO_SUPERUSER_EMAIL=admin@example.com
DJANGO_SUPERUSER_PASSWORD=change-me-now
DJANGO_SUPERUSER_FIRST_NAME=Admin
DJANGO_SUPERUSER_LAST_NAME=User
VITE_API_BASE_URL=http://localhost:8000/api/v1
EXPO_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1
```

Docker stackni ko'taring:

```bash
docker-compose up --build
```

Boshqa terminalda migration va boshlang'ich obyektlarni yarating:

```bash
docker-compose exec backend python manage.py migrate
docker-compose exec backend python manage.py initial_setup
```

`initial_setup` quyidagilarni yaratadi yoki tayyorlaydi:

- envdagi `DJANGO_SUPERUSER_EMAIL` va `DJANGO_SUPERUSER_PASSWORD` bo'yicha superuser;
- `FinanceSettings(pk=1)`;
- `LandingContent(pk=1)`.

Local URL'lar:

- CRM frontend: `http://localhost:5173`
- Landing page: `http://localhost:5174`
- Backend API base: `http://localhost:8000/api/v1/`
- Health check: `http://localhost:8000/health/`
- Django admin: `http://localhost:8000/secure-admin/`
- DRF browsable API root: `http://localhost:8000/api/v1/`

Login:

- Email: `.env` ichidagi `DJANGO_SUPERUSER_EMAIL`.
- Password: `.env` ichidagi `DJANGO_SUPERUSER_PASSWORD`.

### 6.3. Backendni Docker'siz Manual Ishga Tushirish

Backend papkaga o'ting:

```bash
cd "/Users/whitehacker/Desktop/Real Work/NodirTarix/backend"
```

Virtual environment yarating va aktivlashtiring:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

Paketlarni o'rnating:

```bash
pip install -r requirements.txt
```

Manual PostgreSQL ishlatayotgan bo'lsangiz root `.env.example` dagi qiymatlarga mos DB yarating va env qiymatlarini export qiling. Masalan:

```bash
export DJANGO_SECRET_KEY=change-me
export DJANGO_DEBUG=True
export DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1,0.0.0.0
export DJANGO_ADMIN_URL=secure-admin
export TIME_ZONE=Asia/Tashkent
export DATABASE_URL=postgres://crm_user:crm_password@localhost:5432/crm_db
export REDIS_URL=
export CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174,http://localhost:8081
export CSRF_TRUSTED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174
export JWT_ACCESS_TOKEN_LIFETIME=60
export JWT_REFRESH_TOKEN_LIFETIME=7
export DJANGO_SUPERUSER_EMAIL=admin@example.com
export DJANGO_SUPERUSER_PASSWORD=change-me-now
export DJANGO_SUPERUSER_FIRST_NAME=Admin
export DJANGO_SUPERUSER_LAST_NAME=User
```

PostgreSQL DB yaratish namunasi:

```bash
createdb crm_db
```

Agar Docker/PostgreSQL bo'lmasa, settings `DATABASE_URL` ni `dj_database_url` orqali o'qiydi; vaqtinchalik SQLite local demo uchun quyidagicha ishlatish mumkin:

```bash
export DATABASE_URL=sqlite:////absolute/path/to/NodirTarix/backend/dev.sqlite3
```

Migrationlarni qo'llang:

```bash
python manage.py migrate
```

Boshlang'ich admin/settings/CMS obyektlarni yarating:

```bash
python manage.py initial_setup
```

Serverni ishga tushiring:

```bash
python manage.py runserver 127.0.0.1:8000
```

Tekshirish:

```bash
curl http://127.0.0.1:8000/health/
```

Kutiladigan response:

```json
{"status":"ok","service":"crm-backend"}
```

### 6.4. CRM Frontendni Manual Ishga Tushirish

Frontend papkaga o'ting:

```bash
cd "/Users/whitehacker/Desktop/Real Work/NodirTarix/frontend"
```

Paketlarni o'rnating:

```bash
npm install
```

API URL sozlamasi:

- `frontend/src/api/client.js` default API URL: `http://localhost:8000/api/v1`.
- Agar boshqa URL kerak bo'lsa, `VITE_API_BASE_URL` env o'rnating.

Masalan:

```bash
export VITE_API_BASE_URL=http://localhost:8000/api/v1
```

Dev server:

```bash
npm run dev
```

`frontend/vite.config.js` bo'yicha port:

- `http://localhost:5173`

CRM sahifalari:

- `/login`
- `/dashboard`
- `/students`
- `/groups`
- `/groups/:groupId`
- `/groups/:groupId/attendance`
- `/groups/:groupId/journal`
- `/finance`
- `/leads`
- `/settings`

### 6.5. Public Landing Appni Manual Ishga Tushirish

Landing papkaga o'ting:

```bash
cd "/Users/whitehacker/Desktop/Real Work/NodirTarix/landing"
```

Paketlarni o'rnating:

```bash
npm install
```

API URL sozlamasi:

- `landing/src/api/client.js` default API URL: `http://localhost:8000/api/v1`.
- Agar boshqa URL kerak bo'lsa, `VITE_API_BASE_URL` env o'rnating.

Masalan:

```bash
export VITE_API_BASE_URL=http://localhost:8000/api/v1
```

Dev server:

```bash
npm run dev
```

`landing/vite.config.js` bo'yicha port:

- `http://localhost:5174`

Landing backend public endpointlari:

- `GET http://localhost:8000/api/v1/public/landing-content/`
- `POST http://localhost:8000/api/v1/public/leads/`

### 6.6. Mobile Appni Ishga Tushirish

Mobile papkaga o'ting:

```bash
cd "/Users/whitehacker/Desktop/Real Work/NodirTarix/mobile"
```

Paketlarni o'rnating:

```bash
npm install
```

API URL:

```bash
export EXPO_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1
```

Expo server:

```bash
npm run start
```

Boshqa scriptlar:

```bash
npm run android
npm run ios
npm run web
```

### 6.7. To'g'ri Ishlayotganini Tekshirish

Backend:

```bash
curl http://localhost:8000/health/
```

Auth login:

```bash
curl -X POST http://localhost:8000/api/v1/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"change-me-now"}'
```

Public landing content:

```bash
curl http://localhost:8000/api/v1/public/landing-content/
```

CRM brauzerda:

- `http://localhost:5173/login`

Landing brauzerda:

- `http://localhost:5174`

Admin panel:

- `http://localhost:8000/secure-admin/`

API dokumentatsiya:

- Swagger/OpenAPI fayli yoki `drf-spectacular` konfiguratsiyasi workspace ichida topilmadi.
- DRF browsable API endpointlari mavjud: `http://localhost:8000/api/v1/` va yuqoridagi resource URL'lar.

### 6.8. Production Deployment

Production env yarating:

```bash
cp .env.production.example .env
```

Quyidagi qiymatlarni real qiymatlarga almashtiring:

```env
DJANGO_SECRET_KEY=replace-with-a-long-random-secret
DJANGO_DEBUG=False
DJANGO_ALLOWED_HOSTS=crm.example.com,www.crm.example.com
DJANGO_ADMIN_URL=secure-admin
DATABASE_URL=postgres://crm_user:replace-with-strong-db-password@db:5432/crm_db
REDIS_URL=redis://redis:6379/1
CORS_ALLOWED_ORIGINS=https://crm.example.com,https://www.crm.example.com
CSRF_TRUSTED_ORIGINS=https://crm.example.com,https://www.crm.example.com
JWT_ACCESS_TOKEN_LIFETIME=60
JWT_REFRESH_TOKEN_LIFETIME=7
DJANGO_SUPERUSER_EMAIL=admin@example.com
DJANGO_SUPERUSER_PASSWORD=replace-with-strong-admin-password
VITE_API_BASE_URL=/api/v1
```

Production stack:

```bash
docker compose -f docker-compose.prod.yml up --build -d
```

Production `backend/entrypoint.prod.sh` avtomatik bajaradi:

```bash
python manage.py migrate --noinput
python manage.py collectstatic --noinput
python manage.py initial_setup
gunicorn config.wsgi:application --bind 0.0.0.0:8000
```

Manual production migration script:

```bash
docker compose -f docker-compose.prod.yml exec backend sh /app/scripts/migrate_prod.sh
```

SSL uchun Certbot profile:

```bash
docker compose -f docker-compose.prod.yml --profile ssl run --rm certbot
```

Backup:

```bash
docker compose -f docker-compose.prod.yml --profile backup run --rm backup
```

## 7. Keyingi Qadamlar

`rg` orqali `TODO`, `FIXME`, `not implemented`, `future`, `throw new Error`, `console.log` izlari tekshirildi.

Aniq TODO/FIXME topilmadi.

Topilgan eslatmalar:

- `mobile/src/storage/offlineQueue.js` ichida network sync jarayoniga oid izoh bor; bu TODO emas, mavjud offline queue logikasini tushuntiradi.
- Mobile app `expo-notifications` paketiga ega va setup fayli mavjud, lekin backend notification endpointlari yoki real push yuborish workflow'i workspace ichida topilmadi.
- Swagger/OpenAPI generator konfiguratsiyasi topilmadi; API documentation sifatida hozir DRF browsable API va README endpoint ro'yxati mavjud.
- Hozirgi frontend/landing package audit natijasida npm 2 ta vulnerability haqida ogohlantirgan; `package.json` da audit fix script yo'q.

## 8. Ishlatilgan Paketlar

### Backend `backend/requirements.txt`

- `Django==4.2.23`
- `djangorestframework==3.15.2`
- `djangorestframework-simplejwt==5.5.1`
- `django-cors-headers==4.7.0`
- `psycopg2-binary==2.9.10`
- `gunicorn==23.0.0`
- `reportlab==4.4.1`
- `django-ratelimit==4.1.0`
- `whitenoise==6.8.2`
- `dj-database-url==2.3.0`
- `django-redis==5.4.0`
- `django-storages==1.14.4`
- `boto3==1.35.99`
- `sentry-sdk==2.20.0`

### CRM Frontend `frontend/package.json`

Dependencies:

- `axios ^1.9.0`
- `i18next ^25.2.1`
- `react ^18.3.1`
- `react-dom ^18.3.1`
- `react-i18next ^15.5.2`
- `react-router-dom ^6.30.1`

Dev dependencies:

- `@vitejs/plugin-react ^4.5.2`
- `autoprefixer ^10.4.21`
- `postcss ^8.5.4`
- `tailwindcss ^3.4.17`
- `vite ^5.4.19`

### Landing `landing/package.json`

Dependencies:

- `axios ^1.9.0`
- `i18next ^25.2.1`
- `react ^18.3.1`
- `react-dom ^18.3.1`
- `react-i18next ^15.5.2`

Dev dependencies:

- `@vitejs/plugin-react ^4.5.2`
- `autoprefixer ^10.4.21`
- `postcss ^8.5.4`
- `tailwindcss ^3.4.17`
- `vite ^5.4.19`

### Mobile `mobile/package.json`

Dependencies:

- `@expo/vector-icons ^14.0.2`
- `@react-native-async-storage/async-storage ^1.23.1`
- `@react-native-community/datetimepicker 8.0.1`
- `@react-native-community/netinfo ^11.4.1`
- `@react-navigation/bottom-tabs ^6.6.1`
- `@react-navigation/native ^6.1.18`
- `@react-navigation/native-stack ^6.11.0`
- `axios ^1.9.0`
- `expo ^51.0.39`
- `expo-localization ^15.0.3`
- `expo-local-authentication ~14.0.1`
- `expo-notifications ~0.28.19`
- `expo-secure-store ~13.0.2`
- `i18next ^25.2.1`
- `react 18.2.0`
- `react-i18next ^15.5.2`
- `react-native 0.74.5`
- `react-native-gesture-handler ~2.16.1`
- `react-native-safe-area-context 4.10.5`
- `react-native-screens ~3.31.1`
