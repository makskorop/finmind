# Project Specification: FinMind Web Application

## Role & Context
You are an expert Full-Stack Software Engineer and UI/UX Architect. Your task is to help me build a mindful personal finance web application named "FinMind". 
The core philosophy of FinMind is to reduce financial anxiety through behavioral psychology, maximum automation, and cognitive rationalization of expenses (converting money into working hours).

---

## 🛠️ Core Features & Logic

1. Safe-to-Spend (Daliy Cap): A dynamic daily allowance. It recalculates every day at 00:01 or upon any transaction. 
   - Formula: Safe-to-Spend = (Income - Fixed Expenses - Monthly Savings - Total Spent This Month) / Remaining Days in Month.
   - Rollover Logic: Unspent daily limits are redistributed to increase future days. Overspending reduces future daily limits.

2. Time-Value Conversion: The system calculates the user's hourly rate based on their active work schedule. 
   - Every expense or wishlist item shows a live badge: "This costs X hours and Y minutes of your real work".

3. Wishlist Cooling-off Timer: Anti-impulse shopping zone.
   - When adding an item, the user chooses a lock duration (24 to 74 hours).
   - The "Mark as purchased" button is strictly disabled/locked until the countdown expires.
   - If canceled after cooling-off, the money is added to the "Saved via Mindful Waiting" statistics.

4. Predictive AI Insights & Cash-Flow Risk Alert:
   - Backend algorithms analyze current spending velocity and project trends to the end of the month.
   - Alerts if fixed payments (e.g., rent on the 25th) are endangered by early-month overspending.

---

## 🖥️ Screen Architecture & Wireframe Alignment

### 1. Login / Registration Screen
- Standard secure authentication forms (Email, Password, Sign Up / Sign In).
- Route guard logic: New users must be redirected to the Onboarding Stepper; existing users go straight to the Dashboard.

### 2. Onboarding Stepper (Wizard)
Multi-step form component to capture algorithmic variables before accessing the app:
- Step 1 (Income): Net monthly income input.
- Step 2 (Fixed Expenses): Dynamic list builder for mandatory monthly costs (Rent, Utilities, Insurance, Subscriptions).
- Step 3 (Savings Goal): Dedicated target amount or % of income to lock into savings.
- Step 4 (Time Value): Hourly rate configuration. Option A: Direct input. Option B: Calculator (Income / Work days * hours per day).

### 3. Dashboard Screen (Focus on TODAY)
*As per layout wireframe:*
- Header Navbar: App logo ("FinMind"), Tabs Navigation [Dashboard, Analytics, Wishlist], and User Profile Avatar with dropdown (My Profile, Logout).
- Main Widget Box: Displays the current big "Safe-to-Spend" number, a dynamic progress bar showing today's limit utilization, and the hourly cost equivalence text ("hours").
- Notification Banner Area: Triggers AI/Predictive alerts if cashflow risks are detected (e.g., "Warning: Rent payment is at risk!").
- Action Buttons / Form Layout: Quick view of the last 3-5 daily transactions.
- Add Button: Floating or primary action element (`[Add]` button) that triggers the Transaction Modal.

### 4. Add Expense Modal View
*As per layout wireframe:*
- Overlay modal centered on screen with blur backdrop (`backdrop-blur-sm`).
- Input Fields: 
  - `name`: string (Merchant/Item description).
  - `category`: select dropdown (Food, Transport, Rent, Entertainment, etc.).
  - `amount`: number. Includes a real-time reactive UI hook: as the user types the number, it visually renders the dynamic conversion ("This costs X hours of your work") *before* saving.
  - `data`: date picker (defaults to today's date).
- Validation: Disabled submit button if amount <= 0 or fields are empty.

### 5. Analytics Screen (Retrospective Analysis)
*As per layout wireframe:*
- Header Navbar remains sticky.
- Left Section: Interactive Pie/Donut Chart displaying current category distribution.
- Right Section (Filter Container):
  - Switch Component: Toggle views between `[Expenses/Outcomes]` and `[Incomes]`.
  - Date Picker: Calendar range selector (this month, last month, custom range).
  - Category Multi-select dropdown.
- Bottom Feed: Complete scrollable list of filtered transactions grouped by day. Each row features context actions for Edit and Delete (recalculating the budget scope upon trigger). Has an `[Add]` action alternative.

### 6. Wishlist Screen (The Buffer Zone)
*As per layout wireframe:*
- Sticky Navbar.
- Top Control Bar: Dynamic input fields `[amount]` and custom cooling-off duration selection in hours `[hour]` with an `[Add]` button to push items into the queue.
- Tab Switcher: `[Active]` (items currently cooling off or waiting for a decision) and `[Archived]` (purchased or dismissed items).
- Item List View: Row items displaying countdown timer and time-value conversion badge.
- Context Menu (Three dots `...` dropdown per item):
  - Mark as complete (Only enabled when timer = 0)
  - Edit
  - Archive
  - Cancel
  - Delete

### 7. My Profile Screen
- User management area.
- Displays settings and editable fields matching the Onboarding Stepper (Income, Fixed Expenses list, Savings Goals, and Hourly Rate calculator).
- Updating data here automatically triggers a safe recalculation of the user's ongoing financial model for the remaining days of the current billing cycle.

---

## 💻 Tech Stack Directions
- Frontend: Single Page Application utilizing component state architecture (e.g., React with TailwindCSS).
- State Management: Global context providers to ensure that adding an expense via the modal instantly updates the Dashboard's Safe-to-Spend numbers without refreshing.