import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import type { StorageType, Unit, FoodItemResponse, NGO, WasteReductionStats, UserProfile } from '../backend';

// ─── User Profile ────────────────────────────────────────────────────────────

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching && !!identity,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// ─── Food Items ───────────────────────────────────────────────────────────────

export function useFoodItems() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<FoodItemResponse[]>({
    queryKey: ['foodItems', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getFoodItems();
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useAddFoodItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      itemName: string;
      purchaseDate: bigint;
      storageType: StorageType;
      quantity: bigint;
      unit: Unit;
      pricePerUnit: number;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addFoodItem(
        params.itemName,
        params.purchaseDate,
        params.storageType,
        params.quantity,
        params.unit,
        params.pricePerUnit
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['foodItems'] });
    },
  });
}

export function useMarkAsDonatedOrCooked() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { itemId: bigint; isDonated: boolean }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.markAsDonatedOrCooked(params.itemId, params.isDonated);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['foodItems'] });
      queryClient.invalidateQueries({ queryKey: ['wasteReductionStats'] });
    },
  });
}

export function useDeleteFoodItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteFoodItem(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['foodItems'] });
    },
  });
}

// ─── NGOs ─────────────────────────────────────────────────────────────────────

export function useNGOs() {
  const { actor, isFetching } = useActor();

  return useQuery<NGO[]>({
    queryKey: ['ngos'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getNGOs();
    },
    enabled: !!actor && !isFetching,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// ─── Waste Reduction Stats ────────────────────────────────────────────────────

export function useWasteReductionStats() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<WasteReductionStats>({
    queryKey: ['wasteReductionStats', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) return { totalFoodItemsSaved: BigInt(0), totalMoneySavedINR: 0 };
      return actor.getWasteReductionStats();
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}
