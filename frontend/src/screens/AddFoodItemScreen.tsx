import AddFoodItemForm from '../components/AddFoodItemForm';
import { ArrowLeft } from 'lucide-react';
import { Link } from '@tanstack/react-router';

export default function AddFoodItemScreen() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-card/95 backdrop-blur-md border-b border-border/50 px-4 py-3 flex items-center gap-3">
        <Link to="/">
          <button className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors">
            <ArrowLeft className="w-4 h-4 text-foreground" />
          </button>
        </Link>
        <div>
          <h1 className="font-display font-bold text-foreground text-base">Add Food Item</h1>
          <p className="text-xs text-muted-foreground font-body">Track a new item in your inventory</p>
        </div>
      </div>
      <AddFoodItemForm />
    </div>
  );
}
