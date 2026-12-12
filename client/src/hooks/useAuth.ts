import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { User, Pet } from "@/types";
import { auth, googleProvider } from "@/lib/firebase";
import { signInWithPopup, UserCredential, GoogleAuthProvider } from "firebase/auth";

export function useAuth() {
  // Get user session
  const { data: currentUser, isLoading: isLoadingUser } = useQuery({
    queryKey: ['/api/user'],
    retry: false,
  });

  // Get user's pets
  const { data: userPets = [], isLoading: isLoadingPets } = useQuery({
    queryKey: ['/api/user/pets'],
    retry: false,
    enabled: !!currentUser,
  });

  // Login
  const loginMutation = useMutation({
    mutationFn: async (credentials: { username: string; password: string }) => {
      return await apiRequest('POST', '/api/auth/login', credentials);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/user'] });
    },
  });

  // Logout
  const logoutMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('POST', '/api/auth/logout', {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/user'] });
    },
  });

  // Register
  const registerMutation = useMutation({
    mutationFn: async (userData: { username: string; password: string; email: string }) => {
      return await apiRequest('POST', '/api/auth/register', userData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/user'] });
    },
  });

  // Create a pet profile
  const createPetMutation = useMutation({
    mutationFn: async (petData: Omit<Pet, "id">) => {
      return await apiRequest('POST', '/api/pets', petData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/user/pets'] });
    },
  });

  // Login with Google
  const googleLoginMutation = useMutation({
    mutationFn: async () => {
      try {
        const result = await signInWithPopup(auth, googleProvider);
        const credential = GoogleAuthProvider.credentialFromResult(result);
        const token = credential?.accessToken;
        const user = result.user;
        
        // Send the Firebase user information to our backend to create/login the user
        return await apiRequest('POST', '/api/auth/google-login', {
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
          uid: user.uid
        });
      } catch (error: any) {
        const errorCode = error.code;
        const errorMessage = error.message;
        throw new Error(errorMessage || "Error al iniciar sesión con Google");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/user'] });
    },
  });
  
  return {
    currentUser,
    userPets,
    isLoadingUser,
    isLoadingPets,
    login: (credentials: { username: string; password: string }) => loginMutation.mutate(credentials),
    loginWithGoogle: () => googleLoginMutation.mutate(),
    logout: () => logoutMutation.mutate(),
    register: (userData: { username: string; password: string; email: string }) => registerMutation.mutate(userData),
    createPet: (petData: Omit<Pet, "id">) => createPetMutation.mutate(petData),
    isLoginLoading: loginMutation.isPending,
    isGoogleLoginLoading: googleLoginMutation.isPending,
    isRegisterLoading: registerMutation.isPending,
    isLogoutLoading: logoutMutation.isPending,
  };
}
