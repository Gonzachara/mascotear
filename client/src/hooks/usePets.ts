import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Pet, AdoptionPet } from "@/types";

export function usePets() {
  // Fetch pets for match to play
  const { data: pets = [], isLoading: isLoadingPets } = useQuery({
    queryKey: ['/api/pets'],
    retry: false,
  });

  // Fetch pets for adoption
  const { data: petsForAdoption = [], isLoading: isLoadingAdoptionPets } = useQuery({
    queryKey: ['/api/pets/adoption'],
    retry: false,
  });
  
  // Like a pet (match feature)
  const likePetMutation = useMutation({
    mutationFn: async (petId: number) => {
      await apiRequest('POST', `/api/pets/${petId}/like`, {});
      return petId;
    },
    onSuccess: () => {
      // Invalidate queries that might be affected
      queryClient.invalidateQueries({ queryKey: ['/api/pets'] });
    },
  });

  // Pass on a pet
  const passPetMutation = useMutation({
    mutationFn: async (petId: number) => {
      await apiRequest('POST', `/api/pets/${petId}/pass`, {});
      return petId;
    },
  });
  
  // Like a pet for adoption
  const likeAdoptionPetMutation = useMutation({
    mutationFn: async (petId: number) => {
      await apiRequest('POST', `/api/pets/adoption/${petId}/like`, {});
      return petId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/pets/adoption'] });
    },
  });
  
  // Report a lost pet
  const reportLostPetMutation = useMutation({
    mutationFn: async (lostPetData: any) => {
      return await apiRequest('POST', '/api/pets/lost', lostPetData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/alerts'] });
    },
  });

  // Contact a pet owner for adoption
  const contactOwnerMutation = useMutation({
    mutationFn: async (petId: number) => {
      return await apiRequest('POST', `/api/pets/adoption/${petId}/contact`, {});
    },
  });

  return {
    pets,
    petsForAdoption,
    isLoadingPets,
    isLoadingAdoptionPets,
    likePet: (petId: number) => likePetMutation.mutate(petId),
    passPet: (petId: number) => passPetMutation.mutate(petId),
    likeAdoptionPet: (petId: number) => likeAdoptionPetMutation.mutate(petId),
    reportLostPet: (data: any) => reportLostPetMutation.mutate(data),
    contactOwner: (petId: number) => contactOwnerMutation.mutate(petId),
    isLikePetLoading: likePetMutation.isPending,
  };
}
