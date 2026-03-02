import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Leaf, ShieldCheck, Users, TrendingUp } from 'lucide-react';

export default function LoginScreen() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Hero Section */}
      <div className="relative overflow-hidden gradient-hero flex-shrink-0">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 left-4 w-32 h-32 rounded-full bg-white/20 blur-2xl" />
          <div className="absolute bottom-4 right-4 w-48 h-48 rounded-full bg-white/10 blur-3xl" />
        </div>
        <div className="relative px-6 pt-16 pb-12 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/20 backdrop-blur-sm mb-4 shadow-glow">
            <img
              src="/assets/generated/smart-food-logo.dim_256x256.png"
              alt="Smart Food Logo"
              className="w-14 h-14 object-contain rounded-2xl"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
                (e.target as HTMLImageElement).parentElement!.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" class="w-10 h-10 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a10 10 0 0 1 10 10c0 5.52-4.48 10-10 10S2 17.52 2 12 6.48 2 12 2z"/><path d="M12 6v6l4 2"/></svg>';
              }}
            />
          </div>
          <h1 className="text-2xl font-display font-bold text-white mb-2 leading-tight">
            Smart Food Waste<br />Prevention Assistant
          </h1>
          <p className="text-white/80 text-sm font-body leading-relaxed max-w-xs mx-auto">
            Helping Chennai households reduce food waste, save money, and support communities.
          </p>
        </div>
      </div>

      {/* Features */}
      <div className="flex-1 px-6 py-8 space-y-4">
        <div className="grid grid-cols-1 gap-3">
          {[
            {
              icon: <Leaf className="w-5 h-5 text-primary" />,
              title: 'Track Freshness',
              desc: 'AI-powered freshness scores for all your food items',
            },
            {
              icon: <Users className="w-5 h-5 text-primary" />,
              title: 'Connect with NGOs',
              desc: 'Donate surplus food to nearby Chennai organizations',
            },
            {
              icon: <TrendingUp className="w-5 h-5 text-primary" />,
              title: 'Measure Your Impact',
              desc: 'Track food saved and money saved over time',
            },
            {
              icon: <ShieldCheck className="w-5 h-5 text-primary" />,
              title: 'Secure & Private',
              desc: 'Your data is stored securely on the Internet Computer',
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="flex items-start gap-3 p-4 rounded-2xl bg-card shadow-card border border-border/50"
            >
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                {feature.icon}
              </div>
              <div>
                <p className="font-semibold text-foreground text-sm">{feature.title}</p>
                <p className="text-muted-foreground text-xs mt-0.5 font-body">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Login Button */}
      <div className="px-6 pb-10 pt-4">
        <Button
          onClick={login}
          disabled={isLoggingIn}
          className="w-full h-14 text-base font-semibold rounded-2xl bg-primary text-primary-foreground shadow-glow hover:opacity-90 transition-all"
        >
          {isLoggingIn ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              Connecting...
            </span>
          ) : (
            'Get Started — Login'
          )}
        </Button>
        <p className="text-center text-xs text-muted-foreground mt-3 font-body">
          Secure login powered by Internet Identity
        </p>
      </div>

      {/* Footer */}
      <footer className="pb-6 text-center">
        <p className="text-xs text-muted-foreground font-body">
          © {new Date().getFullYear()} Smart Food Waste Prevention Assistant.{' '}
          Built with ❤️ using{' '}
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== 'undefined' ? window.location.hostname : 'smart-food-waste')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
