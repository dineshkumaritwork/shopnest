# Contributing to ShopNest

Thank you for your interest in contributing to **ShopNest**! Contributions of bug fixes, UI/UX enhancements, documentation improvements, and new e-commerce capabilities are always welcome.

## Development Workflow

1. **Fork & Clone**
   ```bash
   git clone https://github.com/<your-username>/ShopNest.git
   cd ShopNest
   ```

2. **Install Dependencies**
   ```bash
   # Frontend (Expo React Native + Web)
   npm install

   # Backend (Express + MongoDB REST API)
   cd apiMongoDB && npm install
   ```

3. **Run Locally (Zero-Config Demo Mode)**
   - Leaving `MONGO_URI` blank in `apiMongoDB/.env` automatically boots an in-memory MongoDB pre-seeded with demo categories, products, and a demo account (`demo@ecommerce.dev` / `Demo@123`).
   - Start the API: `npm run api`
   - Start the Expo app: `npm start` (or `npm run web`)

4. **Quality Checks Before Submitting a PR**
   Ensure all typechecks, unit tests, integration tests, and builds pass with zero errors:
   ```bash
   # Frontend checks
   npm run typecheck
   npm test
   npm run build:web

   # Backend checks
   cd apiMongoDB
   npm run typecheck
   npm test
   ```

## Coding Standards

- **TypeScript Strict Mode**: Avoid `any` where concrete DTOs or navigation route types exist.
- **No Hardcoded Secrets or LAN IPs**: Use `.env` (never committed) and `src/config/api.ts` for runtime host detection.
- **Test Coverage**: Include regression tests for bug fixes in `tests/` (frontend) or `apiMongoDB/tests/` (backend).
