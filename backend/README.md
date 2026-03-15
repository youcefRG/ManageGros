# Wholesale Distribution Management Backend

## Tech Stack

- Node.js + Express
- PostgreSQL
- Prisma ORM
- JWT authentication + bcrypt
- Zod validation
- Swagger (OpenAPI) at `/api/docs`
- Docker + docker-compose

## Local Setup

1. Install dependencies

   ```bash
   cd backend
   npm install
   ```

2. Create environment file

   - Copy [​.env.example](file:///c:/Users/youce/Desktop/MANGERGROS/backend/.env.example) to `.env`
   - Set `DATABASE_URL` and a strong `JWT_SECRET`

3. Generate Prisma client + apply migrations

   ```bash
   npm run prisma:generate
   npx prisma migrate dev --name init
   ```

4. Start the API

   ```bash
   npm run dev
   ```

- API base URL: `http://localhost:3000/api`
- Swagger UI: `http://localhost:3000/api/docs`
- Health check: `http://localhost:3000/health`

## Docker Setup

From the `backend/docker` folder:

```bash
docker compose up --build
```

- API: `http://localhost:3000/api`
- Swagger: `http://localhost:3000/api/docs`

## Bootstrap Admin User

The first user can be created without authentication:

- `POST /api/auth/register`

After at least one user exists, `POST /api/auth/register` requires an `admin` JWT.

## Postman

Import [postman_collection.json](file:///c:/Users/youce/Desktop/MANGERGROS/backend/postman_collection.json) into Postman.
