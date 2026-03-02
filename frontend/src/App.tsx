import { RouterProvider, createRouter, createRoute, createRootRoute, Outlet } from '@tanstack/react-router';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile, useSaveCallerUserProfile } from './hooks/useQueries';
import { useQueryClient } from '@tanstack/react-query';
import BottomNavigation from './components/BottomNavigation';
import FoodInventoryDashboard from './components/FoodInventoryDashboard';
import AddFoodItemScreen from './screens/AddFoodItemScreen';
import NGOConnectScreen from './components/NGOConnectScreen';
import WasteReductionImpactScreen from './components/WasteReductionImpactScreen';
import LoginScreen from './components/LoginScreen';
import ProfileSetupModal from './components/ProfileSetupModal';
import { Toaster } from '@/components/ui/sonner';
import { Leaf } from 'lucide-react';

// ─── Layout ───────────────────────────────────────────────────────────────────

function AppLayout() {
  const { identity, isInitializing } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();

  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  if (isInitializing) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center animate-pulse">
            <Leaf className="w-6 h-6 text-primary" />
          </div>
          <p className="text-muted-foreground text-sm font-body">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  return (
    <div className="flex flex-col min-h-screen bg-background leaf-pattern">
      {showProfileSetup && <ProfileSetupModal />}
      <main className="flex-1 pb-20 overflow-y-auto">
        <Outlet />
      </main>
      <BottomNavigation />
    </div>
  );
}

// ─── Routes ───────────────────────────────────────────────────────────────────

const rootRoute = createRootRoute({
  component: AppLayout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: FoodInventoryDashboard,
});

const addRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/add',
  component: AddFoodItemScreen,
});

const ngoRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/ngo-connect',
  component: NGOConnectScreen,
});

const impactRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/impact',
  component: WasteReductionImpactScreen,
});

const routeTree = rootRoute.addChildren([indexRoute, addRoute, ngoRoute, impactRoute]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <Toaster richColors position="top-center" />
    </>
  );
}
