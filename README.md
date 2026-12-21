# GridWatch GH Backend

## Project Overview

The GridWatch GH backend is a Node.js and Express REST API for a community power-monitoring platform. It provides authentication, user profiles, outage reports, report confirmations, safety tips, bookmarks, and administrator operations backed by PostgreSQL.

Main API areas include authentication, reports, profiles, tips, and admin management.

## Deployment Links

| Service | Platform | URL |
|---|---|---|
| Backend API | Render | https://gridwatch-ghbackend.onrender.com |
| Frontend | GitHub Pages | https://jopy55522.github.io/GridWatch-GHfrontend/ |

The API root endpoint is `/`. Database status is available at `/api/test-db`.
API route discovery is available at `/api`.

## Login Details

No permanent demo account is included in the source code or database. Create an account through `POST /api/auth/register`, then authenticate with `POST /api/auth/login`.

Example registration payload:

```json
{
  "name": "Test User",
  "email": "testuser@example.com",
  "password": "password123"
}
```

- **Password requirements:** At least 8 characters and no more than 72 bytes
- **JWT lifetime:** 24 hours

## Feature Checklist

- [x] Express REST API
- [x] PostgreSQL database integration
- [x] User registration with password validation
- [x] Password hashing with bcrypt
- [x] Login and JWT authentication
- [x] Role-based admin authorization
- [x] User profile viewing and updating
- [x] Power-status report creation and retrieval
- [x] User-specific report retrieval
- [x] Community report confirmation
- [x] Safety-tip retrieval
- [x] Safety-tip bookmarking
- [x] Admin platform statistics
- [x] Admin user and report management
- [x] Admin report verification
- [x] Admin safety-tip management
- [x] Admin safety-tip editing
- [x] Active outage-area metrics
- [x] CORS support

## Installation Instructions

### Prerequisites

- Node.js
- npm
- A PostgreSQL database

### Local Setup

1. Clone the backend repository:

   ```bash
   git clone https://github.com/Jopy55522/GridWatch-GHbackend.git
   cd GridWatch-GHbackend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create `.env` from the example file:

   ```bash
   cp .env.example .env
   ```

   Set:

   ```env
   PORT=5000
   DATABASE_URL=your_postgresql_connection_string
   JWT_SECRET=your_secure_random_jwt_secret
   ```

4. Initialize the database tables:

   ```bash
   node database/init.js
   ```

5. Optionally seed the safety tips:

   ```bash
   node database/seedTips.js
   ```

6. Start the server:

   ```bash
   npm start
   ```

7. Open `http://localhost:5000` or test `http://localhost:5000/api/test-db`.

## Render Deployment

1. Create a PostgreSQL database or obtain a PostgreSQL connection URL.
2. Create a new Render web service from this repository.
3. Use `npm install` as the build command.
4. Use `npm start` as the start command.
5. Add these environment variables:

   | Variable | Value |
   |---|---|
   | `DATABASE_URL` | PostgreSQL connection string |
   | `JWT_SECRET` | Secure random secret |
   | `PORT` | Render assigns this automatically |

6. Run `node database/init.js` once in a Render shell or one-off job.
7. Optionally run `node database/seedTips.js`.
8. Verify the deployed `/api/test-db` endpoint.

## API Overview

| Area | Endpoints |
|---|---|
| Authentication | `POST /api/auth/register`, `POST /api/auth/login` |
| Profile | `GET /api/profile`, `PUT /api/profile`, `DELETE /api/profile` |
| Reports | `GET/POST /api/reports`, `GET /api/reports/my-reports`, `POST /api/reports/:id/confirm`, `DELETE /api/reports/:id` for owned reports |
| Tips | `GET /api/tips`, `GET /api/tips/bookmarks`, `POST /api/tips/:id/bookmark`, `DELETE /api/tips/:id/bookmark` |
| Admin | `GET /api/admin/stats`, `/api/admin/users`, `/api/admin/reports`, report and tip management |

Protected endpoints require:

```http
Authorization: Bearer <jwt-token>
```

## AI Accountability & Attribution Log

| AI tool | Tasks performed | Human verification or modifications |
|---|---|---|
| GitHub Copilot / Copilot SDK | Assisted with README structure, project setup documentation, API routing, CORS configuration, database setup, authentication fixes, and mock-test cleanup. | I verified live API routing, database connectivity, authentication, profile updates, report operations, bookmark operations, role restrictions, and cleanup behavior. |

### Personal Reflection

I resolved JWT inconsistency by centralizing secret resolution for token creation and verification. I also added and tested account and owned-report cleanup routes for disposable validation. The database URL and JWT secret remain private environment variables and must not be committed.
