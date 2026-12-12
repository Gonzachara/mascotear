import { useRef, useState, useEffect } from "react";
import { Pet } from "@/types";

interface PetCardProps {
  pet: Pet;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
}

export default function PetCard({ pet, onSwipeLeft, onSwipeRight }: PetCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [offsetX, setOffsetX] = useState(0);
  
  // Touch and mouse event handlers
  const startDrag = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDragging(true);
    
    // Get starting position
    if ('touches' in e) {
      setStartX(e.touches[0].clientX);
    } else {
      setStartX(e.clientX);
    }
    
    if (cardRef.current) {
      cardRef.current.style.transition = 'none';
    }
  };
  
  const onDrag = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging) return;
    
    // Get current position
    let currentX: number;
    if ('touches' in e) {
      currentX = e.touches[0].clientX;
    } else {
      currentX = e.clientX;
    }
    
    const newOffsetX = currentX - startX;
    setOffsetX(newOffsetX);
    
    if (cardRef.current) {
      cardRef.current.style.transform = `translateX(${newOffsetX}px) rotate(${newOffsetX * 0.02}deg)`;
    }
  };
  
  const endDrag = () => {
    if (!isDragging) return;
    setIsDragging(false);
    
    if (cardRef.current) {
      cardRef.current.style.transition = 'transform 0.3s ease-out';
      
      // Determine swipe direction based on offset
      if (offsetX > 100) {
        // Swipe right (like)
        cardRef.current.style.transform = 'translateX(120%) rotate(10deg)';
        onSwipeRight();
      } else if (offsetX < -100) {
        // Swipe left (pass)
        cardRef.current.style.transform = 'translateX(-120%) rotate(-10deg)';
        onSwipeLeft();
      } else {
        // Return to center
        cardRef.current.style.transform = 'translateX(0) rotate(0)';
      }
    }
    
    setOffsetX(0);
  };
  
  // Clean up event listeners
  useEffect(() => {
    const currentCard = cardRef.current;
    
    if (currentCard) {
      currentCard.addEventListener('mouseleave', endDrag);
    }
    
    return () => {
      if (currentCard) {
        currentCard.removeEventListener('mouseleave', endDrag);
      }
    };
  }, [isDragging]);
  
  return (
    <div 
      ref={cardRef}
      className="w-full h-full bg-white rounded-2xl shadow-lg overflow-hidden"
      onMouseDown={startDrag}
      onTouchStart={startDrag}
      onMouseMove={onDrag}
      onTouchMove={onDrag}
      onMouseUp={endDrag}
      onTouchEnd={endDrag}
    >
      <div className="relative h-3/4">
        <img 
          src={pet.imageUrl} 
          alt={`${pet.name} - ${pet.breed}`}
          className="w-full h-full object-cover"
        />
        <div className="absolute bottom-0 left-0 p-3 w-full bg-gradient-to-t from-black/70 to-transparent text-white">
          <div className="flex justify-between items-end">
            <div>
              <h3 className="font-heading font-bold text-xl">
                {pet.name} {pet.verified && <span className="text-accent">★</span>}
              </h3>
              <p className="text-sm opacity-90">{pet.breed} • {pet.age} {pet.age === 1 ? 'año' : 'años'}</p>
              <div className="mt-1 flex items-center">
                <i className="ri-map-pin-line text-sm mr-1"></i>
                <span className="text-xs">a {pet.distance}km de distancia</span>
              </div>
            </div>
            <div className="bg-white/30 backdrop-blur-sm rounded-full py-1 px-3">
              <span className="text-xs font-medium">{pet.personality}</span>
            </div>
          </div>
        </div>
      </div>
      <div className="p-3 h-1/4 flex flex-col justify-between">
        <p className="text-sm line-clamp-2">{pet.description}</p>
        <div className="flex space-x-2">
          {pet.tags.map((tag, index) => (
            <span key={index} className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
