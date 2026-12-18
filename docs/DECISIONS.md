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

- `POST /api/login` compara `ADMIN_PASSWORD` en tiempo constante
  (`crypto.timingSafeEqual`) y devuelve una cookie de sesión firmada con HMAC
  (`HttpOnly`, `Secure`, `SameSite=Strict`, caducidad corta).
- La contraseña nunca se guarda en el navegador. Las rutas de administración
  validan la cookie en el servidor.

## 5. Funciones de `/api` y servidor local

- Las funciones usan el formato estándar Web `Request → Response`, que Vercel
  acepta de forma nativa.
- En local se montan con un pequeño plugin de Vite (middleware), sin necesidad
  de `vercel dev` ni de iniciar sesión en Vercel.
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
