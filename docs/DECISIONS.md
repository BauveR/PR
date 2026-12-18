# Decisiones de arquitectura

Registro breve de las decisiones tomadas al iniciar el proyecto (2026-12-18).

## 1. Alias de imports

- `src/` usa `@/` → `src/` y `@shared/` → `shared/`.
- `api/` usa **rutas relativas** (`../../shared/...`): el builder de funciones de
  Vercel no resuelve los `paths` de TypeScript. Una regla de ESLint
  (`no-restricted-imports`) impide usar `@/` o `@shared/` dentro de `api/`.

## 2. Detección de secretos

- **Pre-commit**: secretlint (se instala con npm, no requiere binarios externos).
- **CI**: gitleaks con `gitleaks/gitleaks-action` (gratis en cuentas personales).
- Opcional en local: `brew install gitleaks`.

## 3. Router

- `react-router` con versión fijada, para las rutas de la SPA
  (`/`, `/clients/:id`, `/report/:clientId`, ...).

## 4. Autenticación del administrador

- `/api/session` (GET estado · POST login · DELETE logout). El login compara `ADMIN_PASSWORD` en tiempo constante
  (`crypto.timingSafeEqual`) y devuelve una cookie de sesión firmada con HMAC
  (`HttpOnly`, `Secure`, `SameSite=Strict`, caducidad corta).
- La contraseña nunca se guarda en el navegador. Las rutas de administración
  validan la cookie en el servidor.
- La clave de la firma deriva de `REPORT_TOKEN_SECRET` y de la contraseña:
  cambiar `ADMIN_PASSWORD` invalida todas las sesiones abiertas.

## 5. Funciones de `/api` y servidor local

- Las funciones usan el formato estándar Web `Request → Response`, que Vercel
  acepta de forma nativa.
- En local se montan con un pequeño plugin de Vite (`dev/apiDevPlugin.ts`), sin
  necesidad de `vercel dev`. Replica las rutas de Vercel (`[param]`, `/r/:slug`)
  y carga `.env.local` en `process.env` (solo en desarrollo).
- Los parámetros de ruta se leen con `pathParam()`: query o último segmento.
- Los tests llaman a las funciones con `new Request(...)` directamente.

## 6. Ramas, commits y despliegue

- Una rama `feature/<fase>` por fase, un commit por paso (Conventional Commits).
- **Vercel despliega desde `develop`**: las ramas `feature/*` abren PR a `develop`.
  `main` recibe merges desde `develop` cuando se cierra una versión.
- La CI se ejecuta en los PR a `develop` y a `main`; Dependabot apunta a `develop`.
- Los PR se abren desde GitHub (o con `gh` si se instala).

## 7. Versiones

- TypeScript fijado en **6.0.x**: `typescript-eslint` aún no soporta TS 7.
- `.npmrc` con `save-exact=true`: todas las dependencias sin `^`.

## 8. Documentos de trabajo

- `RULES.md` y `PROMPT_MVP.md` son documentos locales y están en `.gitignore`.

## Envío de reportes por email
- `ReportMailer` tiene dos implementaciones: `ResendMailer` (API HTTP de Resend con `fetch`, sin SDK, 10 s de límite) y `FakeMailer`. Sin `RESEND_API_KEY` los envíos se simulan y quedan registrados como `simulated`, así la demo funciona sin proveedor.
- Nueva variable `MAIL_FROM` (remitente verificado en Resend). No es secreta, pero es obligatoria si hay `RESEND_API_KEY`; si falta, el servidor responde el 500 genérico.
- Los errores del proveedor se guardan como un código corto (`provider_422`, `provider_unreachable`): nunca la clave ni la respuesta completa.
- Los textos del email viven en `shared/content/email.ts` (ES, CA, EN): los genera el servidor y `api/` no puede importar `src/`.
- Cada envío crea un enlace firmado nuevo de 90 días con el periodo elegido.

## Copias en conflicto de iCloud
- El proyecto está en una carpeta sincronizada con iCloud, que crea copias como `env 2.ts`. TypeScript, ESLint, Vitest y `.gitignore` las ignoran para que nunca rompan la verificación ni lleguen al repo. Lo recomendable es trabajar fuera de iCloud.
