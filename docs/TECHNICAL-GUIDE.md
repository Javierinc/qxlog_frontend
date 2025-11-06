# QX Log Frontend - Technical Guide

Guía técnica consolidada de patterns, convenciones y decisiones de arquitectura.

**Audiencia**: Developers implementando features.

---

## 📦 Tech Stack Reference

### Core Dependencies

```json
{
  "next": "^14.0.0",
  "react": "^18.0.0",
  "typescript": "^5.0.0",
  "@tanstack/react-query": "^5.0.0",
  "axios": "^1.6.0",
  "react-hook-form": "^7.49.0",
  "zod": "^3.22.0",
  "tailwindcss": "^3.4.0",
  "lucide-react": "^0.300.0",
  "date-fns": "^3.0.0",
  "sonner": "^1.3.0"
}
```

Ver [`package.json`](../package.json) para lista completa.

---

## 🎨 Code Conventions

### General Principles

- **DRY (Don't Repeat Yourself)**: Extrae lógica duplicada en funciones/componentes reutilizables
- **Single Responsibility**: Cada función/componente hace una sola cosa
- **Early Returns**: Reduce anidación con returns tempranos
- **Meaningful Names**: Nombres que revelan intención (`getUserById` > `getData`)
- **Pure Functions**: Funciones sin side effects cuando sea posible
- **Immutability**: No mutar datos directamente (usa spread, map, filter)

### File Naming Conventions

```
Components:     PascalCase      PatientCard.tsx, ProcedureForm.tsx
Utilities:      camelCase       formatDate.ts, apiClient.ts
Route files:    lowercase       page.tsx, layout.tsx, loading.tsx
Types:          PascalCase      types/patient.ts → interface Patient
Constants:      UPPER_SNAKE     API_BASE_URL, MAX_PAGE_SIZE
```

### Import Order

```typescript
// 1. React imports
import { useState, useEffect } from 'react'

// 2. External libraries
import { useQuery } from '@tanstack/react-query'
import { format } from 'date-fns'

// 3. Internal aliases
import { Button } from '@/components/ui/button'
import { usePatients } from '@/lib/queries/patients'
import type { Patient } from '@/types/patient'

// 4. Relative imports
import { PatientCard } from './PatientCard'
import './styles.css'
```

### Comments Guidelines

**❌ Comentarios innecesarios**:
```typescript
// Incrementa el contador
count++

// Obtiene el usuario
const user = getUser()
```

**✅ Comentarios útiles**:
```typescript
// RUT validation using Chilean modulo 11 algorithm
function validateRUT(rut: string): boolean { ... }

// HACK: Workaround for shadcn Dialog z-index issue
// TODO: Remove when shadcn/ui v2.0 is released
const dialogZIndex = 9999
```

**Regla**: Solo comenta el "por qué", no el "qué" (el código debe ser auto-explicativo).

---

## ⚛️ Next.js & React Patterns

### Server Components vs Client Components

**Default**: Usa **Server Components** (sin `'use client'`).

**Usa Client Components cuando necesites**:
```typescript
'use client'  // Agregar esta directiva cuando:

// ✅ Event handlers
<button onClick={() => console.log('clicked')}>

// ✅ State hooks
const [count, setCount] = useState(0)

// ✅ Effects
useEffect(() => { ... }, [])

// ✅ Browser APIs
window.localStorage.getItem('token')

// ✅ TanStack Query hooks
const { data } = usePatients()
```

**Patrón recomendado**: Server Component wrapper + Client Component children
```typescript
// app/(dashboard)/patients/page.tsx (Server Component)
export default function PatientsPage() {
  return (
    <div>
      <h1>Pacientes</h1>
      <PatientList />  {/* Client Component */}
    </div>
  )
}

// components/patients/PatientList.tsx (Client Component)
'use client'
export function PatientList() {
  const { data } = usePatients()  // Hooks here
  return <div>{/* render */}</div>
}
```

### Component Structure

```typescript
// 1. Imports
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import type { Patient } from '@/types/patient'

// 2. Types/Interfaces
interface PatientCardProps {
  patient: Patient
  onEdit?: (id: string) => void
}

// 3. Component
export function PatientCard({ patient, onEdit }: PatientCardProps) {
  // 3.1. Hooks
  const [isExpanded, setIsExpanded] = useState(false)

  // 3.2. Derived state
  const fullAge = `${patient.age} años`

  // 3.3. Event handlers
  const handleEdit = () => {
    onEdit?.(patient.id)
  }

  // 3.4. Early returns
  if (!patient) {
    return <div>No patient data</div>
  }

  // 3.5. Main render
  return (
    <div>
      <h3>{patient.full_name}</h3>
      <p>{fullAge}</p>
      <Button onClick={handleEdit}>Editar</Button>
    </div>
  )
}

// 4. Displayname (para debugging)
PatientCard.displayName = 'PatientCard'
```

**Límites**:
- Componentes: < 150 líneas (extraer subcomponentes si excede)
- Archivos: < 200 líneas (refactorizar si excede)

---

## 🗂️ TypeScript Patterns

### Type Definitions

```typescript
// ✅ Use interfaces para objetos
interface User {
  id: string
  name: string
  email: string
}

// ✅ Use types para unions/intersections
type Role = 'admin' | 'surgeon' | 'student'
type UserWithRole = User & { role: Role }

// ✅ Use Generics para reutilización
interface ApiResponse<T> {
  data: T
  error: string | null
}

// ❌ No uses any
const data: any = await fetch(...)  // ❌

// ✅ Usa tipos específicos o unknown
const data: Patient[] = await apiClient.get('/patients')  // ✅
```

### Type Guards

```typescript
// Type guard personalizado
function isPatient(obj: unknown): obj is Patient {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'full_name' in obj
  )
}

// Uso
const data: unknown = await fetch('/api')
if (isPatient(data)) {
  console.log(data.full_name)  // TypeScript sabe que es Patient
}
```

### Utility Types

```typescript
// Partial<T>: Todos los campos opcionales
type PartialPatient = Partial<Patient>

// Pick<T, Keys>: Selecciona campos específicos
type PatientName = Pick<Patient, 'id' | 'full_name'>

// Omit<T, Keys>: Excluye campos
type PatientWithoutDates = Omit<Patient, 'created_at' | 'updated_at'>

// Record<K, V>: Objeto con keys de tipo K y values de tipo V
type PatientsById = Record<string, Patient>
```

---

## 🔄 State Management Patterns

### Server State (API Data)

**Usa TanStack Query para todo dato que viene del servidor.**

#### Query Hooks (GET)

```typescript
// lib/queries/patients.ts
import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/lib/api'
import type { Patient, PaginatedResponse, PatientListItem } from '@/types/patient'

// Lista de pacientes
export function usePatients(params: {
  page?: number
  page_size?: number
  search?: string
}) {
  return useQuery({
    queryKey: ['patients', params],
    queryFn: async () => {
      const { data } = await apiClient.get<PaginatedResponse<PatientListItem>>(
        '/patients',
        { params }
      )
      return data
    },
    staleTime: 60 * 1000, // 1 minuto
  })
}

// Paciente individual
export function usePatient(id: string) {
  return useQuery({
    queryKey: ['patients', id],
    queryFn: async () => {
      const { data } = await apiClient.get<Patient>(`/patients/${id}`)
      return data
    },
    enabled: !!id,  // Solo ejecuta si id existe
  })
}
```

**Query Keys Pattern**:
```typescript
// Consistente y predecible
['patients']                          // Lista base
['patients', { page: 1 }]            // Con params
['patients', id]                      // Individual
['patients', id, 'procedures']        // Nested resource
```

#### Mutation Hooks (POST/PUT/DELETE)

```typescript
// lib/mutations/patients.ts
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api'
import type { Patient, PatientCreateInput } from '@/types/patient'
import { toast } from 'sonner'

// Crear paciente
export function useCreatePatient() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: PatientCreateInput) => {
      const response = await apiClient.post<Patient>('/patients', data)
      return response.data
    },
    onSuccess: () => {
      // Invalida queries relacionadas
      queryClient.invalidateQueries({ queryKey: ['patients'] })
      toast.success('Paciente creado exitosamente')
    },
    onError: (error) => {
      toast.error('Error al crear paciente')
      console.error('Create patient error:', error)
    }
  })
}

// Actualizar paciente
export function useUpdatePatient(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: Partial<Patient>) => {
      const response = await apiClient.put<Patient>(`/patients/${id}`, data)
      return response.data
    },
    onSuccess: (data) => {
      // Invalida lista y detalle específico
      queryClient.invalidateQueries({ queryKey: ['patients'] })
      queryClient.invalidateQueries({ queryKey: ['patients', id] })
      toast.success('Paciente actualizado')
    }
  })
}

// Eliminar paciente
export function useDeletePatient() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/patients/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patients'] })
      toast.success('Paciente eliminado')
    }
  })
}
```

#### Optimistic Updates (Opcional)

```typescript
export function useUpdatePatient(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: Partial<Patient>) => {
      const response = await apiClient.put(`/patients/${id}`, data)
      return response.data
    },
    // Actualización optimista
    onMutate: async (newData) => {
      // Cancela queries en vuelo
      await queryClient.cancelQueries({ queryKey: ['patients', id] })

      // Snapshot del valor anterior
      const previousPatient = queryClient.getQueryData(['patients', id])

      // Actualiza optimísticamente
      queryClient.setQueryData(['patients', id], (old: Patient) => ({
        ...old,
        ...newData
      }))

      return { previousPatient }
    },
    // Rollback en caso de error
    onError: (err, newData, context) => {
      queryClient.setQueryData(['patients', id], context?.previousPatient)
      toast.error('Error al actualizar')
    },
    // Refetch después de éxito o error
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['patients', id] })
    }
  })
}
```

### Client State (UI State)

**Para estado local de UI, usa:**

#### 1. useState para componente local

```typescript
function PatientList() {
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  return <div>{/* render */}</div>
}
```

#### 2. React Context para estado global de UI

```typescript
// context/SidebarContext.tsx
import { createContext, useContext, useState } from 'react'

interface SidebarContextType {
  isOpen: boolean
  toggle: () => void
}

const SidebarContext = createContext<SidebarContextType | null>(null)

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(true)

  const toggle = () => setIsOpen(!isOpen)

  return (
    <SidebarContext.Provider value={{ isOpen, toggle }}>
      {children}
    </SidebarContext.Provider>
  )
}

export function useSidebar() {
  const context = useContext(SidebarContext)
  if (!context) {
    throw new Error('useSidebar must be used within SidebarProvider')
  }
  return context
}
```

**Uso**:
```typescript
// app/layout.tsx
export default function RootLayout({ children }) {
  return (
    <SidebarProvider>
      {children}
    </SidebarProvider>
  )
}

// components/Sidebar.tsx
function Sidebar() {
  const { isOpen, toggle } = useSidebar()

  return (
    <aside className={isOpen ? 'block' : 'hidden'}>
      <button onClick={toggle}>Toggle</button>
    </aside>
  )
}
```

---

## 📝 Form Handling Pattern

**Siempre usa React Hook Form + Zod.**

### 1. Define Zod Schema

```typescript
// lib/validations/patient.ts
import { z } from 'zod'

export const patientSchema = z.object({
  full_name: z.string()
    .min(2, 'Nombre debe tener al menos 2 caracteres')
    .max(100, 'Nombre muy largo'),

  rut: z.string()
    .regex(/^\d{7,8}-[\dkK]$/, 'RUT inválido (formato: 12345678-9)')
    .nullable()
    .optional(),

  date_of_birth: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha inválida (formato: YYYY-MM-DD)'),

  gender: z.enum(['male', 'female', 'other', 'unknown']),

  height_cm: z.number()
    .min(50, 'Altura mínima 50cm')
    .max(250, 'Altura máxima 250cm')
    .nullable()
    .optional(),

  weight_kg: z.number()
    .min(1, 'Peso mínimo 1kg')
    .max(500, 'Peso máximo 500kg')
    .nullable()
    .optional()
})

export type PatientFormData = z.infer<typeof patientSchema>
```

### 2. Implementa Form Component

```typescript
// components/forms/PatientForm.tsx
'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { patientSchema, type PatientFormData } from '@/lib/validations/patient'
import { useCreatePatient } from '@/lib/mutations/patients'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface PatientFormProps {
  onSuccess?: () => void
}

export function PatientForm({ onSuccess }: PatientFormProps) {
  const createPatient = useCreatePatient()

  const form = useForm<PatientFormData>({
    resolver: zodResolver(patientSchema),
    defaultValues: {
      full_name: '',
      rut: null,
      date_of_birth: '',
      gender: 'unknown',
      height_cm: null,
      weight_kg: null
    }
  })

  const onSubmit = async (data: PatientFormData) => {
    try {
      await createPatient.mutateAsync(data)
      form.reset()
      onSuccess?.()
    } catch (error) {
      // Error ya manejado en mutation onError
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <Label htmlFor="full_name">Nombre Completo</Label>
        <Input
          id="full_name"
          {...form.register('full_name')}
          placeholder="Juan Pérez García"
        />
        {form.formState.errors.full_name && (
          <p className="text-sm text-red-500 mt-1">
            {form.formState.errors.full_name.message}
          </p>
        )}
      </div>

      <div>
        <Label htmlFor="rut">RUT (opcional)</Label>
        <Input
          id="rut"
          {...form.register('rut')}
          placeholder="12345678-9"
        />
        {form.formState.errors.rut && (
          <p className="text-sm text-red-500 mt-1">
            {form.formState.errors.rut.message}
          </p>
        )}
      </div>

      {/* ... más campos ... */}

      <Button
        type="submit"
        disabled={createPatient.isPending}
      >
        {createPatient.isPending ? 'Creando...' : 'Crear Paciente'}
      </Button>
    </form>
  )
}
```

### 3. Form Patterns

#### Valores por defecto con data existente (Edit Mode)

```typescript
interface PatientFormProps {
  patient?: Patient  // Si existe, es edit mode
  onSuccess?: () => void
}

export function PatientForm({ patient, onSuccess }: PatientFormProps) {
  const createPatient = useCreatePatient()
  const updatePatient = useUpdatePatient(patient?.id || '')

  const form = useForm<PatientFormData>({
    resolver: zodResolver(patientSchema),
    defaultValues: patient || {
      full_name: '',
      // ... defaults
    }
  })

  const onSubmit = async (data: PatientFormData) => {
    if (patient) {
      await updatePatient.mutateAsync(data)
    } else {
      await createPatient.mutateAsync(data)
    }
    onSuccess?.()
  }

  // ... resto del form
}
```

#### Validación condicional

```typescript
const procedureSchema = z.object({
  has_complications: z.boolean(),
  complications_description: z.string().optional()
}).refine(
  (data) => {
    // Si has_complications es true, description es requerida
    if (data.has_complications && !data.complications_description) {
      return false
    }
    return true
  },
  {
    message: 'Descripción de complicaciones es requerida',
    path: ['complications_description']
  }
)
```

---

## 🌐 API Integration Pattern

### Axios Client Setup

```typescript
// lib/api.ts
import axios from 'axios'

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1',
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000  // 10 segundos
})

// Request interceptor (agregar auth token)
apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('access_token')
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor (manejar errores globales)
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    // Token expirado → Refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const refreshToken = localStorage.getItem('refresh_token')
        const { data } = await axios.post('/auth/refresh', { refreshToken })

        localStorage.setItem('access_token', data.access_token)

        // Reintentar request original
        originalRequest.headers.Authorization = `Bearer ${data.access_token}`
        return apiClient(originalRequest)
      } catch (refreshError) {
        // Refresh falló → Redirect a login
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        window.location.href = '/login'
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)
```

### Error Handling

```typescript
// types/api.ts
export interface ApiError {
  detail: string
  status_code: number
}

// lib/mutations/patients.ts
export function useCreatePatient() {
  return useMutation({
    mutationFn: async (data: PatientCreateInput) => {
      try {
        const response = await apiClient.post<Patient>('/patients', data)
        return response.data
      } catch (error) {
        if (axios.isAxiosError(error)) {
          const apiError = error.response?.data as ApiError
          throw new Error(apiError.detail || 'Error al crear paciente')
        }
        throw error
      }
    },
    onError: (error: Error) => {
      toast.error(error.message)
    }
  })
}
```

---

## 🎨 Styling with Tailwind CSS

### Utility Classes

```tsx
// ✅ Usa utilities de Tailwind
<div className="flex items-center justify-between p-4 bg-white rounded-lg shadow-md">
  <h2 className="text-xl font-bold text-gray-900">Title</h2>
  <button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
    Action
  </button>
</div>

// ❌ No uses inline styles
<div style={{ display: 'flex', padding: '16px' }}>...</div>
```

### Class Merging Utility

```typescript
// lib/utils.ts
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

**Uso**:
```tsx
import { cn } from '@/lib/utils'

interface ButtonProps {
  variant?: 'primary' | 'secondary'
  className?: string
}

export function Button({ variant = 'primary', className, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        'px-4 py-2 rounded font-medium',
        variant === 'primary' && 'bg-blue-500 text-white',
        variant === 'secondary' && 'bg-gray-200 text-gray-900',
        className  // Permite override externo
      )}
      {...props}
    />
  )
}
```

### Responsive Design

```tsx
// Mobile-first approach
<div className="
  text-sm md:text-base lg:text-lg     // Texto crece con screen size
  grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3  // Layout adaptativo
  p-4 md:p-6 lg:p-8                   // Padding aumenta
