import { useState, useEffect } from "react";
import { MapPet, PetService, LostPet, DogPark } from "@/types";

interface MapMarker {
  id: number;
  type: "pet" | "service" | "lost" | "park";
  lat: number;
  lng: number;
  data: MapPet | PetService | LostPet | DogPark;
}

interface MapViewTabProps {
  mapMarkers: MapMarker[];
  onMarkerSelect: (marker: MapMarker) => void;
  onGetDirections: (marker: MapMarker) => void;
  onViewProfile: (marker: MapMarker) => void;
  onFocusLocation: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
}

export default function MapViewTab({
  mapMarkers,
  onMarkerSelect,
  onGetDirections,
  onViewProfile,
  onFocusLocation,
  onZoomIn,
  onZoomOut
}: MapViewTabProps) {
  const [selectedMarker, setSelectedMarker] = useState<MapMarker | null>(null);
  
  // Set up map implementation using client side code
  useEffect(() => {
    const loadMap = async () => {
      try {
        // In a real implementation, this would initialize Leaflet
        // and set up map markers
        if (mapMarkers.length > 0) {
          setSelectedMarker(mapMarkers[0]);
        }
      } catch (error) {
        console.error("Error loading map:", error);
      }
    };
    
    loadMap();
  }, [mapMarkers]);
  
  const handleMarkerClick = (marker: MapMarker) => {
    setSelectedMarker(marker);
    onMarkerSelect(marker);
  };
  
  // Helper function to get marker title based on type
  const getMarkerTitle = (marker: MapMarker) => {
    if (marker.type === "pet") {
      return (marker.data as MapPet).name;
    } else if (marker.type === "service") {
      return (marker.data as PetService).name;
    } else if (marker.type === "lost") {
      return `${(marker.data as LostPet).name} (Perdido)`;
    } else {
      return (marker.data as DogPark).name;
    }
  };
  
  // Helper function to get marker description based on type
  const getMarkerDescription = (marker: MapMarker) => {
    if (marker.type === "pet") {
      const pet = marker.data as MapPet;
      return `${pet.breed} • ${pet.age} años`;
    } else if (marker.type === "service") {
      return (marker.data as PetService).description;
    } else if (marker.type === "lost") {
      const lostPet = marker.data as LostPet;
      return `${lostPet.breed} • ${lostPet.age} años`;
    } else {
      return (marker.data as DogPark).description;
    }
  };
  
  // Helper function to get marker location text
  const getMarkerLocation = (marker: MapMarker) => {
    if (marker.type === "pet") {
      const pet = marker.data as MapPet;
      return `${pet.location}, a ${pet.distance}km`;
    } else if (marker.type === "service" || marker.type === "park") {
      const place = marker.data as PetService | DogPark;
      return place.address;
    } else {
      const lostPet = marker.data as LostPet;
      return `Visto por última vez: ${lostPet.lastSeen}`;
    }
  };
  
  return (
    <div className="h-full pb-16">
      <div className="relative h-full">
        {/* Map Container - Would be replaced with actual Leaflet implementation */}
        <div className="absolute inset-0 bg-gray-200 flex items-center justify-center">
          <div className="text-center p-5">
            <p className="text-gray-500">Mapa interactivo</p>
            <p className="text-sm text-gray-400 mt-2">Mostrando {mapMarkers.length} ubicaciones</p>
          </div>
          
          {/* This would be where the map is rendered */}
          <div id="map-container" className="w-full h-full absolute top-0 left-0"></div>
        </div>
        
        {/* Map Controls */}
        <div className="absolute top-4 right-4 flex flex-col space-y-2">
          <button 
            className="bg-white w-10 h-10 rounded-full shadow-md flex items-center justify-center"
            onClick={onFocusLocation}
          >
            <i className="ri-focus-3-line text-lg"></i>
          </button>
          <button 
            className="bg-white w-10 h-10 rounded-full shadow-md flex items-center justify-center"
            onClick={onZoomIn}
          >
            <i className="ri-add-line text-lg"></i>
          </button>
          <button 
            className="bg-white w-10 h-10 rounded-full shadow-md flex items-center justify-center"
            onClick={onZoomOut}
          >
            <i className="ri-subtract-line text-lg"></i>
          </button>
        </div>
        
        {/* Map Legend */}
        <div className="absolute bottom-4 left-4 bg-white p-3 rounded-lg shadow-md">
          <h4 className="font-medium text-sm mb-2">Leyenda</h4>
          <div className="flex flex-col space-y-2">
            <div className="flex items-center">
              <div className="w-4 h-4 rounded-full bg-primary mr-2"></div>
              <span className="text-xs">Mascotas para jugar</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 rounded-full bg-secondary mr-2"></div>
              <span className="text-xs">Servicios para mascotas</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 rounded-full bg-destructive mr-2"></div>
              <span className="text-xs">Mascotas perdidas</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 rounded-full bg-accent mr-2"></div>
              <span className="text-xs">Parques para perros</span>
            </div>
          </div>
        </div>
        
        {/* Selected Location Card */}
        {selectedMarker && (
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-xl shadow-lg p-4">
            <div className="flex">
              <img 
                src={
                  "imageUrl" in selectedMarker.data
                    ? (selectedMarker.data as any).imageUrl
                    : "https://via.placeholder.com/100"
                } 
                alt="Imagen en el mapa" 
                className="w-16 h-16 rounded-lg object-cover mr-3"
              />
              <div className="flex-1">
                <h3 className="font-heading font-bold">{getMarkerTitle(selectedMarker)}</h3>
                <p className="text-sm text-gray-600">{getMarkerDescription(selectedMarker)}</p>
                <div className="flex items-center mt-1">
                  <i className="ri-map-pin-line text-sm mr-1 text-gray-500"></i>
                  <span className="text-xs text-gray-500">{getMarkerLocation(selectedMarker)}</span>
                </div>
              </div>
              {selectedMarker.type === "pet" && (
                <button className="bg-primary text-white h-10 w-10 rounded-full flex items-center justify-center">
                  <i className="ri-heart-line"></i>
                </button>
              )}
            </div>
            <div className="mt-3 flex space-x-2">
              <button 
                className="flex-1 bg-secondary text-white py-2 rounded-full text-sm font-medium"
                onClick={() => onViewProfile(selectedMarker)}
              >
                Ver perfil
              </button>
              <button 
                className="flex-1 border border-gray-300 py-2 rounded-full text-sm font-medium"
                onClick={() => onGetDirections(selectedMarker)}
              >
                Cómo llegar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
