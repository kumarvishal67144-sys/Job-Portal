# Job Portal (MERN)

A full-stack job portal: Vite + React + Bootstrap frontend, Node.js + Express + MongoDB backend, JWT auth with `user` / `company` / `admin` roles, and file uploads for resumes (PDF/DOC) and company logos (images).

## Structure

```
job-portal/
├── Backend/     Express API + MongoDB (Mongoose)
└── Frontend/    Vite + React + Bootstrap
```

## 1. Backend setup

```bash
cd Backend
npm install
cp .env.example .env
```

Edit `.env`:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/jobportal   # or your MongoDB Compass connection string
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Start MongoDB Compass / your local MongoDB server, then run:

```bash
npm run dev      # nodemon (auto-reload)
# or
npm start
```

API runs on `http://localhost:5000`. Uploaded files are served from `http://localhost:5000/uploads/...`.

## 2. Frontend setup

```bash
cd Frontend
npm install
cp .env.example .env
npm run dev
```

App runs on `http://localhost:5173` (Vite dev server proxies `/api` and `/uploads` to `http://localhost:5000`, see `vite.config.js`).

## 3. Creating your first admin account

There's no separate admin signup UI (by design, to avoid public admin self-registration). Register a normal user via the app, then either:

- Temporarily send `"role": "admin"` in the `POST /api/auth/register` body (e.g. via Postman/curl), or
- Update the user's `role` field to `"admin"` directly in MongoDB Compass after registering normally.

## 4. Company accounts (login, register, release jobs)

Companies sign up themselves at **Register → Company** (`/register?type=company`). One sign-up creates both the login account and the company profile, so the company can release jobs straight away. Companies log in on the same `/login` page as everyone else and are sent to `/company/dashboard`.

A company account can:

- **Post (release) jobs** under its own company — the company is set by the server, it can't be chosen or spoofed.
- **Close / reopen** a job (closed jobs disappear from the public listing but stay in *My Jobs*), edit it, or delete it.
- **View applicants and update their status** — for its own jobs only.

A company can **not** touch another company's jobs or applicants, apply for jobs, or create/delete companies (admin only). Admins keep full access to everything.

## 5. Typical flow

0. Company registers → **Post a Job** → job appears on **Find Jobs** immediately (see section 4).
1. Admin logs in → **Admin Dashboard** → **Add Company** → **Post a New Job**.
2. Job seeker registers → browses **Find Jobs** (search + filters) → opens a job → uploads resume & applies (or reuses the resume saved on their **Profile**).
3. Job seeker tracks status on **Applied Jobs**, bookmarks jobs on **Saved Jobs**.
4. Companies review applicants under **My Jobs → Applicants** and choose **Accept** or **Reject**. Job seekers see the decision under **Applied Jobs**.

## Key API routes

| Method | Route | Access |
|---|---|---|
| POST | `/api/auth/register` (`accountType: "company"` + `companyName` for companies), `/api/auth/login` | Public |
| GET | `/api/jobs` (supports `?keyword&location&category&jobType&experience`) | Public |
| GET | `/api/jobs/:id` | Public |
| GET | `/api/jobs/mine` (all jobs of the logged-in company, incl. closed) | Company |
| POST/PUT/DELETE | `/api/jobs` (companies: own jobs only; `PUT {isActive}` closes/reopens) | Admin or Company |
| GET/POST | `/api/companies` | Public read / Admin write |
| POST | `/api/applications/:jobId` (multipart: `resume`, `coverLetter`) | User |
| GET | `/api/applications/my` | User |
| GET | `/api/applications/job/:jobId` | Admin, or the company that owns the job |
| PUT | `/api/applications/:id/status` | Admin, or the company that owns the job |
| PUT | `/api/users/save-job/:jobId` | User |

## Troubleshooting: registration fails with a duplicate / "already registered" error

- **"Email is already registered"** — that email really exists in the `users` collection. Log in with it, or use another email.
- **"A company named ... is already registered"** — a unique index on company names exists in your database. Use another name, or drop the index (below).
- **"Registration failed: the database rejected this user because the `phoneNumber` value is a duplicate"** — this is normally a **leftover unique index from an older version** of the project. The current `User` model does not use `phoneNumber` as a unique field.
  The backend now automatically removes the known legacy unique index on `users.phoneNumber` (and an old unique `users.phone` index) when it starts. You do **not** need to change the mobile number.

  If the old index is still present, you can remove it once in MongoDB Compass / `mongosh`:

  ```js
  use jobportal
  db.users.dropIndex("phoneNumber_1")
  // If your database instead has the old phone index:
  db.users.dropIndex("phone_1")
  ```

  Then restart the Backend. The terminal should show:

  ```text
  [index fix] Removed legacy unique index "phoneNumber_1" from users.
  ```

  A correct mobile number will no longer trigger this duplicate-index error.

## Notes / next steps

This is a working MVP scaffold, not a production hardened app. Before shipping, consider adding: input validation (e.g. Joi/Zod), pagination on job/applicant lists, refresh tokens, image size limits tuned to your storage, cloud file storage (S3) instead of local disk, and tests.


## Application Decision Flow

Company users can open **My Jobs → Applicants** for any job they own. Each application has explicit **✓ Accept** and **✕ Reject** actions.

- Accept → `Accepted`
- Reject → `Rejected`
- Company UI shows only **Accept** and **Reject** actions; once decided, only the final decision badge is shown.

The applicant can see the updated decision in **Applied Jobs**. The API also enforces that a company can update applications only for jobs belonging to that company.

## Resume Builder

Job seekers can now create a professional resume inside the portal at `/resume-builder`.
The builder includes live preview, multiple layouts, accent colors, profile/contact details,
summary, experience, education, projects, skills, certifications, languages, achievements,
and interests. Resumes are saved in MongoDB and can be exported as PDF.

When applying for a job, a saved builder resume is automatically converted to a PDF and attached
to the application if the user has not uploaded a separate resume. Users without a resume are
shown a direct **Create Resume** option.