">
  Content
</div>
```

**Breakpoints**:
```
sm: 640px
md: 768px
lg: 1024px
xl: 1280px
2xl: 1536px
```

---

## ♿ Accessibility Patterns

### ARIA Labels

```tsx
<button
  aria-label="Eliminar paciente"
  aria-describedby="delete-description"
  onClick={handleDelete}
>
  <TrashIcon />
</button>
<span id="delete-description" className="sr-only">
  Esto eliminará permanentemente al paciente y todos sus procedimientos
</span>
```

### Keyboard Navigation

```tsx
function PatientCard({ patient }: { patient: Patient }) {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      handleClick()
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className="cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
    >
      {patient.full_name}
    </div>
  )
}
```

### Screen Reader Only Content

```tsx
// Utility class en globals.css
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}

// Uso
<span className="sr-only">Campo requerido</span>
```

---

## 🔒 Security Best Practices

### Token Storage

```typescript
// ✅ Almacenamiento seguro
// Option A: localStorage (actual MVP)
localStorage.setItem('access_token', token)

// Option B: httpOnly cookies (recomendado para producción)
// Requiere cambios en backend para enviar cookies
```

### XSS Prevention

```tsx
// ✅ React escapa automáticamente
<div>{user.name}</div>  // Seguro

// ❌ Peligroso: dangerouslySetInnerHTML
<div dangerouslySetInnerHTML={{ __html: userInput }} />  // Evitar

