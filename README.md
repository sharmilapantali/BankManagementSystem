# Aura Bank | Advanced Bank Management System

A student simulation of customer accounts and transfers. Use fictional details and unique test passwords. No real funds move. This project is unsuitable for financial services or sensitive data.

## Try locally

Use Java 17, Maven 3.9 and Node 22.12 or newer. In PowerShell, open two terminals from this directory.

```powershell
Set-Location backend
$env:SPRING_PROFILES_ACTIVE = 'demo'
mvn test
mvn spring-boot:run
```

```powershell
Set-Location frontend
npm ci
npm run lint
npm run build
npm run dev
```

Open http://localhost:5173 and register a fictional customer. Open two accounts, deposit test funds, transfer between them and compare the two histories. Reload to check session persistence and sign out. See the [frontend smoke check](frontend/README.md) and [API guide](backend/README.md).

## Design

React and Vite use relative /api requests. Spring Security authenticates sessions, checks CSRF tokens and separates administrators from customers. Controllers restrict access by role and ownership. Services use BigDecimal, database transactions and ordered row locks to prevent conflicting balance updates. JPA persists both transfer records. BCrypt hashes stay out of JSON.

## Deploy a demonstration

Build from this folder with Docker. The image compiles React, bundles it in Spring Boot, and runs Maven tests. Use a single instance behind HTTPS. Railway can build the Dockerfile directly. Generate a domain, route to PORT (default 8080), and check GET / and /api/auth/csrf. For local HTTP only:

```sh
docker build -t aura-demo .
docker run --rm -p 8080:8080 -e SERVER_SERVLET_SESSION_COOKIE_SECURE=false aura-demo
```

The image defaults to the demo profile. In-memory H2 resets on restart. Leave administrator and seed credentials unset for an open public demo. Set limits on requests and resource usage at the hosting boundary. Sessions are local to one process.

For persistent testing override SPRING_PROFILES_ACTIVE with mysql and set DB_URL (JDBC MySQL URL), DB_USERNAME and DB_PASSWORD through your host. Use a fresh schema and rotate legacy credentials. Never connect demo mode to a persistent database. See the API guide for optional admin and sample data settings.
