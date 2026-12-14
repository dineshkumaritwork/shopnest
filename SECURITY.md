# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.1.x   | :white_check_mark: |
| < 1.1.0 | :x:                |

## Security Practices Implemented

- **Environment Secrets**: Database connection strings (`MONGO_URI`) and signing keys (`JWT_SECRET`) are loaded strictly from untracked `.env` files (see `.env.example`).
- **Password Hashing**: User credentials are hashed with `bcrypt` (10 salt rounds) and stripped from all JSON responses via Mongoose `toJSON` transforms.
- **Token Authentication**: Stateless JWT (`Bearer <token>`) issuance and verification middleware protect user session operations.
- **Input & Query Hardening**: Request payloads are validated with `express-validator`, MongoDB `ObjectId` parameters are verified before querying, search inputs escape regex metacharacters to prevent ReDoS/injection errors, and file upload names are sanitized with `slugify` and bounded to 5 MB.

## Reporting a Vulnerability

Please **do not** open a public GitHub issue for security vulnerabilities. Instead, report sensitive findings privately via GitHub Security Advisories on this repository so they can be patched promptly.
