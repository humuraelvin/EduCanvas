# EduCanvas · Online Submission System

## Live demo

**https://educanvas-jade.vercel.app**

The live demo is a Next.js re-implementation of this project in the [`web/`](web) folder. The original Java system needs Tomcat and MySQL, which cannot run on Vercel, so the web app re-creates the same product (instructors publish assignments with deadlines, students upload work, instructors grade and leave feedback) with a typed client-side data layer stored in your browser. Sign in as a student or an instructor with any email and password, or use the "Continue as…" buttons. Data is seeded with Rwanda Coding Academy courses and can be reset from the sidebar.

Run it locally:

```bash
cd web
npm install
npm run dev
# open http://localhost:3000
```

## Original project (Java / JSP / Hibernate / MySQL)

The repository root contains the original Jakarta EE application:

- `src/main/java/.../model` – `User` (STUDENT / INSTRUCTOR), `Assignment`, `Submission`, `PasswordReset` entities
- `src/main/java/.../controller` – servlets for login, registration, password reset, creating/editing/deleting assignments, uploading and deleting submissions
- `src/main/java/.../dao` – Hibernate DAOs
- `src/main/webapp` – JSP pages (landing, login, student and instructor dashboards, submissions)
- `schema/` – MySQL dumps for the `users`, `assignments` and `submissions` tables

To run it, create the `assignment_db` database from `schema/`, set the credentials in `src/main/resources/hibernate.cfg.xml`, then build with `./mvnw package` and deploy the WAR to Tomcat 10+.
