# Ticket: Setup Next.js Project with TypeScript and Tailwind

**ID**: `phase0-0001-setup-nextjs`
**Phase**: Phase 0 - Setup & Foundation
**Status**: Done
**Priority**: High
**Estimated Time**: 2 hours

---

## Description

Inicializar proyecto Next.js 14+ con TypeScript, Tailwind CSS, y estructura de carpetas base. Este es el ticket fundacional que desbloquea todos los demás.

**Component/Page**: N/A (Project setup)

---

## Acceptance Criteria

- [x] **AC-1**: Next.js 14+ instalado con App Router y TypeScript strict mode
- [x] **AC-2**: Tailwind CSS configurado y funcionando
- [x] **AC-3**: Estructura de carpetas creada según arquitectura definida
- [x] **AC-4**: Variables de entorno configuradas (.env.local desde .env.example)
- [x] **AC-5**: Proyecto compila sin errores (`npm run dev` funciona)
- [x] **AC-6**: TypeScript pasa sin errores (`npm run type-check`)

---

## Technical Notes

### Commands
```bash
# Crear proyecto Next.js
npx create-next-app@latest . --typescript --tailwind --app --no-src-dir --import-alias "@/*"

# Variables de entorno
cp .env.example .env.local
```

### Folder Structure
```
app/
├── (auth)/
│   ├── login/
│   ├── register/
│   ├── forgot-password/
│   └── reset-password/
├── (dashboard)/
│   ├── patients/
│   ├── procedures/
│   └── page.tsx
├── layout.tsx
└── globals.css

components/
├── ui/
├── forms/
├── dashboard/
├── layouts/
└── shared/

lib/
├── queries/
├── mutations/
├── validations/
└── utils.ts

types/
hooks/
context/
public/
```

### Dependencies
- **Blocked By**: None
- **Blocks**: `phase0-0002-install-dependencies`

### Environment
⚠️ **Este proyecto se ejecuta en LOCAL (no Docker)**
```bash
# Ejecutar en el directorio del proyecto
npm install
npm run dev
```

---

## Implementation Checklist

**Setup**:
- [x] Run `npx create-next-app@latest` con flags correctos
- [x] Crear estructura de carpetas completa
- [x] Copiar `.env.example` a `.env.local`
- [x] Verificar `tsconfig.json` tiene strict mode

**Validation**:
- [x] `npm run dev` inicia sin errores
- [x] Página default de Next.js se muestra en http://localhost:3000
- [x] TypeScript strict mode habilitado
- [x] Carpetas creadas coinciden con estructura definida

---

## Notes

Este ticket NO incluye instalación de dependencias adicionales (TanStack Query, shadcn/ui, etc.). Esas irán en tickets separados.

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] TypeScript compila sin errores
- [x] ESLint pasa sin warnings críticos
- [x] Ticket status actualizado a "Done"
