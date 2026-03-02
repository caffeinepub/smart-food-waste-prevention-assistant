import { useState } from 'react';
import { useFoodItems, useMarkAsDonatedOrCooked, useDeleteFoodItem } from '../hooks/useQueries';
import { useGetCallerUserProfile } from '../hooks/useQueries';
import HeroBanner from './HeroBanner';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { ChefHat, Heart, Trash2, Package, Calendar, Thermometer, Leaf } from 'lucide-react';
import { toast } from 'sonner';
import type { FoodItemResponse } from '../backend';
import { Link } from '@tanstack/react-router';

function getFreshnessColor(score: number): string {
  if (score >= 70) return 'freshness-bar-green';
  if (score >= 40) return 'freshness-bar-amber';
  return 'freshness-bar-red';
}

function getFreshnessLabel(score: number): { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline'; className: string } {
  if (score >= 70) return { label: 'Store Safely', variant: 'default', className: 'bg-forest-500 text-white border-0' };
  if (score >= 40) return { label: 'Cook Now', variant: 'secondary', className: 'bg-amber-400 text-amber-900 border-0' };
  return { label: 'Donate/Discard', variant: 'destructive', className: 'bg-destructive text-destructive-foreground border-0' };
}

function formatDate(timestamp: bigint): string {
  const ms = Number(timestamp) / 1_000_000;
  return new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function storageTypeLabel(type: string): string {
  const map: Record<string, string> = {
    fridge: '🧊 Fridge',
    freezer: '❄️ Freezer',
    pantry: '🗄️ Pantry',
    counter: '🍽️ Counter',
  };
  return map[type] || type;
}

interface FoodItemCardProps {
  response: FoodItemResponse;
}

function FoodItemCard({ response }: FoodItemCardProps) {
  const { item, freshnessScore } = response;
  const score = Number(freshnessScore);
  const { label, className } = getFreshnessLabel(score);
  const barClass = getFreshnessColor(score);

  const markMutation = useMarkAsDonatedOrCooked();
  const deleteMutation = useDeleteFoodItem();

  const handleMark = (isDonated: boolean) => {
    markMutation.mutate(
      { itemId: item.id, isDonated },
      {
        onSuccess: () => toast.success(isDonated ? '🤝 Marked as donated!' : '🍳 Marked as cooked!'),
        onError: (err) => toast.error(`Failed: ${err.message}`),
      }
    );
  };

  const handleDelete = () => {
    deleteMutation.mutate(item.id, {
      onSuccess: () => toast.success('Item removed from inventory'),
      onError: (err) => toast.error(`Failed: ${err.message}`),
    });
  };

  const isActing = markMutation.isPending || deleteMutation.isPending;

  return (
    <Card className="shadow-card border-border/50 rounded-2xl overflow-hidden animate-fade-in">
      <CardContent className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-display font-bold text-foreground text-base truncate">{item.itemName}</h3>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className="text-xs text-muted-foreground font-body flex items-center gap-1">
                <Package className="w-3 h-3" />
                {Number(item.quantity)} {item.unit}
              </span>
              <span className="text-xs text-muted-foreground font-body flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {formatDate(item.purchaseDate)}
              </span>
              <span className="text-xs text-muted-foreground font-body flex items-center gap-1">
                <Thermometer className="w-3 h-3" />
                {storageTypeLabel(item.storageType as string)}
              </span>
            </div>
          </div>
          <Badge className={`ml-2 text-xs font-semibold px-2.5 py-1 rounded-xl flex-shrink-0 ${className}`}>
            {label}
          </Badge>
        </div>

        {/* Freshness Bar */}
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium text-muted-foreground">Freshness Score</span>
            <span className="text-xs font-bold text-foreground">{score}/100</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${barClass}`}
              style={{ width: `${score}%` }}
            />
          </div>
        </div>

        {/* Price */}
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-muted-foreground font-body">Price per unit</span>
          <span className="text-xs font-semibold text-foreground">₹{item.pricePerUnit.toFixed(2)}</span>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            className="flex-1 h-9 rounded-xl text-xs font-semibold border-forest-300 text-forest-600 hover:bg-forest-50"
            onClick={() => handleMark(false)}
            disabled={isActing}
          >
            {markMutation.isPending && !markMutation.variables?.isDonated ? (
              <span className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin mr-1" />
            ) : (
              <ChefHat className="w-3.5 h-3.5 mr-1" />
            )}
            Cooked
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="flex-1 h-9 rounded-xl text-xs font-semibold border-amber-300 text-amber-700 hover:bg-amber-50"
            onClick={() => handleMark(true)}
            disabled={isActing}
          >
            {markMutation.isPending && markMutation.variables?.isDonated ? (
              <span className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin mr-1" />
            ) : (
              <Heart className="w-3.5 h-3.5 mr-1" />
            )}
            Donate
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                size="sm"
                variant="outline"
                className="h-9 w-9 rounded-xl border-destructive/30 text-destructive hover:bg-destructive/10 p-0"
                disabled={isActing}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="mx-4 rounded-3xl max-w-sm">
              <AlertDialogHeader>
                <AlertDialogTitle>Remove Item?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently remove <strong>{item.itemName}</strong> from your inventory.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  className="rounded-xl bg-destructive text-destructive-foreground"
                >
                  Remove
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardContent>
    </Card>
  );
}

export default function FoodInventoryDashboard() {
  const { data: foodItems, isLoading, error } = useFoodItems();
  const { data: userProfile } = useGetCallerUserProfile();
  const [filter, setFilter] = useState<'all' | 'fresh' | 'warn' | 'critical'>('all');

  const filtered = (foodItems ?? []).filter((r) => {
    const score = Number(r.freshnessScore);
    if (filter === 'fresh') return score >= 70;
    if (filter === 'warn') return score >= 40 && score < 70;
    if (filter === 'critical') return score < 40;
    return true;
  });

  return (
    <div className="min-h-screen">
      <HeroBanner userName={userProfile?.name} />

      {/* Filter Tabs */}
      <div className="px-4 pt-4 pb-2">
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {[
            { key: 'all', label: 'All Items' },
            { key: 'fresh', label: '🟢 Fresh' },
            { key: 'warn', label: '🟡 Use Soon' },
            { key: 'critical', label: '🔴 Critical' },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key as typeof filter)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                filter === key
                  ? 'bg-primary text-primary-foreground shadow-card'
                  : 'bg-card text-muted-foreground border border-border/60 hover:border-primary/40'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="px-4 pb-4 space-y-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="rounded-2xl border-border/50">
              <CardContent className="p-4 space-y-3">
                <Skeleton className="h-5 w-2/3 rounded-lg" />
                <Skeleton className="h-3 w-full rounded-lg" />
                <Skeleton className="h-2 w-full rounded-full" />
                <div className="flex gap-2">
                  <Skeleton className="h-9 flex-1 rounded-xl" />
                  <Skeleton className="h-9 flex-1 rounded-xl" />
                  <Skeleton className="h-9 w-9 rounded-xl" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-destructive text-sm font-body">Failed to load food items. Please try again.</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 animate-fade-in">
            <div className="w-16 h-16 rounded-3xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Leaf className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-display font-bold text-foreground text-lg mb-2">
              {filter === 'all' ? 'No food items yet' : 'No items in this category'}
            </h3>
            <p className="text-muted-foreground text-sm font-body mb-6 max-w-xs mx-auto">
              {filter === 'all'
                ? 'Start tracking your food to reduce waste and save money!'
                : 'Try a different filter to see your items.'}
            </p>
            {filter === 'all' && (
              <Link to="/add">
                <Button className="rounded-2xl bg-primary text-primary-foreground px-6 h-11 font-semibold">
                  Add Your First Item
                </Button>
              </Link>
            )}
          </div>
        ) : (
          filtered.map((response) => (
            <FoodItemCard key={String(response.item.id)} response={response} />
          ))
        )}
      </div>

      {/* Summary bar */}
      {!isLoading && (foodItems ?? []).length > 0 && (
        <div className="mx-4 mb-4 p-3 rounded-2xl bg-card border border-border/50 shadow-card">
          <div className="flex items-center justify-around text-center">
            <div>
              <p className="text-lg font-display font-bold text-foreground">{(foodItems ?? []).length}</p>
              <p className="text-xs text-muted-foreground font-body">Total Items</p>
            </div>
            <div className="w-px h-8 bg-border" />
            <div>
              <p className="text-lg font-display font-bold text-forest-500">
                {(foodItems ?? []).filter((r) => Number(r.freshnessScore) >= 70).length}
              </p>
              <p className="text-xs text-muted-foreground font-body">Fresh</p>
            </div>
            <div className="w-px h-8 bg-border" />
            <div>
              <p className="text-lg font-display font-bold text-destructive">
                {(foodItems ?? []).filter((r) => Number(r.freshnessScore) < 40).length}
              </p>
              <p className="text-xs text-muted-foreground font-body">Critical</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
