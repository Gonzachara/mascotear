import { useRef, useState, useEffect } from "react";
import { Pet } from "@/types";
import PetCard from "./PetCard";

interface MatchToPlayTabProps {
  pets: Pet[];
  userPet: Pet;
  onSwipeLeft: (pet: Pet) => void;
  onSwipeRight: (pet: Pet) => void;
  onFilterClick: () => void;
  onLocationClick: () => void;
}

export default function MatchToPlayTab({ 
  pets, 
  userPet,
  onSwipeLeft, 
  onSwipeRight,
  onFilterClick,
  onLocationClick
}: MatchToPlayTabProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showMatch, setShowMatch] = useState(false);
  const [matchedPet, setMatchedPet] = useState<Pet | null>(null);
  const cardStackRef = useRef<HTMLDivElement>(null);
  
  const handleSwipeLeft = () => {
    if (currentIndex < pets.length) {
      onSwipeLeft(pets[currentIndex]);
      setCurrentIndex(prev => prev + 1);
    }
  };
  
  const handleSwipeRight = () => {
    if (currentIndex < pets.length) {
      const pet = pets[currentIndex];
      onSwipeRight(pet);
      setCurrentIndex(prev => prev + 1);
      
      // Determine if it's a match (based on the mutual interest logic)
      const isMatch = pet.interests?.includes(userPet.id.toString());
      
      if (isMatch) {
        setMatchedPet(pet);
        setTimeout(() => {
          setShowMatch(true);
        }, 500);
      }
    }
  };
  
  const handleMessageMatch = () => {
    // Handle sending a message to the matched pet's owner
    setShowMatch(false);
  };
  
  const handleKeepExploring = () => {
    setShowMatch(false);
  };
  
  return (
    <div className="h-full pt-4 pb-16 px-4 flex flex-col items-center">
      {/* Swipe Controls */}
      <div className="flex justify-between w-full max-w-xs mb-2">
        <div className="flex items-center">
          <button 
            className="bg-white rounded-full p-2 shadow-sm border border-gray-200"
            onClick={onFilterClick}
          >
            <i className="ri-filter-3-line text-lg text-gray-500"></i>
          </button>
          <span className="ml-2 text-sm text-gray-500">Filtros</span>
        </div>
        <div className="flex items-center">
          <span className="mr-2 text-sm text-gray-500">5km</span>
          <button 
            className="bg-white rounded-full p-2 shadow-sm border border-gray-200"
            onClick={onLocationClick}
          >
            <i className="ri-map-pin-line text-lg text-gray-500"></i>
          </button>
        </div>
      </div>

      {/* Swipe Card Stack */}
      <div className="relative w-full max-w-xs h-[420px] mt-2" ref={cardStackRef}>
        {pets.map((pet, index) => (
          <div
            key={pet.id}
            className={`swipe-card absolute top-0 left-0 w-full h-full bg-white rounded-2xl shadow-lg overflow-hidden 
              ${index === currentIndex + 1 ? "top-2 scale-[0.98] opacity-70" : ""} 
              ${index > currentIndex + 1 ? "hidden" : ""}`}
            style={{ zIndex: pets.length - index }}
          >
            <PetCard 
              pet={pet} 
              onSwipeLeft={handleSwipeLeft} 
              onSwipeRight={handleSwipeRight} 
            />
          </div>
        ))}

        {/* No more pets to display */}
        {currentIndex >= pets.length && (
          <div className="absolute top-0 left-0 w-full h-full bg-white rounded-2xl shadow-lg overflow-hidden flex items-center justify-center">
            <div className="text-center p-4">
              <i className="ri-emotion-sad-line text-5xl text-gray-400 mb-4"></i>
              <h3 className="font-heading font-bold text-xl">No hay más mascotas</h3>
              <p className="text-gray-500 mt-2">Inténtalo más tarde o amplía tu radio de búsqueda</p>
            </div>
          </div>
        )}

        {/* Swipe Buttons */}
        <div className="absolute -bottom-16 left-0 right-0 flex justify-center space-x-4">
          <button 
            className="bg-white rounded-full p-4 shadow-md border border-gray-200" 
            onClick={handleSwipeLeft}
          >
            <i className="ri-close-line text-xl text-destructive"></i>
          </button>
          <button 
            className="bg-primary rounded-full p-5 shadow-md border border-primary"
            onClick={handleSwipeRight}
          >
            <i className="ri-heart-line text-xl text-white"></i>
          </button>
          <button className="bg-white rounded-full p-4 shadow-md border border-gray-200">
            <i className="ri-star-line text-xl text-accent"></i>
          </button>
        </div>
      </div>

      {/* Match Dialog */}
      {showMatch && matchedPet && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl p-5 w-4/5 max-w-xs text-center">
            <div className="relative h-16 mb-2">
              <div className="absolute left-1/4 transform -translate-x-1/4 w-16 h-16 rounded-full overflow-hidden border-2 border-white">
                <img 
                  src={userPet.imageUrl} 
                  alt="Tu mascota" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute right-1/4 transform translate-x-1/4 w-16 h-16 rounded-full overflow-hidden border-2 border-white">
                <img 
                  src={matchedPet.imageUrl} 
                  alt="Mascota compatible" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="font-heading font-bold text-xl mb-1">¡Es un Match!</h3>
              <p className="text-sm text-gray-600 mb-4">A {userPet.name} y {matchedPet.name} les gustaría jugar juntos</p>
              <button 
                className="bg-primary text-white py-3 px-6 rounded-full w-full font-medium"
                onClick={handleMessageMatch}
              >
                Enviar mensaje
              </button>
              <button 
                className="text-gray-500 py-2 px-6 mt-2 w-full"
                onClick={handleKeepExploring}
              >
                Seguir explorando
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