// ✅ Si necesitas HTML, sanitízalo primero
import DOMPurify from 'dompurify'
<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(userInput) }} />
```

### Input Validation

```typescript
// ✅ Valida en cliente Y servidor
// Cliente (Zod)
const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
})

// Servidor valida de nuevo (backend hace esto)
```

---

## 📚 TypeScript Types Reference

Ver tipos completos en:
- [`types/api.ts`](../types/api.ts) - Core API types
- [`types/patient.ts`](../types/patient.ts) - Patient types
- [`types/procedure.ts`](../types/procedure.ts) - Procedure types
- [`types/share.ts`](../types/share.ts) - Share types (Phase 6)
- [`types/dashboard.ts`](../types/dashboard.ts) - Dashboard types (Phase 3)

### Quick Reference

```typescript
// Paginación
interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    total: number
    page: number
    page_size: number
    total_pages: number
    has_next: boolean
    has_prev: boolean
  }
}

// Patient
interface Patient {
  id: string
  full_name: string
  rut: string | null
  date_of_birth: string  // YYYY-MM-DD
  gender: 'male' | 'female' | 'other' | 'unknown'
  age: number  // Calculado por backend
  height_cm: number | null
  weight_kg: number | null
  bmi: number | null  // Calculado por backend
  created_at: string  // ISO 8601
  updated_at: string
}

