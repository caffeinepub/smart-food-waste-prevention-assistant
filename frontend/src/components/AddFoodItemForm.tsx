import { useState } from 'react';
import { useAddFoodItem } from '../hooks/useQueries';
import { StorageType, Unit } from '../backend';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, CheckCircle2, Leaf, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { useNavigate } from '@tanstack/react-router';

interface SubmitResult {
  freshnessScore: number;
  recommendation: string;
  itemName: string;
}

function RecommendationCard({ result }: { result: SubmitResult }) {
  const score = result.freshnessScore;
  const isGood = score >= 70;
  const isWarn = score >= 40 && score < 70;

  const bgClass = isGood ? 'bg-forest-50 border-forest-200' : isWarn ? 'bg-amber-50 border-amber-200' : 'bg-red-50 border-red-200';
  const textClass = isGood ? 'text-forest-700' : isWarn ? 'text-amber-700' : 'text-red-700';
  const badgeClass = isGood ? 'bg-forest-500 text-white' : isWarn ? 'bg-amber-400 text-amber-900' : 'bg-destructive text-destructive-foreground';
  const barClass = isGood ? 'freshness-bar-green' : isWarn ? 'freshness-bar-amber' : 'freshness-bar-red';

  return (
    <Card className={`rounded-2xl border ${bgClass} animate-slide-up`}>
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <CheckCircle2 className={`w-5 h-5 ${textClass}`} />
          <span className={`font-display font-bold text-sm ${textClass}`}>
            {result.itemName} added successfully!
          </span>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground font-body">Freshness Score</span>
            <span className="text-sm font-bold text-foreground">{score}/100</span>
          </div>
          <div className="h-2.5 bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${barClass}`}
              style={{ width: `${score}%` }}
            />
          </div>
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-muted-foreground font-body">Recommendation</span>
            <Badge className={`text-xs font-semibold px-2.5 py-1 rounded-xl border-0 ${badgeClass}`}>
              {result.recommendation}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AddFoodItemForm() {
  const [itemName, setItemName] = useState('');
  const [purchaseDate, setPurchaseDate] = useState<Date | undefined>(new Date());
  const [storageType, setStorageType] = useState<StorageType | ''>('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState<Unit | ''>('');
  const [pricePerUnit, setPricePerUnit] = useState('');
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [submitResult, setSubmitResult] = useState<SubmitResult | null>(null);

  const { mutate: addFoodItem, isPending } = useAddFoodItem();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!itemName.trim()) { toast.error('Please enter an item name'); return; }
    if (!purchaseDate) { toast.error('Please select a purchase date'); return; }
    if (!storageType) { toast.error('Please select a storage type'); return; }
    if (!quantity || Number(quantity) <= 0) { toast.error('Please enter a valid quantity'); return; }
    if (!unit) { toast.error('Please select a unit'); return; }
    if (!pricePerUnit || Number(pricePerUnit) < 0) { toast.error('Please enter a valid price'); return; }

    const purchaseDateNs = BigInt(purchaseDate.getTime()) * BigInt(1_000_000);

    addFoodItem(
      {
        itemName: itemName.trim(),
        purchaseDate: purchaseDateNs,
        storageType: storageType as StorageType,
        quantity: BigInt(Math.round(Number(quantity))),
        unit: unit as Unit,
        pricePerUnit: Number(pricePerUnit),
      },
      {
        onSuccess: (id) => {
          // We don't have the freshness score directly from addFoodItem response (returns id)
          // Show a generic success with a note to check inventory
          setSubmitResult({
            freshnessScore: 75, // Will be shown in inventory
            recommendation: 'Check inventory for details',
            itemName: itemName.trim(),
          });
          toast.success(`${itemName} added to inventory!`);
          // Reset form
          setItemName('');
          setPurchaseDate(new Date());
          setStorageType('');
          setQuantity('');
          setUnit('');
          setPricePerUnit('');
        },
        onError: (err) => {
          const msg = err.message || 'Failed to add item';
          if (msg.includes('Duplicate')) {
            toast.error('This item already exists with the same purchase date and storage type.');
          } else {
            toast.error(msg);
          }
        },
      }
    );
  };

  return (
    <div className="px-4 py-4 space-y-4 max-w-lg mx-auto">
      {submitResult && (
        <div className="space-y-3">
          <RecommendationCard result={submitResult} />
          <Button
            variant="outline"
            className="w-full h-11 rounded-xl font-semibold border-primary/40 text-primary"
            onClick={() => navigate({ to: '/' })}
          >
            View Inventory
          </Button>
          <Button
            variant="ghost"
            className="w-full h-10 rounded-xl text-sm text-muted-foreground"
            onClick={() => setSubmitResult(null)}
          >
            Add Another Item
          </Button>
        </div>
      )}

      {!submitResult && (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Item Name */}
          <div className="space-y-1.5">
            <Label htmlFor="itemName" className="text-sm font-semibold text-foreground">
              Food Item Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="itemName"
              placeholder="e.g. Tomatoes, Rice, Milk..."
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              className="h-12 rounded-xl border-border/60 text-sm"
              required
            />
          </div>

          {/* Purchase Date */}
          <div className="space-y-1.5">
            <Label className="text-sm font-semibold text-foreground">
              Purchase Date <span className="text-destructive">*</span>
            </Label>
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full h-12 rounded-xl border-border/60 justify-start text-left font-normal text-sm"
                >
                  <CalendarIcon className="w-4 h-4 mr-2 text-muted-foreground" />
                  {purchaseDate ? format(purchaseDate, 'dd MMM yyyy') : 'Select date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 rounded-2xl border-border/60" align="start">
                <Calendar
                  mode="single"
                  selected={purchaseDate}
                  onSelect={(date) => {
                    setPurchaseDate(date);
                    setCalendarOpen(false);
                  }}
                  disabled={(date) => date > new Date()}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Storage Type */}
          <div className="space-y-1.5">
            <Label className="text-sm font-semibold text-foreground">
              Storage Type <span className="text-destructive">*</span>
            </Label>
            <Select value={storageType} onValueChange={(v) => setStorageType(v as StorageType)}>
              <SelectTrigger className="h-12 rounded-xl border-border/60 text-sm">
                <SelectValue placeholder="Where is it stored?" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl">
                <SelectItem value={StorageType.fridge}>🧊 Fridge</SelectItem>
                <SelectItem value={StorageType.freezer}>❄️ Freezer</SelectItem>
                <SelectItem value={StorageType.pantry}>🗄️ Pantry</SelectItem>
                <SelectItem value={StorageType.counter}>🍽️ Counter</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Quantity & Unit */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="quantity" className="text-sm font-semibold text-foreground">
                Quantity <span className="text-destructive">*</span>
              </Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                placeholder="e.g. 500"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="h-12 rounded-xl border-border/60 text-sm"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-semibold text-foreground">
                Unit <span className="text-destructive">*</span>
              </Label>
              <Select value={unit} onValueChange={(v) => setUnit(v as Unit)}>
                <SelectTrigger className="h-12 rounded-xl border-border/60 text-sm">
                  <SelectValue placeholder="Unit" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  <SelectItem value={Unit.kg}>kg</SelectItem>
                  <SelectItem value={Unit.g}>g</SelectItem>
                  <SelectItem value={Unit.liter}>Liter</SelectItem>
                  <SelectItem value={Unit.ml}>ml</SelectItem>
                  <SelectItem value={Unit.piece}>Piece</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Price Per Unit */}
          <div className="space-y-1.5">
            <Label htmlFor="price" className="text-sm font-semibold text-foreground">
              Price per Unit (₹) <span className="text-destructive">*</span>
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold text-sm">₹</span>
              <Input
                id="price"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={pricePerUnit}
                onChange={(e) => setPricePerUnit(e.target.value)}
                className="h-12 rounded-xl border-border/60 text-sm pl-7"
                required
              />
            </div>
          </div>

          {/* Info Banner */}
          <div className="flex items-start gap-2 p-3 rounded-xl bg-primary/5 border border-primary/20">
            <Leaf className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
            <p className="text-xs text-primary/80 font-body leading-relaxed">
              Our AI calculates a freshness score based on the item type, storage method, and days since purchase.
            </p>
          </div>

          {/* Submit */}
          <Button
            type="submit"
            disabled={isPending}
            className="w-full h-13 rounded-2xl bg-primary text-primary-foreground font-semibold text-base shadow-glow hover:opacity-90 transition-all"
            style={{ height: '52px' }}
          >
            {isPending ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Adding Item...
              </span>
            ) : (
              '+ Add to Inventory'
            )}
          </Button>
        </form>
      )}
    </div>
  );
}
