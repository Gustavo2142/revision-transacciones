# Revisión de Transacciones

Aplicación full stack de portafolio que simula el flujo diario de un analista financiero que revisa transacciones, identifica alertas generadas por reglas configurables, documenta sus hallazgos y consulta la trazabilidad histórica de cada revisión. **Todos los datos son 100 % sintéticos y reproducibles.**

## Stack tecnológico

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS y Lucide Icons (interfaz en español de Chile).
- **Backend:** Java 21, Spring Boot 3.4, Spring Data JPA, Spring Security (JWT), Spring Validation.
- **Base de datos:** PostgreSQL 16 con migraciones versionadas en Flyway.
- **Documentación API:** OpenAPI 3 y Swagger UI (`springdoc-openapi`).
- **Pruebas:** JUnit 5, Spring Boot Test + Testcontainers (PostgreSQL) en backend; Playwright E2E en frontend.
- **Contenedores y CI/CD:** Docker, Docker Compose, GitHub Actions y Blueprint de Render (`render.yaml`).

## Arquitectura breve

```text
[Navegador] ---> [Frontend React/Vite (Nginx :3000)]
                        |  /api/* , /swagger-ui/*
                        v
                 [Backend Spring Boot (:8080)]
                   ├── Auth (JWT + usuario demo)
                   ├── AlertRuleEngine (umbral CLP + ventana duplicados)
                   ├── AlertStatusTransitionPolicy + AlertReviewService
                   └── TransactionService (JPA Specifications + paginación)
                        |
                        v
                 [PostgreSQL 16 + Flyway (:5432)]
                   ├── users
                   ├── transactions (34 registros sintéticos semilla)
                   ├── alerts
                   └── alert_history (auditoría inmutable)
```

## Arranque rápido desde un clon limpio (Docker Compose)

### Prerrequisitos
- Docker y Docker Compose (Docker Desktop en Windows/macOS).
- Para desarrollo o pruebas fuera de contenedores: JDK 21 y Node.js 22+.

### 1. Configurar variables de entorno
```bash
cp .env.example .env
```
*(En PowerShell: `Copy-Item .env.example .env`)*

### 2. Levantar toda la aplicación
```bash
docker compose up --build
```

Servicios disponibles:
- **Aplicación web:** http://localhost:3000
- **API REST:** http://localhost:8080
- **Swagger UI (OpenAPI):** http://localhost:8080/swagger-ui.html
- **Healthcheck:** http://localhost:8080/actuator/health

### Credenciales de demostración
- **Correo:** `analista@revision.cl`
- **Contraseña:** `Demo2026!`

*(Configurables mediante `DEMO_USER_EMAIL`, `DEMO_USER_NAME` y `DEMO_USER_PASSWORD` en `.env`.)*

## Ejecución de pruebas

### Backend (JUnit 5 + Spring Boot Test + Testcontainers PostgreSQL)
```bash
cd backend
./mvnw test
```
*(En Windows PowerShell: `.\mvnw.cmd test` — requiere Docker en ejecución para la prueba de integración con Testcontainers; las pruebas unitarias corren sin Docker.)*

### Frontend (Build + Playwright E2E)
Con el stack levantado en `http://localhost:3000`:
```bash
cd frontend
npm ci
npx playwright install chromium
npm run test:e2e
```

## Despliegue en Render

El repositorio incluye un Blueprint listo en [render.yaml](render.yaml) con:
1. Base de datos PostgreSQL gestionada (`revision-transacciones-db`).
2. Servicio web Docker para el backend (`revision-transacciones-api`).
3. Sitio estático para el frontend (`revision-transacciones-web`).

### Pasos para publicar en Render
1. Sube el repositorio a GitHub.
2. En el panel de Render, selecciona **New → Blueprint** y conecta el repositorio.
3. Completa las variables marcadas con `sync: false`:
   - En `revision-transacciones-api`: `DEMO_USER_PASSWORD` y `CORS_ALLOWED_ORIGINS` (URL pública del frontend).
   - En `revision-transacciones-web`: `VITE_API_BASE_URL` (URL pública del backend en Render).
4. Confirma la creación de los recursos y verifica `/actuator/health` y `/swagger-ui.html`.

## Guía de demostración para entrevista

Revisa [docs/DEMO_ENTREVISTA.md](docs/DEMO_ENTREVISTA.md) para un guion breve de 3 minutos orientado a entrevistas técnicas.
