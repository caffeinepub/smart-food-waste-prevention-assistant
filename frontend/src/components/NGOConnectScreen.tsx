import { useNGOs } from '../hooks/useQueries';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Phone, MapPin, Heart, Users } from 'lucide-react';

function NGOCard({ ngo }: { ngo: { name: string; area: string; contactInfo: string; acceptedFoodTypes: string[] } }) {
  const isEmail = ngo.contactInfo.includes('@');
  const contactHref = isEmail ? `mailto:${ngo.contactInfo}` : `tel:${ngo.contactInfo}`;

  return (
    <Card className="rounded-2xl border-border/50 shadow-card overflow-hidden animate-fade-in">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-display font-bold text-foreground text-base leading-tight">{ngo.name}</h3>
            <div className="flex items-center gap-1 mt-1">
              <MapPin className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
              <span className="text-xs text-muted-foreground font-body">{ngo.area}, Chennai</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-amber-100 flex items-center justify-center flex-shrink-0 ml-2">
            <Heart className="w-5 h-5 text-amber-600" />
          </div>
        </div>

        {/* Accepted Food Types */}
        <div className="mb-3">
          <p className="text-xs font-semibold text-muted-foreground mb-1.5">Accepts:</p>
          <div className="flex flex-wrap gap-1.5">
            {ngo.acceptedFoodTypes.map((type) => (
              <Badge
                key={type}
                variant="secondary"
                className="text-xs px-2 py-0.5 rounded-lg bg-forest-100 text-forest-700 border-0 font-medium"
              >
                {type}
              </Badge>
            ))}
          </div>
        </div>

        {/* Contact */}
        <a href={contactHref} className="block">
          <Button
            className="w-full h-10 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-all"
          >
            {isEmail ? (
              <>
                <span className="mr-1.5">✉️</span>
                Contact via Email
              </>
            ) : (
              <>
                <Phone className="w-3.5 h-3.5 mr-1.5" />
                Call Now
              </>
            )}
          </Button>
        </a>
      </CardContent>
    </Card>
  );
}

export default function NGOConnectScreen() {
  const { data: ngos, isLoading, error } = useNGOs();

  return (
    <div className="min-h-screen bg-background">
      {/* Banner */}
      <div className="relative overflow-hidden">
        <div className="relative h-40 overflow-hidden">
          <img
            src="/assets/generated/ngo-banner.dim_800x200.png"
            alt="Community food sharing"
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-amber-700/80 to-forest-700/70" />
          <div className="absolute inset-0 flex flex-col justify-end px-5 pb-5">
            <div className="flex items-center gap-2 mb-1">
              <Users className="w-4 h-4 text-white/80" />
              <span className="text-white/80 text-xs font-body font-medium uppercase tracking-wider">
                Community Connect
              </span>
            </div>
            <h1 className="text-white text-xl font-display font-bold">NGO Food Connect</h1>
            <p className="text-white/75 text-xs font-body mt-0.5">
              Share surplus food with those who need it most
            </p>
          </div>
        </div>
      </div>

      {/* Encouragement Banner */}
      <div className="mx-4 mt-4 p-4 rounded-2xl bg-amber-50 border border-amber-200">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
            <Heart className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <p className="font-display font-bold text-amber-800 text-sm">Every meal counts!</p>
            <p className="text-amber-700 text-xs font-body mt-0.5 leading-relaxed">
              Instead of discarding food, donate it to nearby NGOs in Chennai. Your surplus can feed a family today.
            </p>
          </div>
        </div>
      </div>

      {/* NGO List */}
      <div className="px-4 py-4 space-y-3">
        <div className="flex items-center justify-between mb-1">
          <h2 className="font-display font-bold text-foreground text-base">
            NGOs in Chennai
          </h2>
          {ngos && (
            <span className="text-xs text-muted-foreground font-body bg-muted px-2 py-1 rounded-full">
              {ngos.length} organizations
            </span>
          )}
        </div>

        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="rounded-2xl border-border/50">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-5 w-3/4 rounded-lg" />
                    <Skeleton className="h-3 w-1/2 rounded-lg" />
                  </div>
                  <Skeleton className="w-10 h-10 rounded-2xl" />
                </div>
                <div className="flex gap-2">
                  <Skeleton className="h-6 w-20 rounded-lg" />
                  <Skeleton className="h-6 w-16 rounded-lg" />
                </div>
                <Skeleton className="h-10 w-full rounded-xl" />
              </CardContent>
            </Card>
          ))
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-destructive text-sm font-body">Failed to load NGOs. Please try again.</p>
          </div>
        ) : (ngos ?? []).length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-sm font-body">No NGOs available at the moment.</p>
          </div>
        ) : (
          (ngos ?? []).map((ngo) => (
            <NGOCard key={ngo.name} ngo={ngo} />
          ))
        )}
      </div>

      {/* Footer */}
      <footer className="px-4 pb-6 pt-2 text-center">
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
