import { useWasteReductionStats } from '../hooks/useQueries';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Leaf, IndianRupee, Wind, Utensils, TrendingUp, Award } from 'lucide-react';

function StatCard({
  icon,
  value,
  label,
  sublabel,
  colorClass,
  bgClass,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
  sublabel?: string;
  colorClass: string;
  bgClass: string;
}) {
  return (
    <Card className="rounded-2xl border-border/50 shadow-card overflow-hidden">
      <CardContent className="p-5">
        <div className={`w-12 h-12 rounded-2xl ${bgClass} flex items-center justify-center mb-3`}>
          {icon}
        </div>
        <p className={`text-3xl font-display font-extrabold ${colorClass} leading-none mb-1`}>{value}</p>
        <p className="text-sm font-semibold text-foreground">{label}</p>
        {sublabel && <p className="text-xs text-muted-foreground font-body mt-0.5">{sublabel}</p>}
      </CardContent>
    </Card>
  );
}

function ImpactMetric({
  icon,
  value,
  label,
  description,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
  description: string;
}) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border/50">
      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-1.5">
          <span className="text-lg font-display font-bold text-foreground">{value}</span>
          <span className="text-xs font-semibold text-muted-foreground">{label}</span>
        </div>
        <p className="text-xs text-muted-foreground font-body truncate">{description}</p>
      </div>
    </div>
  );
}

export default function WasteReductionImpactScreen() {
  const { data: stats, isLoading, error } = useWasteReductionStats();

  const itemsSaved = stats ? Number(stats.totalFoodItemsSaved) : 0;
  const moneySaved = stats ? stats.totalMoneySavedINR : 0;
  const co2Avoided = (itemsSaved * 2.5).toFixed(1);
  const mealsEquivalent = itemsSaved;
  const waterSaved = (itemsSaved * 50).toFixed(0);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="gradient-hero px-5 pt-12 pb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-white/5 blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-white/80" />
            <span className="text-white/80 text-xs font-body font-medium uppercase tracking-wider">
              Your Impact
            </span>
          </div>
          <h1 className="text-white text-2xl font-display font-bold leading-tight">
            Waste Reduction<br />Dashboard
          </h1>
          <p className="text-white/70 text-sm font-body mt-1">
            Every action you take makes a difference 🌍
          </p>
        </div>
      </div>

      <div className="px-4 py-5 space-y-5">
        {/* Main Stats */}
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {[1, 2].map((i) => (
              <Card key={i} className="rounded-2xl border-border/50">
                <CardContent className="p-5 space-y-3">
                  <Skeleton className="w-12 h-12 rounded-2xl" />
                  <Skeleton className="h-8 w-16 rounded-lg" />
                  <Skeleton className="h-4 w-24 rounded-lg" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-destructive text-sm font-body">Failed to load stats. Please try again.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              <StatCard
                icon={<Leaf className="w-6 h-6 text-forest-600" />}
                value={itemsSaved.toString()}
                label="Items Saved"
                sublabel="from going to waste"
                colorClass="text-forest-600"
                bgClass="bg-forest-100"
              />
              <StatCard
                icon={<IndianRupee className="w-6 h-6 text-amber-600" />}
                value={`₹${moneySaved.toFixed(0)}`}
                label="Money Saved"
                sublabel="total value preserved"
                colorClass="text-amber-600"
                bgClass="bg-amber-100"
              />
            </div>

            {/* Environmental Impact */}
            <div>
              <h2 className="font-display font-bold text-foreground text-base mb-3 flex items-center gap-2">
                <Award className="w-4 h-4 text-primary" />
                Environmental Impact
              </h2>
              <div className="space-y-2">
                <ImpactMetric
                  icon={<Wind className="w-5 h-5 text-primary" />}
                  value={co2Avoided}
                  label="kg CO₂ avoided"
                  description="Greenhouse gas emissions prevented"
                />
                <ImpactMetric
                  icon={<Utensils className="w-5 h-5 text-primary" />}
                  value={mealsEquivalent.toString()}
                  label="meals equivalent"
                  description="Nutritious meals preserved or donated"
                />
                <ImpactMetric
                  icon={<span className="text-lg">💧</span>}
                  value={waterSaved}
                  label="liters water saved"
                  description="Virtual water footprint reduced"
                />
              </div>
            </div>

            {/* Motivational Message */}
            <Card className="rounded-2xl border-forest-200 bg-forest-50 shadow-card">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="text-2xl">🌱</div>
                  <div>
                    <p className="font-display font-bold text-forest-800 text-sm mb-1">
                      {itemsSaved === 0
                        ? 'Start your journey today!'
                        : itemsSaved < 5
                        ? 'Great start! Keep going!'
                        : itemsSaved < 20
                        ? 'You\'re making a real difference!'
                        : 'You\'re a sustainability champion!'}
                    </p>
                    <p className="text-forest-700 text-xs font-body leading-relaxed">
                      {itemsSaved === 0
                        ? 'Add food items and mark them as cooked or donated to start tracking your positive impact on the environment.'
                        : `You've saved ${itemsSaved} item${itemsSaved !== 1 ? 's' : ''} from going to waste! That's equivalent to avoiding ${co2Avoided} kg of CO₂ emissions — the same as planting ${Math.ceil(itemsSaved * 0.1)} trees.`}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Chennai Context */}
            <Card className="rounded-2xl border-amber-200 bg-amber-50 shadow-card">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="text-2xl">🏙️</div>
                  <div>
                    <p className="font-display font-bold text-amber-800 text-sm mb-1">
                      Chennai's Food Waste Challenge
                    </p>
                    <p className="text-amber-700 text-xs font-body leading-relaxed">
                      Chennai generates over 4,500 tonnes of food waste daily. By tracking and reducing your household waste, you're part of the solution for a more sustainable city.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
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
