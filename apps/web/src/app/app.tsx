import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/app-shell';
import { AnalyticsPage } from '@/features/analytics/components/analytics-page';
import { SignInPage } from '@/features/auth/components/sign-in-page';
import { SignUpPage } from '@/features/auth/components/sign-up-page';
import { RequireAuth } from '@/features/auth/require-auth';
import { RequireGuest } from '@/features/auth/require-guest';
import { RequireIncompleteOnboarding } from '@/features/auth/require-incomplete-onboarding';
import { RequireOnboarding } from '@/features/auth/require-onboarding';
import { DashboardPage } from '@/features/dashboard/components/dashboard-page';
import { OnboardingPage } from '@/features/onboarding/components/onboarding-page';
import { ProfilePage } from '@/features/profile/components/profile-page';
import { WishlistPage } from '@/features/wishlist/components/wishlist-page';
import { NotificationsPage } from '@/pages/notifications.page';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route element={<RequireGuest />}>
        <Route path="/sign-in" element={<SignInPage />} />
        <Route path="/sign-up" element={<SignUpPage />} />
      </Route>

      <Route element={<RequireAuth />}>
        <Route element={<RequireIncompleteOnboarding />}>
          <Route path="/onboarding" element={<OnboardingPage />} />
        </Route>

        <Route element={<RequireOnboarding />}>
          <Route element={<AppShell />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

