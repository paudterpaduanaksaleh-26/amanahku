import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { useChildIdleLogout } from '@/hooks/useChildIdleLogout';
import { usePrayerReminder } from '@/hooks/usePrayerReminder';
import { DataProvider, isParentRole, useAppData } from '@/lib/data/DataContext';
import { LoginPage } from '@/pages/auth/LoginPage';
import { ChildAgreementsPage } from '@/pages/child/ChildAgreementsPage';
import { ChildHistoryPage } from '@/pages/child/ChildHistoryPage';
import { ChildIbadahPage } from '@/pages/child/ChildIbadahPage';
import { ChildPlannerPage } from '@/pages/child/ChildPlannerPage';
import { ChildRewardsPage } from '@/pages/child/ChildRewardsPage';
import { ChildTodayPage } from '@/pages/child/ChildTodayPage';
import { ParentAgreementsPage } from '@/pages/parent/ParentAgreementsPage';
import { ParentDashboard } from '@/pages/parent/ParentDashboard';
import { ParentFamilyPage } from '@/pages/parent/ParentFamilyPage';
import { ParentIbadahPage } from '@/pages/parent/ParentIbadahPage';
import { ParentPlannersPage } from '@/pages/parent/ParentPlannersPage';
import { ParentReportsPage } from '@/pages/parent/ParentReportsPage';
import { ParentRewardsPage } from '@/pages/parent/ParentRewardsPage';
import { ParentTasksPage } from '@/pages/parent/ParentTasksPage';
import { ParentViolationsPage } from '@/pages/parent/ParentViolationsPage';
import { HabitTrainingPage } from '@/pages/shared/HabitTrainingPage';
import { JournalPage } from '@/pages/shared/JournalPage';
import { QuranReaderPage } from '@/pages/shared/QuranReaderPage';

function RequireParent({ children }: { children: ReactNode }) {
  const { currentUser } = useAppData();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (!isParentRole(currentUser.role)) return <Navigate to="/child" replace />;
  return <>{children}</>;
}

function RequireChild({ children }: { children: ReactNode }) {
  const { currentUser } = useAppData();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (isParentRole(currentUser.role)) return <Navigate to="/parent" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  const { currentUser } = useAppData();
  usePrayerReminder();
  useChildIdleLogout();

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      {/* Parent Web Bento Dashboard */}
      <Route path="/parent" element={<RequireParent><ParentDashboard /></RequireParent>} />
      <Route path="/parent/tasks" element={<RequireParent><ParentTasksPage /></RequireParent>} />
      <Route path="/parent/violations" element={<RequireParent><ParentViolationsPage /></RequireParent>} />
      <Route path="/parent/habits" element={<RequireParent><HabitTrainingPage mode="parent" /></RequireParent>} />
      <Route path="/parent/journal" element={<RequireParent><JournalPage mode="parent" /></RequireParent>} />
      <Route path="/parent/rewards" element={<RequireParent><ParentRewardsPage /></RequireParent>} />
      <Route path="/parent/ibadah" element={<RequireParent><ParentIbadahPage /></RequireParent>} />
      <Route path="/parent/quran" element={<RequireParent><QuranReaderPage mode="parent" /></RequireParent>} />
      <Route path="/parent/planners" element={<RequireParent><ParentPlannersPage /></RequireParent>} />
      <Route path="/parent/reports" element={<RequireParent><ParentReportsPage /></RequireParent>} />
      <Route path="/parent/agreements" element={<RequireParent><ParentAgreementsPage /></RequireParent>} />
      <Route path="/parent/family" element={<RequireParent><ParentFamilyPage /></RequireParent>} />

      {/* Child Mobile-First App */}
      <Route path="/child" element={<RequireChild><ChildTodayPage /></RequireChild>} />
      <Route path="/child/habits" element={<RequireChild><HabitTrainingPage mode="child" /></RequireChild>} />
      <Route path="/child/journal" element={<RequireChild><JournalPage mode="child" /></RequireChild>} />
      <Route path="/child/planner" element={<RequireChild><ChildPlannerPage /></RequireChild>} />
      <Route path="/child/ibadah" element={<RequireChild><ChildIbadahPage /></RequireChild>} />
      <Route path="/child/quran" element={<RequireChild><QuranReaderPage mode="child" /></RequireChild>} />
      <Route path="/child/rewards" element={<RequireChild><ChildRewardsPage /></RequireChild>} />
      <Route path="/child/history" element={<RequireChild><ChildHistoryPage /></RequireChild>} />
      <Route path="/child/agreements" element={<RequireChild><ChildAgreementsPage /></RequireChild>} />

      {/* Default entry */}
      <Route
        path="/"
        element={
          <Navigate
            to={!currentUser ? '/login' : isParentRole(currentUser.role) ? '/parent' : '/child'}
            replace
          />
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export function App() {
  return (
    <DataProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster richColors position="top-center" />
      </BrowserRouter>
    </DataProvider>
  );
}

export default App;