// Procedure
interface Procedure {
  id: string
  patient_id: string
  surgeon_id: string
  procedure_category: 'urgencias' | 'electiva' | 'especialista_llamado'
  procedure_names: string[]
  diagnosis: string
  notes: string | null
  asa_classification: 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI'
  health_regime: 'publico' | 'privado' | 'isapre'
  requires_icu: boolean
  main_role: 'cirujano_principal' | 'ayudante_instructor' | 'ayudante'
  surgeon_role: 'attending_surgeon' | 'chief_resident' | 'senior_resident' | 'junior_resident'
  surgery_date: string  // YYYY-MM-DD
  duration_minutes: number
  has_complications: boolean
  complications_description: string | null
  created_at: string
  updated_at: string
}
```

---

## 🧪 Testing Patterns (Recommended)

### Unit Tests con Vitest

```typescript
// hooks/__tests__/useDebounce.test.ts
import { renderHook, act } from '@testing-library/react'
import { useDebounce } from '../useDebounce'

describe('useDebounce', () => {
  it('debounces value changes', async () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'initial', delay: 300 } }
    )

    expect(result.current).toBe('initial')

    rerender({ value: 'updated', delay: 300 })

    // Inmediatamente después, valor no cambia
    expect(result.current).toBe('initial')

    // Después de 300ms, valor se actualiza
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 300))
    })

    expect(result.current).toBe('updated')
  })
})
```

### Component Tests

```typescript
// components/__tests__/PatientCard.test.tsx
import { render, screen } from '@testing-library/react'
import { PatientCard } from '../PatientCard'

