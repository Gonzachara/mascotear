import { useState } from "react";
import { Pet } from "@/types";

interface LostPetAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    petId: number;
    lastSeenLocation: string;
    lastSeenDateTime: string;
    description: string;
    photos: FileList | null;
  }) => void;
  userPets: Pet[];
}

export default function LostPetAlertModal({ 
  isOpen, 
  onClose, 
  onSubmit,
  userPets
}: LostPetAlertModalProps) {
  const [selectedPet, setSelectedPet] = useState<Pet | null>(userPets[0] || null);
  const [lastSeenLocation, setLastSeenLocation] = useState("");
  const [lastSeenDateTime, setLastSeenDateTime] = useState("");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<FileList | null>(null);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedPet) return;
    
    onSubmit({
      petId: selectedPet.id,
      lastSeenLocation,
      lastSeenDateTime,
      description,
      photos
    });
    
    // Reset form
    setLastSeenLocation("");
    setLastSeenDateTime("");
    setDescription("");
    setPhotos(null);
    
    onClose();
  };
  
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-end justify-center">
      <div className="bg-white rounded-t-xl w-full p-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-heading font-bold text-lg">Reportar mascota perdida</h3>
          <button className="text-gray-500" onClick={onClose}>
            <i className="ri-close-line text-xl"></i>
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <div className="flex items-center mb-2">
              {selectedPet && (
                <>
                  <img 
                    src={selectedPet.imageUrl} 
                    alt={`Tu mascota ${selectedPet.name}`}
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                  <div className="ml-3">
                    <p className="font-medium">{selectedPet.name}</p>
                    <p className="text-xs text-gray-500">{selectedPet.breed} • {selectedPet.age} años</p>
                  </div>
                </>
              )}
              <button type="button" className="ml-auto bg-gray-100 p-2 rounded-full">
                <i className="ri-arrow-down-s-line text-gray-500"></i>
              </button>
            </div>
            
            <div className="mt-3">
              <label className="block text-sm font-medium mb-1">Última vez visto</label>
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="¿Dónde viste a tu mascota por última vez?" 
                  className="w-full border border-gray-200 rounded-lg p-3 pr-10 text-sm"
                  value={lastSeenLocation}
                  onChange={(e) => setLastSeenLocation(e.target.value)}
                  required
                />
                <i className="ri-map-pin-line absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
              </div>
            </div>
            
            <div className="mt-3">
              <label className="block text-sm font-medium mb-1">Cuando</label>
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="Fecha y hora aproximada" 
                  className="w-full border border-gray-200 rounded-lg p-3 pr-10 text-sm"
                  value={lastSeenDateTime}
                  onChange={(e) => setLastSeenDateTime(e.target.value)}
                  required
                />
                <i className="ri-calendar-line absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
              </div>
            </div>
            
            <div className="mt-3">
              <label className="block text-sm font-medium mb-1">Descripción</label>
              <textarea 
                placeholder="Añade detalles sobre la apariencia o comportamiento que puedan ayudar a identificar a tu mascota" 
                className="w-full border border-gray-200 rounded-lg p-3 text-sm h-24 resize-none"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              ></textarea>
            </div>
            
            <div className="mt-3">
              <label className="block text-sm font-medium mb-1">Fotos adicionales</label>
              <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 text-center">
                <input 
                  type="file" 
                  multiple 
                  accept="image/*" 
                  className="hidden"
                  id="pet-photos-upload"
                  onChange={(e) => setPhotos(e.target.files)}
                />
                <label htmlFor="pet-photos-upload" className="cursor-pointer block">
                  <i className="ri-image-add-line text-2xl text-gray-400 mb-1"></i>
                  <p className="text-xs text-gray-500">Sube hasta 3 fotos recientes</p>
                </label>
              </div>
            </div>
          </div>
          
          <div className="mt-4">
            <div className="bg-accent/10 rounded-lg p-3 mb-4 flex">
              <i className="ri-information-line text-accent mr-2"></i>
              <p className="text-xs text-gray-700">
                Esta alerta notificará a usuarios de PetLink en un radio de 5km de la última ubicación vista.
              </p>
            </div>
            <button type="submit" className="w-full bg-destructive text-white font-medium py-3 rounded-lg">
              Publicar alerta
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
