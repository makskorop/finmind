# Analytics Ledger Screen & Dynamic Transaction Modal

## Goal
Implement the full-stack architecture for the Analytics Screen and the global Add Transaction Modal, supporting dynamic custom categories, time-value conversion, and complex filtering.

## Proposed Changes

### Backend Data & API Layer (`apps/api` & `packages/shared-types`)

#### [MODIFY] `packages/shared-types/src/enums/transaction-category.enum.ts`
- Keep enum for frontend predefined constants, but adjust typings to allow for generic strings when used in payload models.

#### [MODIFY] `apps/api/src/entities/transaction.entity.ts`
- Change `@Column({ type: 'enum' ... })` on the `category` property to a standard `varchar` string column to natively support custom category names.

#### [NEW] `apps/api/src/database/migrations/...`
- Generate a TypeORM migration to convert the PostgreSQL enum to a varchar for the `category` column.

#### [MODIFY] `apps/api/src/modules/transactions/dto/`
- **`create-transaction.dto.ts` & `update-transaction.dto.ts`**: Remove `@IsEnum` on `category` and replace it with `@IsString()` and `@MaxLength(50)`.
- **`get-transactions.dto.ts` [NEW]**: Add a query DTO with `@IsOptional()` filters for `type`, `startDate`, `endDate`, and `categories`.

#### [MODIFY] `apps/api/src/modules/transactions/`
- **`transactions.controller.ts`**: Update the `@Get()` method to consume the new `GetTransactionsQueryDto`.
- **`transactions.service.ts`**: Update `findAll` to parse and apply the query parameters to the DB lookup. Update `create` and `update` logic to handle string categories cleanly.

---

### Frontend Component Engineering (`apps/web`)

#### [NEW] `src/features/analytics/components/analytics-page.tsx`
- Implement desktop-first grid layout (`grid-cols-2 max-md:grid-cols-1`).
- **Left Panel**: Build a Pie Chart component utilizing `recharts` for visual category distribution.
- **Right Panel**: Build a filtering widget encompassing:
  - Income/Expense toggle.
  - Range date-picker.
  - Category multi-select dropdown.
- **Bottom Section**: Chronological scrollable transaction feed using the defined Row UI specifications.

#### [NEW] `src/components/layout/transaction-modal.tsx`
- Build a globally accessible overlay modal with `backdrop-blur-md` and `rounded-3xl` cards.
- **Focus Hook**: Use a `useRef` and `useEffect` to focus the `Amount` field on mount.
- **Live Time-Value Helper**: Implement a reactive hook reading the user's `hourlyRate` from the auth session. As `amount` changes in the form, dynamically display the computed hours and minutes.
- **Dynamic Category Input**: Implement a combobox/select that shows predefined choices alongside an inline `"+ Add custom category..."` trigger, which morphs the input into a free-text field.

#### [MODIFY] `src/components/layout/app-shell.tsx`
- Inject the `<TransactionModal />` state or global context to be triggered by the existing bottom-left FAB button.

## User Review Required
> [!IMPORTANT]
> Because we are changing the `category` from a strict enum to a generic string in the database, we will need to execute a database migration. We will use a TypeORM migration to safely perform this conversion.

## Open Questions
> [!NOTE]
> 1. For the dynamic category selector, if a user enters a custom string, should it be saved for future dropdown suggestions, or only be an ad-hoc typed value for that specific transaction?
> 2. Are there specific icon mappings you'd like for custom categories, or should we use a generic "tag" icon for any non-predefined category?

## Verification Plan

### Automated Tests
- TypeORM queries for filtering will be manually unit-tested if required, or verified against a local dev database.

### Manual Verification
- Deploy backend schema changes and restart the API.
- Launch the React app.
- Click the global FAB -> opens modal.
- Enter amount -> Verify live time-value update.
- Select/Add custom category -> Verify it works.
- Submit -> Verify item appears in Analytics and the Pie Chart recalculates.
- Test responsive toggle of Layout (Top Nav vs Bottom Nav).
