# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in **Raoprime Talk**, please do **not** open a public issue with exploit details or sensitive data.

Instead, report it privately via GitHub Security Advisories:

- https://github.com/raoprime/raoprime-talk/security/advisories/new

Please include:
- A clear description of the issue and its potential impact
- Steps to reproduce (without exposing real user data or API keys)
- Any suggested fix, if available

## Security Practices

- **Bring Your Own Key (BYOK):** API keys for Gemini and DeepSeek are provided by users locally and must never be committed to this repository.
- **No Secrets in Git:** Environment files (`.env`, `.env.*`), keystores (`*.keystore`, `*.jks`), and local credentials are excluded via `.gitignore`.
- **Database Isolation:** Firestore rules enforce default-deny access and restrict all reads/writes to the authenticated owner (`request.auth.uid == userId`).