describe('PatientCard', () => {
  const mockPatient = {
    id: '123',
    full_name: 'Juan Pérez',
    age: 45,
    // ... más campos
  }

  it('renders patient information', () => {
    render(<PatientCard patient={mockPatient} />)

    expect(screen.getByText('Juan Pérez')).toBeInTheDocument()
    expect(screen.getByText('45 años')).toBeInTheDocument()
  })
})
```

---

## 🔧 Performance Optimization

### Dynamic Imports

```typescript
// ✅ Lazy load componentes pesados
import dynamic from 'next/dynamic'

const HeavyChart = dynamic(() => import('@/components/dashboard/ProcedureChart'), {
  loading: () => <div>Cargando gráfico...</div>,
  ssr: false  // Solo renderiza en cliente
})

export default function DashboardPage() {
  return (
    <div>
      <h1>Dashboard</h1>
      <HeavyChart />
    </div>
  )
}
```

### React.memo

```typescript
// ✅ Memoiza componentes que no cambian frecuentemente
import { memo } from 'react'

const PatientCard = memo(function PatientCard({ patient }: { patient: Patient }) {
  return <div>{patient.full_name}</div>
})
```

### useMemo y useCallback

```typescript
function PatientList({ patients }: { patients: Patient[] }) {
  // ✅ Memoiza cálculos costosos
  const sortedPatients = useMemo(() => {
    return patients.sort((a, b) => a.full_name.localeCompare(b.full_name))
  }, [patients])

  // ✅ Memoiza callbacks pasados a children
  const handleSelect = useCallback((id: string) => {
    console.log('Selected:', id)
  }, [])

  return (
    <div>
      {sortedPatients.map(p => (
        <PatientCard key={p.id} patient={p} onSelect={handleSelect} />
      ))}
    </div>
  )
}
```

---

## 🔗 Resources

### Official Documentation
- **Next.js**: https://nextjs.org/docs
- **React**: https://react.dev
- **TypeScript**: https://www.typescriptlang.org/docs
- **TanStack Query**: https://tanstack.com/query/latest
- **React Hook Form**: https://react-hook-form.com
- **Zod**: https://zod.dev
- **Tailwind CSS**: https://tailwindcss.com
- **shadcn/ui**: https://ui.shadcn.com

### Tools
- **Lucide Icons**: https://lucide.dev
- **date-fns**: https://date-fns.org
- **Sonner**: https://sonner.emilkowal.ski

---

**Mantén este documento actualizado cuando introduzcas nuevos patterns o tomes decisiones de arquitectura significativas.**
