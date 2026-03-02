import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useSaveCallerUserProfile } from '../hooks/useQueries';
import { Leaf } from 'lucide-react';
import { toast } from 'sonner';

export default function ProfileSetupModal() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const { mutate: saveProfile, isPending } = useSaveCallerUserProfile();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Please enter your name');
      return;
    }
    saveProfile(
      { name: name.trim(), email: email.trim() },
      {
        onSuccess: () => toast.success('Welcome to Smart Food Waste Prevention Assistant!'),
        onError: () => toast.error('Failed to save profile. Please try again.'),
      }
    );
  };

  return (
    <Dialog open={true}>
      <DialogContent className="mx-4 rounded-3xl border-border/50 shadow-card-hover max-w-sm">
        <DialogHeader className="text-center items-center">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-2">
            <Leaf className="w-7 h-7 text-primary" />
          </div>
          <DialogTitle className="text-xl font-display font-bold">Welcome!</DialogTitle>
          <DialogDescription className="text-sm font-body text-muted-foreground">
            Let's set up your profile to get started with reducing food waste.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="name" className="text-sm font-medium">Your Name</Label>
            <Input
              id="name"
              placeholder="e.g. Priya Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-11 rounded-xl border-border/60"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-sm font-medium">Email (optional)</Label>
            <Input
              id="email"
              type="email"
              placeholder="e.g. priya@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 rounded-xl border-border/60"
            />
          </div>
          <Button
            type="submit"
            disabled={isPending || !name.trim()}
            className="w-full h-12 rounded-xl font-semibold bg-primary text-primary-foreground"
          >
            {isPending ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Saving...
              </span>
            ) : (
              'Start Reducing Waste 🌱'
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
