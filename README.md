# Automotive Listings API

Portfolio-ready REST API that mirrors the resume line:

> “Automotive Listings API | Node.js, Express, MongoDB, AWS – Created a scalable REST API for managing vehicle inventory and user data with secure endpoints. Integrated image uploads to AWS S3 and implemented validation middleware for data integrity. Achieved 99.9 percent uptime during test deployment with Docker and AWS Elastic Beanstalk.”

## Tech Stack
- Node.js, Express 5
- MongoDB + Mongoose
- JWT auth, bcrypt password hashing, role-based access (USER, DEALER, ADMIN)
- Zod validation, centralized error handling
- Multer-based upload service (local disk, structured to swap for S3)
- Docker + docker-compose (Elastic Beanstalk-ready container)

## Project Structure
```
src/
  app.js            // Express app + middleware
  server.js         // Bootstraps server after Mongo connects
  config/db.js      // Mongo connection
  controllers/      // Auth + vehicle logic
  routes/           // Route definitions
  models/           // Mongoose schemas
  middleware/       // Auth, validation, uploads, error handler
  services/         // Storage abstraction (local, S3-ready)
  utils/logger.js   // Simple logger
```

## Environment
Copy `.env.example` to `.env` and fill values:
```
cp .env.example .env
```
- `PORT`: API port (default 5000)
- `MONGO_URI`: Mongo connection string
- `JWT_SECRET`: secret for signing JWTs
- `AWS_*`, `S3_BUCKET_NAME`: placeholders for future S3 integration

## Running Locally
```
npm install
npm run dev
# API at http://localhost:5000
```
Start Mongo locally (or use `docker-compose` below) and ensure `MONGO_URI` points to it.

## Docker & Compose
```
docker-compose up --build
# API: http://localhost:5000, Mongo: mongodb://localhost:27017
```
The container reads env vars from `.env`. Elastic Beanstalk can use the same Dockerfile and env configuration.

## Key Features
- Auth: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- Vehicles: create/list/read/update/delete at `/api/vehicles` with filters (`make`, `model`, `min_price`, `max_price`, `page`, `limit`, `sort`)
- Role checks: only DEALER/ADMIN can create listings; owners or ADMIN can update/delete
- Uploads: `POST /api/vehicles/:id/images` (local disk now, ready for S3 swap)
- Validation: Zod schemas + `validate()` middleware guard all incoming data
- Logging & health: `GET /health` and morgan request logs

## Deployment Notes
- Dockerfile uses Node 20 Alpine, sets `NODE_ENV=production`, exposes `PORT`.
- Environment-driven config aligns with Elastic Beanstalk expectations (env vars for Mongo, JWT, AWS).

## Next Steps
- Wire S3 implementation into `storageService.js`.
- Add integration tests for auth/vehicle flows.
- Expand indexes on vehicles for common searches (make/model/price/year).
