import { Link, useRouterState } from '@tanstack/react-router';
import { Home, Plus, Users, BarChart3 } from 'lucide-react';

const navItems = [
  { path: '/', icon: Home, label: 'Inventory' },
  { path: '/add', icon: Plus, label: 'Add Food' },
  { path: '/ngo-connect', icon: Users, label: 'NGOs' },
  { path: '/impact', icon: BarChart3, label: 'My Impact' },
];

export default function BottomNavigation() {
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-md border-t border-border/60 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
      <div className="flex items-center justify-around px-2 py-2 max-w-lg mx-auto">
        {navItems.map(({ path, icon: Icon, label }) => {
          const isActive = currentPath === path;
          return (
            <Link
              key={path}
              to={path}
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-2xl transition-all duration-200 min-w-[64px] ${
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
            >
              <div className={`relative ${isActive ? 'scale-110' : ''} transition-transform duration-200`}>
                {path === '/add' ? (
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shadow-card transition-all ${
                    isActive ? 'bg-primary text-primary-foreground' : 'bg-primary/80 text-primary-foreground'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                ) : (
                  <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
                )}
              </div>
              <span className={`text-[10px] font-semibold leading-none ${path === '/add' ? 'mt-0.5' : ''}`}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
