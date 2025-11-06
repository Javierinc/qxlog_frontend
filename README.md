# QX Log Frontend MVP

Sistema de bitácora quirúrgica retrospectiva para cirujanos y estudiantes de medicina.

**Backend Repository**: [qxlogbackendmvp](../qxlogbackendmvp) (FastAPI + PostgreSQL + Redis)

---

## 🚀 Quick Start (Desarrollo Local)

### Prerrequisitos

- **Node.js 20+** instalado ([Descargar aquí](https://nodejs.org/))
- **npm** o **yarn** (incluido con Node.js)
- **Backend corriendo** en puerto 8000 (ver [backend setup](../qxlogbackendmvp/README.md))
- **Git** instalado

### Paso 1: Clonar e Instalar

```bash
# 1. Clonar el repositorio
git clone <repo-url>
cd qxlogfrontendmvp

# 2. Instalar dependencias
npm install
# o si prefieres yarn:
# yarn install

# 3. Verificar instalación
npm --version  # Debe ser 9.0+
node --version # Debe ser 20.0+
```

### Paso 2: Configurar Variables de Entorno

```bash
# Copiar template de variables de entorno
cp .env.example .env.local

# Editar .env.local con tus valores
# Mínimo requerido:
# NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

**Contenido mínimo de `.env.local`**:
```bash
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1

# App Info
NEXT_PUBLIC_APP_NAME="QX Log"
NEXT_PUBLIC_APP_VERSION="1.8.1"

# Feature Flags (opcional)
NEXT_PUBLIC_ENABLE_SHARING=true
```

### Paso 3: Verificar Backend

**IMPORTANTE**: El backend DEBE estar corriendo antes de iniciar el frontend.

```bash
# Verificar que el backend responde
curl http://localhost:8000/health

# Deberías ver algo como:
# {"status":"healthy","version":"1.8.1"}

# Si no responde, inicia el backend primero:
cd ../qxlogbackendmvp
docker-compose up -d
# O sigue las instrucciones del README del backend
```

### Paso 4: Iniciar Frontend

```bash
# Iniciar servidor de desarrollo
npm run dev

# El frontend estará disponible en:
# 🌐 http://localhost:3000

# Logs esperados:
# ▲ Next.js 14.2.33
# - Local:        http://localhost:3000
# ✓ Ready in 2.5s
```

### Paso 5: Acceder a la Aplicación

1. Abre tu navegador en **http://localhost:3000**
2. Deberías ver la página de login de QX Log
3. **Primera vez**: Crea una cuenta en `/register`
   - Nombre completo
   - Email válido
   - Contraseña (min 8 caracteres, letras y números)
   - Rol (Cirujano Staff, Estudiante, o Residente)
4. Después del registro, serás redirigido al dashboard

### Verificar que Todo Funciona

```bash
# 1. Frontend responde
curl http://localhost:3000

# 2. Backend responde
curl http://localhost:8000/health

# 3. No hay errores en la consola del navegador (F12)

# 4. No hay errores en la terminal donde corre npm run dev
```

---

## 📦 Tech Stack Core

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS + shadcn/ui
- **State Management**: TanStack Query v5
- **HTTP Client**: Axios
- **Forms**: React Hook Form + Zod
- **Icons**: Lucide React
- **Notifications**: Sonner

Ver detalles técnicos en [`docs/TECHNICAL-GUIDE.md`](docs/TECHNICAL-GUIDE.md)

---

## 📚 Documentación

| Documento | Propósito | Audiencia |
|-----------|-----------|-----------|
| **[DEVELOPMENT.md](docs/DEVELOPMENT.md)** | Workflow de desarrollo | Developers |
| **[TECHNICAL-GUIDE.md](docs/TECHNICAL-GUIDE.md)** | Patterns y decisiones técnicas | Developers |
| **[api-contract.md](docs/api-contract.md)** | Backend API v1.4.0 | Developers |

---

## 🎯 MVP Features

### Phase 1-2: Core Features ✅
- Autenticación completa (login/register)
- CRUD Pacientes con búsqueda (nombre + RUT)
- CRUD Procedimientos con filtros múltiples
- Catálogo de procedimientos personalizados

### Phase 3: Advanced Features ✅
- Dashboard con estadísticas del cirujano
- Password reset flow (forgot-password → reset)
- Búsqueda optimizada de pacientes
- Filtros avanzados (health_regime, requires_icu, surgeon_role)

### Phase 6: Collaboration ✅
- Sistema de compartir procedimientos
- Invitaciones por email con tokens
- Gestión de shares (crear, listar, revocar)
- Vista de procedimientos compartidos conmigo

---

## 📁 Project Structure

```
qxlogfrontendmvp/
├── app/
│   ├── (auth)/              # Páginas públicas
│   │   ├── login/
│   │   ├── register/
│   │   ├── forgot-password/
│   │   └── reset-password/
│   ├── (dashboard)/         # Páginas autenticadas
│   │   ├── page.tsx         # Dashboard principal
│   │   ├── patients/        # CRUD Pacientes
│   │   ├── procedures/      # CRUD Procedimientos
│   │   ├── catalog/         # Catálogo de procedimientos
│   │   └── settings/
│   ├── layout.tsx
│   └── globals.css
│
├── components/
│   ├── ui/                  # shadcn/ui components
│   ├── forms/               # Formularios (PatientForm, ProcedureForm)
│   ├── dashboard/           # Componentes de dashboard
│   ├── layouts/             # Layouts (Header, Sidebar)
│   └── shared/              # Componentes compartidos
│
├── lib/
│   ├── api.ts               # Axios client configurado
│   ├── queries/             # TanStack Query hooks (GET)
│   ├── mutations/           # TanStack Mutations (POST/PUT/DELETE)
│   ├── validations/         # Zod schemas
│   └── utils.ts             # Utilidades generales
│
├── types/
│   ├── api.ts               # Tipos de API
│   ├── patient.ts           # Tipos de paciente
│   ├── procedure.ts         # Tipos de procedimiento
│   ├── share.ts             # Tipos de compartir (Phase 6)
│   └── dashboard.ts         # Tipos de dashboard (Phase 3)
│
├── hooks/                   # Custom React hooks
│   ├── useAuth.ts
│   ├── useDebounce.ts
│   └── useMediaQuery.ts
│
├── context/                 # React Context providers
│   └── AuthContext.tsx
│
├── public/                  # Assets estáticos
│
├── docs/                    # Documentación
│   ├── DEVELOPMENT.md
│   ├── TECHNICAL-GUIDE.md
│   └── api-contract.md
│
├── Dockerfile               # Imagen Docker del frontend
├── docker-compose.yml       # Orquestación de contenedores
├── .dockerignore
├── .env.example             # Template de variables de entorno
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

---

## 🛠️ Development Commands

```bash
# Desarrollo local
npm run dev              # Iniciar dev server (http://localhost:3000)
npm run build            # Build de producción
npm run start            # Iniciar producción localmente

# Calidad de código
npm run lint             # ESLint
npm run type-check       # Verificar TypeScript
```

---

## 🔗 API Integration

**API Version**: v1.4.0

**Base URL**: `http://localhost:8000/api/v1` (desarrollo)

**Documentación Backend**: http://localhost:8000/docs

### Endpoints Principales

**Authentication**:
- `POST /auth/login` - Login
- `POST /auth/register` - Registro
- `POST /auth/refresh` - Refresh token
- `POST /auth/forgot-password` - Password recovery
- `POST /auth/reset-password` - Reset password

**Patients**:
- `GET /patients` - Lista paginada
- `POST /patients` - Crear paciente
- `GET /patients/{id}` - Detalle
- `PUT /patients/{id}` - Actualizar

**Procedures**:
- `GET /procedures` - Lista con filtros
- `POST /procedures` - Crear procedimiento
- `GET /procedures/{id}` - Detalle
- `PUT /procedures/{id}` - Actualizar

**Shares (Phase 6)**:
- `POST /procedures/{id}/shares` - Compartir
- `GET /procedures/{id}/shares` - Lista de shares
- `DELETE /procedures/{id}/shares/{share_id}` - Revocar
- `GET /procedures/shared-with-me` - Compartidos conmigo

**Dashboard (Phase 3)**:
- `GET /reports/dashboard` - Estadísticas

Ver detalles completos en [`docs/api-contract.md`](docs/api-contract.md)

---

## ✅ Quality Gates

Antes de considerar una feature completa:

- [ ] TypeScript compila sin errores
- [ ] ESLint pasa sin warnings críticos
- [ ] Responsive (mobile, tablet, desktop)
- [ ] Loading states implementados
- [ ] Error handling implementado
- [ ] Usa componentes de shadcn/ui
- [ ] Validación con Zod en formularios
- [ ] Accesibilidad básica (keyboard nav)

---

## 🚨 Troubleshooting

### ❌ Frontend no conecta con backend

**Síntomas**:
- Errores de "Network Error" en la consola
- Login/registro no funcionan
- API calls fallan con `ERR_CONNECTION_REFUSED`

**Solución**:
```bash
# 1. Verificar que backend está corriendo
curl http://localhost:8000/health

# Si no responde, iniciar backend:
cd ../qxlogbackendmvp
docker-compose up -d backend

# 2. Verificar variable de entorno
cat .env.local | grep NEXT_PUBLIC_API_URL
# Debe mostrar: NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1

# 3. Verificar logs del backend
cd ../qxlogbackendmvp
docker-compose logs -f backend

# 4. Reiniciar frontend después de cambiar .env.local
# Ctrl+C en la terminal de npm run dev
npm run dev
```

### ❌ Error de CORS

**Síntomas**:
- Errores en consola del navegador mencionando "CORS policy"
- Requests bloqueadas por el navegador

**Solución**:

Verificar que el backend tiene configurado CORS para `http://localhost:3000`:

```python
# En backend: app/core/config.py
CORS_ORIGINS = ["http://localhost:3000"]
```

Si modificaste el backend, reiniciarlo:
```bash
cd ../qxlogbackendmvp
docker-compose restart backend
```

### ❌ Puerto 3000 ya en uso

**Síntomas**:
- `Error: listen EADDRINUSE: address already in use :::3000`

**Solución**:
```bash
# Opción 1: Detener proceso que usa el puerto
lsof -ti:3000 | xargs kill -9

# Opción 2: Usar otro puerto
npm run dev -- -p 3001
# Acceder en http://localhost:3001
# Recuerda actualizar CORS en el backend
```

### ❌ Error "Module not found" después de git pull

**Síntomas**:
- Errores de módulos faltantes
- TypeScript quejándose de tipos no encontrados

**Solución**:
```bash
# Reinstalar dependencias
rm -rf node_modules package-lock.json
npm install

# Limpiar cache de Next.js
rm -rf .next
npm run dev
```

### ❌ TypeScript errors en el IDE

**Síntomas**:
- VSCode muestra errores rojos
- Tipos no se resuelven correctamente

**Solución**:
```bash
# 1. Reiniciar TypeScript server en VSCode
# Cmd/Ctrl + Shift + P → "TypeScript: Restart TS Server"

# 2. Verificar que tsconfig.json existe
cat tsconfig.json

# 3. Reinstalar @types packages
npm install --save-dev @types/node @types/react @types/react-dom
```

### ❌ Estilos de Tailwind no se aplican

**Síntomas**:
- Componentes sin estilos
- Clases de Tailwind no funcionan

**Solución**:
```bash
# 1. Verificar que Tailwind está instalado
npm list tailwindcss

# 2. Limpiar cache y reiniciar
rm -rf .next
npm run dev

# 3. Verificar que globals.css importa Tailwind
cat app/globals.css | grep "@tailwind"
# Debe mostrar:
# @tailwind base;
# @tailwind components;
# @tailwind utilities;
```

### ❌ "Cannot find module '@/...'

**Síntomas**:
- Imports con `@/` no se resuelven
- `Module not found: Can't resolve '@/lib/...'`

**Solución**:

Verificar que `tsconfig.json` tiene los path aliases configurados:

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

Reiniciar TypeScript server (ver arriba).

### ❌ Session/Auth no persiste después de login

**Síntomas**:
- Login exitoso pero redirige a login nuevamente
- Token no se guarda

**Solución**:
```bash
# Verificar que AuthContext está configurado
# Abrir consola del navegador (F12) y buscar errores

# Limpiar localStorage
# En consola del navegador:
localStorage.clear()

# Recargar página y volver a hacer login
```

### 🆘 Nada funciona - Reset completo

Si nada de lo anterior funciona, reset completo:

```bash
# 1. Detener todo
# Ctrl+C en todas las terminales

# 2. Limpiar completamente
rm -rf node_modules .next package-lock.json

# 3. Reinstalar
npm install

# 4. Verificar .env.local
cat .env.local
# Si no existe o está vacío:
cp .env.example .env.local
# Editar .env.local con tu configuración

# 5. Verificar backend está corriendo
curl http://localhost:8000/health

# 6. Iniciar frontend
npm run dev

# 7. Abrir navegador en http://localhost:3000
```

### 📞 Soporte Adicional

Si después de intentar todo sigues con problemas:

1. **Revisa logs completos**:
   - Terminal donde corre `npm run dev`
   - Consola del navegador (F12 → Console)
   - Network tab del navegador (F12 → Network)

2. **Copia información relevante**:
   - Node version: `node --version`
   - npm version: `npm --version`
   - Sistema operativo
   - Mensajes de error completos

3. **Revisa documentación adicional**:
   - [DEVELOPMENT.md](docs/DEVELOPMENT.md)
   - [TECHNICAL-GUIDE.md](docs/TECHNICAL-GUIDE.md)
   - [api-contract.md](docs/api-contract.md)

---

## 📄 Environment Variables

### Variables Requeridas

Crea el archivo `.env.local` en la raíz del proyecto con estas variables:

```bash
# ========================================
# API Configuration (REQUERIDO)
# ========================================
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1

# ========================================
# App Configuration
# ========================================
NEXT_PUBLIC_APP_NAME="QX Log"
NEXT_PUBLIC_APP_VERSION="1.8.1"

# ========================================
# Feature Flags (opcional)
# ========================================
# Habilitar sistema de compartir procedimientos
NEXT_PUBLIC_ENABLE_SHARING=true
```

### Crear .env.local Rápidamente

```bash
# Opción 1: Copiar desde template
cp .env.example .env.local

# Opción 2: Crear manualmente
cat > .env.local << 'EOF'
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
NEXT_PUBLIC_APP_NAME="QX Log"
NEXT_PUBLIC_APP_VERSION="1.8.1"
NEXT_PUBLIC_ENABLE_SHARING=true
EOF
```

### Notas Importantes sobre .env.local

1. **NUNCA commitear** `.env.local` a Git (ya está en `.gitignore`)
2. **Variables con `NEXT_PUBLIC_`** son accesibles en el navegador
3. **Reiniciar el servidor** después de cambiar `.env.local` (Ctrl+C y `npm run dev` de nuevo)
4. **No usar comillas** en los valores a menos que contengan espacios

### Verificar Variables de Entorno

```bash
# Ver todas las variables configuradas
cat .env.local

# Verificar una variable específica
cat .env.local | grep NEXT_PUBLIC_API_URL

# En el navegador (consola F12):
console.log(process.env.NEXT_PUBLIC_API_URL)
```

Ver [`.env.example`](.env.example) para template completo con comentarios.

---

## 🤝 Contributing

1. Lee la documentación en [`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md)
2. Crea feature branch: `git checkout -b feat/feature-name`
3. Implementa siguiendo patterns de [`docs/TECHNICAL-GUIDE.md`](docs/TECHNICAL-GUIDE.md)
4. Verifica quality gates (arriba)
5. Commit: `git commit -m "feat: add feature"`
6. Push: `git push origin feat/feature-name`
7. Crea Pull Request

---

## 📊 MVP Success Criteria

El MVP está completo cuando:

- ✅ Autenticación completa funciona
- ✅ CRUD Pacientes funciona (con búsqueda)
- ✅ CRUD Procedimientos funciona (con filtros)
- ✅ Dashboard con estadísticas funciona
- ✅ Sistema de compartir funciona (Phase 6)
- ✅ Responsive en todos los dispositivos
- ✅ 0 errores TypeScript
- ✅ 0 warnings ESLint críticos
- ✅ Lighthouse score > 80

---

## 📝 License

MIT

---

## 🔗 Resources

- **Next.js Documentation**: https://nextjs.org/docs
- **shadcn/ui Components**: https://ui.shadcn.com
- **TanStack Query**: https://tanstack.com/query/latest
- **React Hook Form**: https://react-hook-form.com
- **Zod Validation**: https://zod.dev
- **Tailwind CSS**: https://tailwindcss.com

---

**Built with ❤️ for surgeons and medical students**
