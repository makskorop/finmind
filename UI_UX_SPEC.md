# FinMind Global UI/UX Specification & Design System

This document defines the visual rules, layout behavior, and styling guidelines for the FinMind web application. All AI agents generating UI components must strictly adhere to this specification to ensure visual consistency and correct responsive degradation.

---

## 🎨 1. Color Palette (Light Mode: Clean Tech Aesthetic)

The interface uses a premium, high-contrast light theme with white and deep blue as primary colors, supplemented by behavioral psychology-driven accents.

### A. Base Backgrounds & Canvas

- **Global App Canvas:** `bg-[#F8FAFC]` (Tailwind `bg-slate-50`). Used as the main background behind all pages.
- **Containers & Cards:** `bg-[#FFFFFF]` (Tailwind `bg-white`). Used for all white widget boxes, tables, forms, and modals.
- **Dividers & Borders:** `border-[#E2E8F0]` (Tailwind `border-slate-200`). All container borders must be thin, crisp, and subtle.

### B. Typography & Text Hierarchy

- **Primary Text & Headings:** `text-[#0F172A]` (Tailwind `text-slate-900`). Used for titles, primary numbers, and body text.
- **Secondary Text / Subtitles:** `text-[#64748B]` (Tailwind `text-slate-500`). Used for labels, placeholder text, and hints.

### C. Interactive & Semantic Accents

- **Primary Actions (Buttons, Active Tabs, State Highlight):** `bg-[#2563EB]` (Tailwind `text-blue-600` / `bg-blue-600` with `hover:bg-blue-700`).
- **Mindful Waiting / Wishlist "Cooling-off" State:** `bg-[#0EA5E9]` (Tailwind `bg-sky-500` / `text-sky-600`). Soft sky blue, scientifically associated with calm, patience, and reduced impulsivity.
- **Safe-to-Spend Status (Positive Allowance):** `text-[#059669]` (Tailwind `text-emerald-600`) with soft alpha backgrounds like `bg-emerald-50`.
- **Financial Alarm / Cashflow Risk:** `text-[#EF4444]` (Tailwind `text-red-500`) with alert backgrounds like `bg-red-50`.
- **Force Majeure Balance Tag:** `bg-[#F59E0B]` (Tailwind `bg-amber-500` / `text-amber-700`).

---

## 📐 2. General Layout & Shape Rules

- **Border Radius:** All core widgets, dashboard cards, image placeholders, and modal windows must use highly rounded corners: `rounded-2xl` (16px) or `rounded-3xl` (24px).
- **Shadows:** Avoid heavy, muddy shadows. Use very soft, clean elevation: `shadow-sm` or simple `border border-slate-200`.
- **Modals & Overlays:** All modal views (e.g., Add Modal) must use a dark overlay with a heavy blur effect: `fixed inset-0 bg-slate-950/40 backdrop-blur-md z-50`.

---

## 🖥️ 3. Desktop-First Responsiveness Architecture

Since the core prototypes are designed for desktop, **default Tailwind styles (without prefixes) represent the desktop layout**. You must use Tailwind's max-width modifiers (`max-lg:`, `max-md:`, `max-sm:`) to gracefully degrade the UI for smaller screens.

### A. Global Layout & Navigation Transformation

1. **Desktop (Default Viewport, `>= 768px`):**
  - **Header Navbar:** A horizontal sticky top bar containing the "FinMind" logo, center navigation inline links (`[Dashboard, Analytics, Wishlist]`), and the User Dropdown Trigger on the far right.
    - **Dashboard Structure:** Multi-column grids (e.g., 3-column layouts for quick info blocks) and wide linear progress bars.
    - **Bottom Navigation:** **Strictly Hidden** on desktop screens.
2. **Mobile & Small Screens (`max-md:`, `< 768px`):**
  - **Top Header:** The horizontal navbar shrinks. Center navigation inline links (`Dashboard, Analytics, Wishlist`) are **hidden**.
    - **Bottom Navigation Bar:** Appears as a fixed-to-bottom bar (`fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-slate-200 z-40`). It hosts the mobile navigation tabs for user thumb-reach access.
    - **User Avatar Dropdown:** Moves to the sticky mobile top header next to the app logo.
    - **Layout Behavior:** All multi-column grids or side-by-side elements automatically wrap into a single-column stacked vertical layout (`max-md:grid-cols-1`).

### B. Contextual Floating Action Button (FAB) Behavior

- The `[Add]` action element is a primary interactive target.
- **Positioning:** Must be absolutely/fixed anchored to the bottom left part of the active interface (`fixed bottom-6 left-6 z-50`).
- **Context Rule:** * On Dashboard and Analytics, clicking it opens the **Add Transaction Modal**.
  - On the Wishlist page, clicking it opens the **Add Wishlist Item Modal**.

### C. Data Grid & Steppers

- **Onboarding Form Grid:** On desktop, it renders as an editable multi-column data sheet layout (Expense Name | Category Selector | Amount). On mobile (`max-md:`), each row refactors into a stacked card structure with individual field rows.

---

## 🎯 4. Guide for Code Implementation

When building any layout from a wireframe:

1. Check the page context to see if the global layout layer should show the top nav or bottom nav based on `max-md:` tokens.
2. Apply colors strictly from the semantic palette defined in Section 1. Do not hardcode custom hex codes outside this system.
3. Ensure that inputs use proper web/mobile accessibility helpers (e.g., currency inputs should use `inputMode="decimal"` for mobile keyboards).

