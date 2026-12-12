import { useState, useEffect, useRef } from 'react';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';

type MapMarker = {
  id: number;
  type: 'pet' | 'service' | 'lost' | 'park';
  lat: number;
  lng: number;
  data: any;
};

interface ArgentinaMapProps {
  onMarkerSelect: (marker: MapMarker) => void;
}

export default function ArgentinaMap({ onMarkerSelect }: ArgentinaMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const { currentUser } = useAuth();
  const { 
    location, 
    error, 
    isTracking, 
    startTracking, 
    stopTracking, 
    argentineLocations 
  } = useGeolocation();
  
  const [mapInstance, setMapInstance] = useState<any>(null);
  const [markersMap, setMarkersMap] = useState<Map<number, any>>(new Map());
  const [userMarker, setUserMarker] = useState<any>(null);
  const [selectedMarker, setSelectedMarker] = useState<MapMarker | null>(null);
  
  // Fetch map markers
  const { data: mapMarkers = [] } = useQuery({
    queryKey: ['/api/map/markers'],
    staleTime: 30000, // Re-fetch every 30 seconds
  });
  
  // Initialize map when component mounts
  useEffect(() => {
    if (!mapRef.current || typeof google === 'undefined') return;
    
    // Default coordinates (Buenos Aires)
    const defaultCenter = {
      lat: argentineLocations.buenosAires.latitude, 
      lng: argentineLocations.buenosAires.longitude
    };
    
    // Create map instance
    const map = new google.maps.Map(mapRef.current, {
      center: defaultCenter,
      zoom: 13,
      styles: [
        {
          featureType: 'poi',
          elementType: 'labels',
          stylers: [{ visibility: 'off' }]
        }
      ],
      streetViewControl: false,
      fullscreenControl: false,
      mapTypeControlOptions: {
        mapTypeIds: []
      }
    });
    
    setMapInstance(map);
    
    // Start tracking user's location
    startTracking();
    
    // Cleanup
    return () => {
      stopTracking();
    };
  }, []);
  
  // Update user's marker when location changes
  useEffect(() => {
    if (!mapInstance || !location) return;
    
    const position = {
      lat: location.latitude,
      lng: location.longitude
    };
    
    // Center map on user's location
    mapInstance.setCenter(position);
    
    // Create or update user marker
    if (!userMarker) {
      // Create new marker for user
      const marker = new google.maps.Marker({
        position,
        map: mapInstance,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 10,
          fillColor: '#4A90E2',
          fillOpacity: 1,
          strokeColor: 'white',
          strokeWeight: 2
        },
        zIndex: 999 // Always on top
      });
      
      // Create accuracy circle
      const accuracyCircle = new google.maps.Circle({
        map: mapInstance,
        center: position,
        radius: location.accuracy,
        strokeColor: '#4A90E2',
        strokeOpacity: 0.5,
        strokeWeight: 1,
        fillColor: '#4A90E2',
        fillOpacity: 0.1
      });
      
      setUserMarker({ marker, accuracyCircle });
    } else {
      // Update existing marker
      userMarker.marker.setPosition(position);
      userMarker.accuracyCircle.setCenter(position);
      userMarker.accuracyCircle.setRadius(location.accuracy);
    }
  }, [location, mapInstance]);
  
  // Add or update markers when mapMarkers change
  useEffect(() => {
    if (!mapInstance || !mapMarkers) return;
    
    // Keep track of current markers to remove outdated ones
    const currentMarkerIds = new Set<number>();
    const updatedMarkersMap = new Map(markersMap);
    
    mapMarkers.forEach((markerData: MapMarker) => {
      const position = {
        lat: parseFloat(markerData.lat.toString()),
        lng: parseFloat(markerData.lng.toString())
      };
      
      currentMarkerIds.add(markerData.id);
      
      // Marker already exists, update position
      if (updatedMarkersMap.has(markerData.id)) {
        const marker = updatedMarkersMap.get(markerData.id);
        marker.setPosition(position);
      } 
      // Create new marker
      else {
        let icon = {
          url: '',
          scaledSize: new google.maps.Size(32, 32)
        };
        
        // Set icon based on marker type
        switch (markerData.type) {
          case 'pet':
            icon.url = 'https://cdn-icons-png.flaticon.com/128/616/616408.png';
            break;
          case 'service':
            icon.url = 'https://cdn-icons-png.flaticon.com/128/2171/2171990.png';
            break;
          case 'lost':
            icon.url = 'https://cdn-icons-png.flaticon.com/128/8295/8295514.png';
            break;
          case 'park':
            icon.url = 'https://cdn-icons-png.flaticon.com/128/1246/1246370.png';
            break;
        }
        
        const marker = new google.maps.Marker({
          position,
          map: mapInstance,
          icon,
          title: markerData.data.name || markerData.data.title || 'Punto de interés'
        });
        
        // Add click event listener
        marker.addListener('click', () => {
          setSelectedMarker(markerData);
          onMarkerSelect(markerData);
        });
        
        updatedMarkersMap.set(markerData.id, marker);
      }
    });
    
    // Remove outdated markers
    updatedMarkersMap.forEach((marker, id) => {
      if (!currentMarkerIds.has(id)) {
        marker.setMap(null);
        updatedMarkersMap.delete(id);
      }
    });
    
    setMarkersMap(updatedMarkersMap);
  }, [mapMarkers, mapInstance]);
  
  // Center map on user location
  const centerOnUser = () => {
    if (!mapInstance || !location) return;
    
    mapInstance.setCenter({
      lat: location.latitude,
      lng: location.longitude
    });
    mapInstance.setZoom(15);
  };
  
  // Zoom in/out
  const handleZoom = (zoomIn: boolean) => {
    if (!mapInstance) return;
    
    const currentZoom = mapInstance.getZoom();
    mapInstance.setZoom(zoomIn ? currentZoom + 1 : currentZoom - 1);
  };
  
  return (
    <div className="relative h-full">
      {/* Map container */}
      <div 
        ref={mapRef} 
        className="w-full h-full"
      ></div>
      
      {/* Location error */}
      {error && (
        <div className="absolute top-4 left-4 right-4 bg-destructive/90 text-white p-3 rounded-lg shadow-lg animate-in fade-in slide-in-from-top">
          <p className="font-medium">Error de ubicación</p>
          <p className="text-sm">{error.message}</p>
        </div>
      )}
      
      {/* Controls */}
      <div className="absolute bottom-24 right-4 flex flex-col space-y-2">
        <button
          onClick={centerOnUser}
          className="bg-white text-primary w-10 h-10 rounded-full shadow-lg flex items-center justify-center"
          aria-label="Centrar en mi ubicación"
        >
          <i className="ri-focus-3-line text-lg"></i>
        </button>
        <button
          onClick={() => handleZoom(true)}
          className="bg-white text-primary w-10 h-10 rounded-full shadow-lg flex items-center justify-center"
          aria-label="Acercar"
        >
          <i className="ri-zoom-in-line text-lg"></i>
        </button>
        <button
          onClick={() => handleZoom(false)}
          className="bg-white text-primary w-10 h-10 rounded-full shadow-lg flex items-center justify-center"
          aria-label="Alejar"
        >
          <i className="ri-zoom-out-line text-lg"></i>
        </button>
      </div>
      
      {/* Tracking indicator */}
      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between bg-white p-3 rounded-lg shadow-lg">
        <div className="flex items-center">
          <div className={`w-3 h-3 rounded-full mr-2 ${isTracking ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
          <span className="text-sm">
            {isTracking ? 'Rastreando ubicación en vivo' : 'Ubicación desactivada'}
          </span>
        </div>
        <button
          onClick={isTracking ? stopTracking : startTracking}
          className={`px-3 py-1 rounded text-xs ${
            isTracking 
              ? 'bg-gray-200 text-gray-700' 
              : 'bg-primary text-white'
          }`}
        >
          {isTracking ? 'Detener' : 'Activar'}
        </button>
      </div>
    </div>
  );
}