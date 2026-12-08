# Guía de Demostración para Entrevista — Revisión de Transacciones

## 1. Qué problema resuelve
Los equipos de prevención de fraude y cumplimiento financiero revisan grandes volúmenes de transacciones diarias para detectar operaciones anómalas (montos inusualmente altos o cobros duplicados). Sin una bandeja centralizada con explicaciones claras y trazabilidad, el analista pierde tiempo cruzando datos y carece de respaldo auditable sobre por qué aprobó o escaló una alerta.

**Revisión de Transacciones** simula esa estación de trabajo con datos 100 % sintéticos en pesos chilenos (CLP): prioriza las alertas desde un resumen accionable, explica en lenguaje claro por qué se marcó cada operación, valida las transiciones de estado y registra un historial inmutable de cada cambio.

## 2. Cómo se implementó (decisiones técnicas clave)
- **Backend en Java 21 + Spring Boot 3.4:**
  - **Migraciones reproducibles con Flyway:** `V1__init_schema.sql` define las tablas `users`, `transactions`, `alerts` y `alert_history` con índices orientados a filtros y detección de duplicados; `V2__seed_transactions.sql` siembra 34 transacciones sintéticas reproducibles.
  - **Motor de reglas desacoplado (`AlertRuleEngine`):** evalúa umbral configurable (`ALERT_HIGH_AMOUNT_THRESHOLD_CLP`) y posibles duplicados por cliente + comercio + monto en ventana de minutos (`ALERT_DUPLICATE_WINDOW_MINUTES`), redactando explicaciones legibles en español de Chile.
  - **Política de transiciones y auditoría atómica:** `AlertStatusTransitionPolicy` impide cerrar a `REVISADA` sin nota del analista o devolver una alerta revisada directamente a `PENDIENTE`. `AlertReviewService` actualiza `alerts` e inserta en `alert_history` dentro de una misma transacción ACID.
  - **Filtros dinámicos + paginación:** `TransactionSpecifications` (JPA Specifications) soporta búsqueda libre, rango de fechas, rango de montos, estado y tipo de alerta sin concatenar SQL manual.
  - **Seguridad y contrato API:** JWT stateless (`Spring Security`) con secretos vía variables de entorno y documentación automática en OpenAPI / Swagger UI.
- **Frontend en React + TypeScript + Vite + Tailwind CSS:**
  - Interfaz sobria y escaneable en español de Chile, con cifras tabulares (`tabular-nums`), etiquetas semánticas (texto + color) y estados explícitos de carga, vacío y error.
  - **Diseño responsivo orientado al flujo:** en escritorio abre la ficha en un panel lateral sin perder la bandeja; en móvil ocupa pantalla completa con navegación de regreso.

## 3. Qué cubren las pruebas y CI
- **Backend (`AlertRuleEngineTest` y `AlertStatusTransitionPolicyTest`):** validan límites exactos de umbral, duplicados dentro/fuera de la ventana temporal, alertas múltiples y reglas de transición de estado.
- **Integración PostgreSQL (`TransactionReviewIntegrationTest`):** levanta PostgreSQL 16 real con Testcontainers, ejecuta Flyway, autentica con JWT, filtra la bandeja, valida rechazos de negocio y verifica la persistencia de `alerts` y `alert_history`.
- **E2E con Playwright (`frontend/e2e/review-flow.spec.ts`):** recorre el flujo real en navegador (login demo → filtrar alertas → abrir ficha → guardar revisión con nota → confirmar historial → recargar página para validar persistencia).
- **GitHub Actions (`.github/workflows/ci.yml`):** ejecuta automáticamente pruebas de backend y E2E sobre Docker Compose en cada `push` y `pull_request`.

## 4. Guion sugerido de demostración (3 minutos)
1. **Contexto y acceso (30 s):** muestra la pantalla de login con credenciales demo y explica que todos los datos son sintéticos.
2. **Resumen y bandeja filtrable (45 s):** haz clic en la tarjeta **Pendientes** del resumen para filtrar la bandeja; combina luego con **Tipo de alerta: Posible duplicado** o rango de montos.
3. **Ficha, explicación y revisión (60 s):** abre una alerta en el panel lateral, destaca el bloque *"Por qué se marcó esta transacción"*, cambia el estado a **En revisión** o **Revisada** ingresando una nota y guarda.
4. **Trazabilidad y API (45 s):** muestra la nueva entrada en **Historial de cambios** (usuario, fecha, estado anterior → nuevo y nota), recarga para demostrar persistencia en PostgreSQL y abre `/swagger-ui.html` para enseñar el contrato OpenAPI.
