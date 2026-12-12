import { useState, useEffect, useRef } from 'react';
import { useAuth } from './useAuth';

type GeolocationPosition = {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
};

type GeolocationError = {
  code: number;
  message: string;
};

type ArgentinaLocation = {
  latitude: number;
  longitude: number;
  name: string;
  description?: string;
};

export function useGeolocation() {
  const { currentUser } = useAuth();
  const [location, setLocation] = useState<GeolocationPosition | null>(null);
  const [error, setError] = useState<GeolocationError | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [isPermissionGranted, setIsPermissionGranted] = useState<boolean | null>(null);
  const watchIdRef = useRef<number | null>(null);
  
  // Map of key Argentine locations with coordinates
  const argentineLocations = {
    // Major Cities
    buenosAires: { latitude: -34.603722, longitude: -58.381592, name: "Buenos Aires" },
    cordoba: { latitude: -31.420083, longitude: -64.188776, name: "Córdoba" },
    rosario: { latitude: -32.944243, longitude: -60.650539, name: "Rosario" },
    mendoza: { latitude: -32.889458, longitude: -68.845839, name: "Mendoza" },
    salta: { latitude: -24.782127, longitude: -65.423197, name: "Salta" },
    
    // Popular Pet Parks and Areas
    parqueCentenario: { latitude: -34.606349, longitude: -58.432952, name: "Parque Centenario", description: "Parque popular para mascotas en Buenos Aires" },
    bosquePalermo: { latitude: -34.575722, longitude: -58.412133, name: "Bosques de Palermo", description: "Área verde más grande de Buenos Aires" },
    plazaMontenegro: { latitude: -34.595888, longitude: -58.438648, name: "Plaza Montenegro", description: "Plaza con área para perros" },
    parqueRivadavia: { latitude: -34.626431, longitude: -58.438271, name: "Parque Rivadavia", description: "Parque popular en Caballito" },
    
    // Veterinary Hospitals
    hospitalVeterinarioBuenosAires: { latitude: -34.604431, longitude: -58.402359, name: "Hospital Veterinario Buenos Aires", description: "Hospital veterinario 24 horas" },
    clinicaVeterinariaRosario: { latitude: -32.952681, longitude: -60.639484, name: "Clínica Veterinaria Rosario", description: "Clínica de emergencias" },
    
    // Pet-Friendly Beaches
    marDelPlata: { latitude: -38.005477, longitude: -57.542611, name: "Mar del Plata", description: "Playa con zonas pet-friendly" },
    pinamar: { latitude: -37.106617, longitude: -56.849668, name: "Pinamar", description: "Playa exclusiva para mascotas" },
  };

  // Check initial permission status
  useEffect(() => {
    if (!navigator.geolocation) {
      setError({
        code: 0,
        message: "La geolocalización no es soportada por este navegador."
      });
      setIsPermissionGranted(false);
      return;
    }

    navigator.permissions.query({ name: 'geolocation' }).then(result => {
      if (result.state === 'granted') {
        setIsPermissionGranted(true);
      } else if (result.state === 'denied') {
        setIsPermissionGranted(false);
      } else {
        setIsPermissionGranted(null); // prompt
      }
      
      // Listen for changes in permission state
      result.onchange = () => {
        if (result.state === 'granted') {
          setIsPermissionGranted(true);
        } else if (result.state === 'denied') {
          setIsPermissionGranted(false);
          stopTracking();
        }
      };
    });
  }, []);

  // Start geolocation tracking
  const startTracking = () => {
    if (!navigator.geolocation) {
      setError({
        code: 0,
        message: "La geolocalización no es soportada por este navegador."
      });
      return;
    }

    // Get current position first
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp
        });
        setError(null);
        
        // Then start continuous tracking
        const watchId = navigator.geolocation.watchPosition(
          (position) => {
            setLocation({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy,
              timestamp: position.timestamp
            });
            setError(null);
            setIsTracking(true);
            
            // Send location update to server if user is logged in
            if (currentUser) {
              updateUserLocation(position.coords.latitude, position.coords.longitude);
            }
          },
          (error) => {
            setError({
              code: error.code,
              message: getGeolocationErrorMessage(error.code)
            });
            setIsTracking(false);
          },
          { 
            enableHighAccuracy: true, 
            timeout: 15000, 
            maximumAge: 10000 
          }
        );
        
        watchIdRef.current = watchId;
        setIsTracking(true);
      },
      (error) => {
        setError({
          code: error.code,
          message: getGeolocationErrorMessage(error.code)
        });
      },
      { 
        enableHighAccuracy: true, 
        timeout: 15000, 
        maximumAge: 0 
      }
    );
  };

  // Stop geolocation tracking
  const stopTracking = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
      setIsTracking(false);
    }
  };

  // Update user location on server
  const updateUserLocation = async (latitude: number, longitude: number) => {
    try {
      const response = await fetch('/api/user/location', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ latitude, longitude })
      });
      
      if (!response.ok) {
        console.error('Failed to update location on server');
      }
    } catch (error) {
      console.error('Error updating location:', error);
    }
  };

  // Get human-readable error message
  const getGeolocationErrorMessage = (errorCode: number): string => {
    switch (errorCode) {
      case 1:
        return "No has dado permiso para acceder a tu ubicación.";
      case 2:
        return "No se pudo determinar tu ubicación actual.";
      case 3:
        return "La solicitud de geolocalización tardó demasiado.";
      default:
        return "Error desconocido al obtener la ubicación.";
    }
  };

  // Get nearest Argentine location
  const getNearestArgentineLocation = (): ArgentinaLocation | null => {
    if (!location) return null;
    
    let nearestLocation: ArgentinaLocation | null = null;
    let minDistance = Number.MAX_VALUE;
    
    Object.values(argentineLocations).forEach((argLocation) => {
      const distance = calculateDistance(
        location.latitude,
        location.longitude,
        argLocation.latitude,
        argLocation.longitude
      );
      
      if (distance < minDistance) {
        minDistance = distance;
        nearestLocation = argLocation;
      }
    });
    
    return nearestLocation;
  };

  // Calculate distance between two coordinates (Haversine formula) in kilometers
  const calculateDistance = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Check if coordinates are in Argentina
  const isInArgentina = (): boolean => {
    if (!location) return false;
    
    // Rough bounding box for Argentina
    const argentinaBox = {
      north: -21.781277,
      south: -55.1251,
      east: -53.6374,
      west: -73.5605
    };
    
    return (
      location.latitude <= argentinaBox.north &&
      location.latitude >= argentinaBox.south &&
      location.longitude <= argentinaBox.east &&
      location.longitude >= argentinaBox.west
    );
  };

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  return {
    location,
    error,
    isTracking,
    isPermissionGranted,
    startTracking,
    stopTracking,
    argentineLocations,
    getNearestArgentineLocation,
    isInArgentina,
    calculateDistance
  };
}