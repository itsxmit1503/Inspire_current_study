# SECURITY_RULES.md — Continuous Security & Adaptation Protocol

This repository follows a mandatory **Security-by-Default** protocol across the entire project lifecycle—both for initial hardening and for every future feature, update, refactor, or bug fix.

---

## A. Mandatory "Every Update" Rule (Zero Regression)
Whenever a new feature is added, an API route is modified, the UI is updated, or the database schema changes:
1. **Security-by-Default:** Apply every core standard below to new/modified code automatically.
2. **Ripple-Effect Audit:** Check whether the change introduces a new attack surface (input field, route, file upload, env var, third-party API, role/permission) or breaks existing protections (CORS, CSP, rate limit, auth middleware, Zod schema).
3. **Sync Security Configs:** Update `.env.example`, CSP allowlists, CORS origins, rate-limit rules, and validation schemas in the same change.
4. **Update Summary:** End every major code change with a 2–3 line **Security Check**.

---

## B. Core Security Standards

1. **Injection Prevention (SQL / NoSQL / Command)**
   - Never concatenate user input into database queries, shell commands, or raw HTML.
   - Use parameterized queries or strict typed ORM/ODM queries (MongoDB/Mongoose + strip `$` and `.` keys).
   - Validate and coerce all `req.body`, `req.query`, and `req.params` using **Zod** with `.strict()` to reject unexpected fields.

2. **XSS, CSRF & Browser Headers**
   - Never use `dangerouslySetInnerHTML`, `innerHTML`, or unsanitized HTML rendering with user data (use `DOMPurify` if rich content is strictly required).
   - Maintain strict `next.config.ts` security headers: `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy`.
   - Restrict **CORS** to explicit allowed origins (never `"*"` with `credentials: true`). Use `SameSite=Lax/Strict` cookies / CSRF protection on state-changing requests.

3. **Auth, Sessions & Access Control (RBAC / IDOR)**
   - Hash passwords with **Argon2** or **bcrypt** (cost ≥ 12). Store tokens in `HttpOnly`, `Secure`, `SameSite` cookies—never in `localStorage`.
   - Enforce server-side auth + ownership/role checks on every protected route (prevent IDOR). Never trust client-sent `userId` or `role`.
   - Use short-lived access tokens, safe refresh rotation, and full session invalidation on logout.

4. **Rate Limiting, DoS & Abuse Protection**
   - Apply global rate limiting plus stricter limits on auth, OTP, password reset, search, subscribe/contact forms, and uploads.
   - Enforce strict request payload limits (e.g., `100kb` JSON) to prevent DoS.

5. **File Uploads & External Requests (SSRF)**
   - Validate magic bytes / file signatures on the server—never trust extensions or MIME types alone.
   - Allowlist safe types, enforce strict size caps, rename files to random UUIDs, and store on isolated object storage (Cloudinary/S3/R2).
   - Validate and allowlist any user-supplied URLs before server-side fetching to prevent SSRF and open redirects.

6. **Secrets, Logs & Error Hygiene**
   - Never hardcode keys, DB URIs, or secrets. Keep secrets in `.env` (gitignored) and never expose private keys via `NEXT_PUBLIC_*`.
   - Never leak stack traces, internal DB errors, or sensitive fields in API responses. Log full errors server-side (redacting passwords, tokens, and PII).

7. **Dependency & Code Hygiene**
   - Flag unsafe patterns (`eval`, `new Function`, dynamic `require`, unmaintained/vulnerable packages).
   - Run `npm audit` and review dependency alerts before deploying major updates.
