# QX Log Frontend MVP - UI/UX Specification

**Version**: 1.0
**Last Updated**: 2025-10-29
**Status**: Reference Document
**Based on**: Screenshots in `docs/layouts/`

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Layout Structure](#layout-structure)
3. [Design System](#design-system)
4. [Component Specifications](#component-specifications)
5. [Page Specifications](#page-specifications)
6. [Responsive Behavior](#responsive-behavior)
7. [Implementation Notes](#implementation-notes)

---

## Overview

### Purpose

Este documento especifica el diseño visual y comportamiento de la interfaz del sistema QX Log basado en capturas de pantalla del prototipo funcional anterior.

### Reference Screenshots

Las capturas de referencia se encuentran en `docs/layouts/`:
- `vista-todos-procedimientos.png` - Lista principal de procedimientos
- `vista-formulario-nuevo-procedimiento-info-paciente.png` - Wizard paso 1
- `vista-formulario-nuevo-procedimiento-2.png` - Wizard paso 4

---

## Layout Structure

### Global Layout Components

```
┌─────────────────────────────────────────────────────────────┐
│ Header (Fixed Top)                                          │
│ - Logo + Title (Left)                                       │
│ - User Profile (Right): Name, Role, Avatar                  │
├──────────┬──────────────────────────────────────────────────┤
│          │                                                   │
│ Sidebar  │ Main Content Area                                │
│ (Left)   │ - Page Title + Description                       │
│          │ - Action Buttons (Top Right)                     │
│ - Inicio │ - Filters / Search (if applicable)               │
│ - Proc.  │ - Content (Table / Form / Cards)                 │
│ - Pac.   │                                                   │
│ - Rep.   │                                                   │
│          │                                                   │
│ (Fixed)  │ (Scrollable)                                     │
│          │                                                   │
└──────────┴──────────────────────────────────────────────────┘
```

### Header Specifications

**Component**: `components/layouts/Header.tsx`

**Structure**:
```tsx
- Logo Icon (Medical clipboard icon in blue circle)
- App Name: "QX Log" (Bold, dark text)
- [Spacer]
- User Info (Right aligned):
  - User Full Name (Bold)
  - User Role + Specialty (Smaller text, gray)
  - Avatar Circle with initials (Blue background)
```

**Styling**:
- Height: `64px` (h-16)
- Background: White with bottom border
- Border: `1px solid gray-200`
- Padding: `0 24px` (px-6)

### Sidebar Specifications

**Component**: `components/layouts/Sidebar.tsx`

**Structure**:
- Width: `240px` (Desktop), Collapsible on mobile
- Background: Light gray (`bg-gray-50`)
- Navigation Items:
  1. **Inicio** (Home icon)
  2. **Procedimientos** (Surgical icon) ← Active state with blue background
  3. **Pacientes** (Users icon) + Badge "(Próximamente)"
  4. **Reportes** (Document icon) + Badge "(Próximamente)"

**Active State**:
- Background: Blue (`bg-blue-600`)
- Text: White
- Border radius: `6px` (rounded-md)

**Inactive State**:
- Text: Gray (`text-gray-600`)
- Hover: Light gray background

**Bottom Section**:
- "Cerrar Sesión" link (with logout icon)

---

## Design System

### Color Palette

**Primary Colors**:
- **Primary Blue**: `#4F6BFF` (Buttons, active states, accents)
- **Primary Dark**: `#1E40AF` (Hover states)

**Neutral Colors**:
- **Background**: `#F9FAFB` (gray-50)
- **Surface**: `#FFFFFF` (white)
- **Border**: `#E5E7EB` (gray-200)
- **Text Primary**: `#111827` (gray-900)
- **Text Secondary**: `#6B7280` (gray-500)

**Semantic Colors**:
- **Error/Alert**: `#EF4444` (red-500) - Used for "Datos Post-op Pendientes" badge
- **Success**: `#10B981` (green-500) - Used for completed steps
- **Info**: `#3B82F6` (blue-500)
- **Warning**: `#F59E0B` (amber-500)

**Status Badge Colors**:
- **Pending**: Red background (`bg-red-100`), Red text (`text-red-700`)
- **Archived**: Gray background (`bg-gray-100`), Gray text (`text-gray-700`)
- **Completed**: Green check icon

### Typography

**Font Family**: System font stack (Default Next.js)
```css
font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
```

**Text Scales**:
- **Page Title**: `text-3xl` (30px) - Bold
- **Page Description**: `text-base` (16px) - Regular, Gray
- **Section Title**: `text-xl` (20px) - Semibold
- **Body Text**: `text-sm` (14px) - Regular
- **Labels**: `text-sm` (14px) - Medium
- **Helper Text**: `text-xs` (12px) - Regular, Gray

### Spacing System

**Consistent Spacing** (Tailwind scale):
- `xs`: `4px` (1)
- `sm`: `8px` (2)
- `md`: `12px` (3)
- `lg`: `16px` (4)
- `xl`: `24px` (6)
- `2xl`: `32px` (8)

### Border Radius

- **Buttons**: `6px` (rounded-md)
- **Cards**: `8px` (rounded-lg)
- **Inputs**: `6px` (rounded-md)
- **Badges**: `12px` (rounded-full)

### Shadows

- **Card**: `shadow-sm` (Subtle shadow for cards)
- **Dropdown**: `shadow-md` (Medium shadow for dropdowns)
- **Modal**: `shadow-lg` (Large shadow for modals)

---

## Component Specifications

### 1. Action Buttons (Primary)

**Component**: `components/ui/button.tsx` (shadcn variant)

**Primary Button**:
```tsx
<Button variant="default" size="default">
  <Icon /> Texto
</Button>
```

**Styling**:
- Background: Primary Blue (`bg-blue-600`)
- Text: White
- Padding: `12px 24px` (px-6 py-3)
- Border radius: `6px`
- Font: Medium weight
- Icon: Left aligned with `mr-2`

**Examples from screenshots**:
- "Exportar Reportes" (with download icon)
- "Nuevo Procedimiento" (with plus icon)
- "Siguiente" button (with arrow icon)

### 2. Data Table

**Component**: `components/shared/DataTable.tsx`

**Structure**:
- Header row: Gray background (`bg-gray-50`)
- Rows: White background, hover state (`hover:bg-gray-50`)
- Borders: Subtle (`border-gray-200`)
- Zebra striping: None

**Columns (Procedure List)**:
1. **Paciente** (Patient name)
2. **Procedimiento** (Procedure name - can be long text)
3. **Fecha del Procedimiento** (Date in Spanish format)
4. **Seguimiento Post-Op** (Badge component)
5. **Acciones** ("Ver Detalles" link)

**Cell Padding**: `16px` vertical, `12px` horizontal

### 3. Status Badges

**Component**: `components/ui/badge.tsx` (shadcn)

**Variants**:

**Pending (Red)**:
```tsx
<Badge variant="destructive">
  Datos Post-op Pendientes
</Badge>
```
- Background: `bg-red-100`
- Text: `text-red-700`
- Border radius: `12px` (rounded-full)
- Padding: `4px 12px`

**Archived (Gray)**:
```tsx
<Badge variant="secondary">
  Archivado
</Badge>
```
- Background: `bg-gray-100`
- Text: `text-gray-700`

### 4. Filter Controls

**Component**: `components/shared/FilterBar.tsx`

**Layout** (Horizontal row with multiple controls):

1. **Dropdown Filters** (Select components):
   - "Todos los estados"
   - "Todos los tipos"
   - "Todos" (multiple)
   - "Todas" (multiple)
   - "Todas las severidades"

2. **Date Pickers**:
   - Two date inputs with calendar icon
   - Placeholder: "dd/mm/aaaa"

3. **Clear Filters Button**:
   - Icon: Filter with X
   - Text: "Limpiar Filtros"
   - Variant: Ghost/Outline

**Spacing**: `gap-4` between controls

### 5. Search Bar

**Component**: `components/shared/SearchBar.tsx`

**Structure**:
```tsx
<Input
  type="search"
  placeholder="Buscar por paciente, RUT, procedimiento o diagnóstico..."
  icon={SearchIcon}
/>
```

**Styling**:
- Width: Full width of container
- Height: `40px`
- Border: `1px solid gray-300`
- Border radius: `6px`
- Icon: Left aligned inside input
- Padding left: `40px` (to account for icon)

### 6. Multi-Step Form (Wizard)

**Component**: `components/forms/ProcedureWizard.tsx`

**Structure**:

**Top Section**:
- "← Volver" link (back to list)
- Title: "Nuevo Procedimiento Médico" (text-2xl, bold)
- Subtitle: "Complete la información del procedimiento paso a paso" (text-gray-500)

**Progress Indicator**:
- Text: "Paso 1 de 6" + "17% completado" (right aligned)
- Progress bar: Blue filled portion, gray background
- Height: `8px`, Rounded full

**Step Navigator** (Horizontal tabs):
```
┌────────────┬──────────┬──────────┬──────────┬──────────┬──────────┐
│ [Icon]     │ [Icon]   │ [Icon]   │ [Icon]   │ [Icon]   │ [Icon]   │
│ Info del   │ Datos    │ Clasif.  │ Info     │ Equipo   │ Post-Op  │
│ Paciente   │ Físicos  │ Médica   │ Médica   │ Médico   │          │
│ (Active)   │          │          │ (✓)      │          │          │
└────────────┴──────────┴──────────┴──────────┴──────────┴──────────┘
```

**States**:
- **Active**: Blue background, blue text
- **Completed**: Green checkmark icon
- **Pending**: Gray text, gray icon

**Form Content Area**:
- White card with padding (`p-8`)
- Section title with icon (e.g., "👤 Información del Paciente")
- Section description (gray text)
- Form fields (see below)

**Info Box** (Blue background):
```tsx
<Alert variant="info">
  <InfoIcon />
  <AlertTitle>Información Importante</AlertTitle>
  <AlertDescription>
    <ul>
      <li>Bullet points...</li>
    </ul>
  </AlertDescription>
</Alert>
```

**Navigation Buttons** (Bottom):
- "← Anterior" (left, ghost variant) - Disabled on step 1
- "Siguiente →" (right, primary variant)
- "Autoguardado activo" (center, small text with save icon)

### 7. Form Fields

**Text Input**:
```tsx
<div className="space-y-2">
  <Label htmlFor="nombre">Nombre *</Label>
  <Input
    id="nombre"
    placeholder="Ingrese el nombre del paciente"
  />
</div>
```

**Input with Helper Text**:
```tsx
<Label>RUT del Paciente (Opcional)</Label>
<Input placeholder="12.345.678-9 (opcional para urgencias)" />
<p className="text-xs text-gray-500">
  Ingrese el RUT sin puntos ni guion
</p>
```

**Two-Column Layout** (Desktop):
```tsx
<div className="grid grid-cols-2 gap-4">
  <FormField name="nombre" />
  <FormField name="apellido" />
</div>
```

---

## Page Specifications

### Page 1: Registro de Procedimientos (List View)

**Route**: `/procedures` or `/` (Dashboard)

**File**: `app/(dashboard)/procedures/page.tsx`

**Layout**:

```
┌─────────────────────────────────────────────────────────────┐
│ Registro de Procedimientos                                  │
│ Visualiza, busca y gestiona todos los procedimientos...     │
│                                                              │
│ [Exportar Reportes] [+ Nuevo Procedimiento]  ← Right aligned│
├─────────────────────────────────────────────────────────────┤
│ [Search Bar - Full width]                                   │
├─────────────────────────────────────────────────────────────┤
│ [Estado ▾] [Tipos ▾] [Date] - [Date] [▾] [▾] [▾] [Limpiar] │
├─────────────────────────────────────────────────────────────┤
│ Paciente    | Procedimiento        | Fecha  | Post-Op | Acc │
│─────────────────────────────────────────────────────────────│
│ Lucho Pay   | Lobotomia Costal... | 21 oct | [Pend] | Ver  │
│ Pamela Guer | Nefrectomia...      | 29 sep | [Arch] | Ver  │
│ ...                                                          │
└─────────────────────────────────────────────────────────────┘
```

**Key Elements**:
1. Page title + description
2. Two action buttons (right aligned)
3. Search bar (full width)
4. Filter row (multiple controls)
5. Data table with pagination

**Data Display**:
- Patient names are clickable (link to patient detail)
- Procedure names can wrap if long
- Dates in Spanish format: "21 de octubre de 2025"
- Status badges with appropriate colors
- "Ver Detalles" link in actions column

### Page 2: Nuevo Procedimiento (Multi-Step Form)

**Route**: `/procedures/new`

**File**: `app/(dashboard)/procedures/new/page.tsx`

**Step 1: Información del Paciente**

**Layout**:
```
┌─────────────────────────────────────────────────────────────┐
│ ← Volver                                                     │
│                                                              │
│ Nuevo Procedimiento Médico                                  │
│ Complete la información del procedimiento paso a paso       │
├─────────────────────────────────────────────────────────────┤
│ Paso 1 de 6                                    17% completado│
│ ▓▓▓░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
├─────────────────────────────────────────────────────────────┤
│ [1: Activo] [2] [3] [4] [5] [6]  ← Step navigator           │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  👤 Información del Paciente                                 │
│  Complete nombre, apellido y RUT del paciente               │
│                                                              │
│  ┌────────────────┐ ┌────────────────┐                      │
│  │ Nombre *       │ │ Apellido *     │                      │
│  │ [Input______]  │ │ [Input______]  │                      │
│  └────────────────┘ └────────────────┘                      │
│                                                              │
│  🆔 RUT del Paciente (Opcional)                              │
│  ┌─────────────────���────────────────────────┐               │
│  │ 12.345.678-9 (opcional para urgencias)   │               │
│  └──────────────────────────────────────────┘               │
│  Ingrese el RUT sin puntos ni guion                         │
│                                                              │
│  ┌─────────────────────────────────────────────────────────┐│
│  │ ℹ️ Información Importante                                ││
│  │ • El RUT es opcional para casos de urgencia...          ││
│  │ • Puede agregarse posteriormente...                     ││
│  │ • Si se proporciona, debe incluir el dígito verificador ││
│  │ • Verifique que los datos del paciente sean correctos   ││
│  └─────────────────────────────────────────────────────────┘│
│                                                              │
├─────────────────────────────────────────────────────────────┤
│ ← Anterior          💾 Autoguardado activo      Siguiente → │
└─────────────────────────────────────────────────────────────┘
```

**Step 4: Información Médica** (Example of mid-step)

**Layout shows**:
- Progress: "Paso 4 de 6" + "67% completado"
- Steps 1-3 have green checkmarks (completed)
- Step 4 is active (blue background)
- Steps 5-6 are pending (gray)

**Form Fields**:
- "Diagnóstico Principal" (Textarea with placeholder and minimum character count)
- "Fecha en que fue realizado el procedimiento *" (Date picker)
- "Procedimientos a Realizar" section with search input

**Key UX Features**:
- Autosave indicator (gives confidence)
- Clear progress visualization
- Helper text for complex fields
- Validation hints before submission

---

## Responsive Behavior

### Desktop (1280px+)

- Sidebar: Fixed, visible, 240px width
- Content: Maximum width 1200px, centered
- Forms: Two-column layout where applicable
- Tables: All columns visible

### Tablet (768px - 1023px)

- Sidebar: Collapsible, overlay when open
- Header: Hamburger menu icon (left)
- Content: Full width with padding
- Forms: Single column
- Tables: Horizontal scroll if needed

### Mobile (< 768px)

- Sidebar: Hidden by default, full-screen overlay when open
- Header: Compact (smaller logo, abbreviated user info)
- Content: Full width, minimal padding
- Forms: Single column, larger touch targets
- Tables: Card view instead of table (stacked data)

**Breakpoints**:
```tsx
sm: '640px',   // Mobile landscape
md: '768px',   // Tablet
lg: '1024px',  // Desktop
xl: '1280px',  // Large desktop
```

---

## Implementation Notes

### Critical UI Requirements

1. **Multi-Step Form State Management**:
   - Use React Hook Form with multiple schemas
   - Save form state to localStorage on each step (autosave)
   - Validate current step before allowing "Siguiente"
   - Show validation errors inline

2. **Table Performance**:
   - Use TanStack Table for filtering/sorting
   - Implement pagination (20 items per page)
   - Virtualize if list exceeds 100 items

3. **Responsive Tables**:
   - Desktop: Full table
   - Mobile: Convert to card layout:
     ```tsx
     <Card>
       <CardHeader>Patient Name</CardHeader>
       <CardContent>
         <p>Procedure: ...</p>
         <p>Date: ...</p>
         <Badge>Status</Badge>
       </CardContent>
     </Card>
     ```

4. **Loading States**:
   - Skeleton loaders for tables (shimmer effect)
   - Spinner inside buttons during mutations
   - Suspense boundaries for lazy-loaded components

5. **Error Handling**:
   - Inline validation errors (red text below field)
   - Toast notifications for API errors (top-right)
   - Error boundary for crash recovery

### Accessibility Considerations

1. **Keyboard Navigation**:
   - All interactive elements accessible via Tab
   - Enter/Space to activate buttons
   - Escape to close modals/dropdowns
   - Arrow keys for date pickers

2. **ARIA Labels**:
   - Form fields: `aria-label` or `<Label>` with `htmlFor`
   - Buttons with icons: `aria-label="Nuevo Procedimiento"`
   - Status badges: `role="status"` for screen readers
   - Progress bar: `role="progressbar"` with `aria-valuenow`

3. **Color Contrast**:
   - All text meets WCAG AA standards (4.5:1 ratio)
   - Error messages in red have sufficient contrast
   - Focus indicators visible (blue ring)

### Animation & Transitions

**Subtle Animations Only**:
- Button hover: Background color transition (150ms)
- Dropdown open: Fade in + slide down (200ms)
- Toast notifications: Slide in from right (300ms)
- Page transitions: None (instant)

**Motion Preferences**:
```tsx
// Respect user's motion preferences
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
```

---

## Component Mapping to shadcn/ui

| Custom Component | shadcn/ui Base | Customization |
|------------------|----------------|---------------|
| ProcedureTable | `table.tsx` | Add hover states, status badges |
| FilterBar | `select.tsx` + `input.tsx` | Group in flex row |
| StatusBadge | `badge.tsx` | Custom color variants |
| WizardStepper | Custom | Build from scratch with icons |
| InfoAlert | `alert.tsx` | Blue variant with icon |
| SearchBar | `input.tsx` | Add search icon, larger size |
| ActionButton | `button.tsx` | Primary variant with icon |

---

## Future Enhancements (Post-MVP)

**Not in current scope but visible in screenshots**:
- "Exportar Reportes" functionality
- Advanced filters persistence (URL params)
- Bulk actions on table rows
- Drag-and-drop file uploads
- Real-time collaboration indicators

---

## Reference Links

- **Tailwind CSS**: https://tailwindcss.com/docs
- **shadcn/ui**: https://ui.shadcn.com/docs
- **Lucide Icons**: https://lucide.dev/icons
- **React Hook Form**: https://react-hook-form.com
- **TanStack Table**: https://tanstack.com/table/latest

---

**End of UI Specification Document**

**Status**: Ready for Implementation

**Next Steps**: Reference this document when implementing tickets in Phase 1 (Auth), Phase 3 (Procedures), and Phase 7 (Layout & Polish).
