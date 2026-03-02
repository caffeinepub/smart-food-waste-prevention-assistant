import { Leaf } from 'lucide-react';

interface HeroBannerProps {
  userName?: string;
}

export default function HeroBanner({ userName }: HeroBannerProps) {
  return (
    <div className="relative overflow-hidden rounded-b-3xl">
      <div className="relative h-44 overflow-hidden">
        <img
          src="/assets/generated/hero-banner.dim_1200x400.png"
          alt="Fresh vegetables and sustainable kitchen"
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
        <div className="absolute inset-0 gradient-hero opacity-80" />
        <div className="absolute inset-0 flex flex-col justify-end px-5 pb-5">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-7 h-7 rounded-xl bg-white/20 flex items-center justify-center">
              <Leaf className="w-4 h-4 text-white" />
            </div>
            <span className="text-white/80 text-xs font-body font-medium uppercase tracking-wider">
              Smart Food Assistant
            </span>
          </div>
          <h1 className="text-white text-xl font-display font-bold leading-tight">
            {userName ? `Hello, ${userName}! 👋` : 'Your Food Inventory'}
          </h1>
          <p className="text-white/75 text-xs font-body mt-0.5">
            Track freshness, reduce waste, help your community
          </p>
        </div>
      </div>
    </div>
  );
}
