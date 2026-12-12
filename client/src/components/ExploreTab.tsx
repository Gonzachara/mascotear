import { useState } from "react";
import { PetPlace, PetEvent } from "@/types";

interface ExploreTabProps {
  events: PetEvent[];
  places: PetPlace[];
  onBookmarkEvent: (eventId: number) => void;
  onBookmarkPlace: (placeId: number) => void;
  onInterestedInEvent: (eventId: number) => void;
  onViewPlace: (placeId: number) => void;
  onSearchChange: (query: string) => void;
  onViewAllEvents: () => void;
  onViewAllPlaces: () => void;
}

export default function ExploreTab({
  events,
  places,
  onBookmarkEvent,
  onBookmarkPlace,
  onInterestedInEvent,
  onViewPlace,
  onSearchChange,
  onViewAllEvents,
  onViewAllPlaces
}: ExploreTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    onSearchChange(query);
  };
  
  return (
    <div className="h-full overflow-y-auto pb-16">
      {/* Search Bar */}
      <div className="bg-white p-4 border-b border-gray-200 sticky top-0 z-30">
        <div className="relative">
          <input 
            type="text" 
            placeholder="Buscar eventos, lugares, servicios..." 
            className="w-full bg-gray-100 rounded-full py-2 pl-10 pr-4 text-sm"
            value={searchQuery}
            onChange={handleSearch}
          />
          <i className="ri-search-line absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500"></i>
        </div>
      </div>
      
      {/* Upcoming Events */}
      <div className="p-4">
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-heading font-bold text-lg">Eventos Próximos</h2>
          <button 
            className="text-primary text-sm"
            onClick={onViewAllEvents}
          >
            Ver todos
          </button>
        </div>
        
        <div className="overflow-x-auto scrollbar-hide">
          <div className="flex space-x-4 pb-2">
            {events.map(event => (
              <div key={event.id} className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 min-w-[280px] max-w-[280px]">
                <div className="relative">
                  <img 
                    src={event.imageUrl} 
                    alt={event.title}
                    className="w-full h-32 object-cover"
                  />
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-heading font-bold text-white">{event.title}</h3>
                        <p className="text-xs text-white/80">{event.date}, {event.time}</p>
                      </div>
                      <button 
                        className="bg-white/20 backdrop-blur-sm w-8 h-8 rounded-full flex items-center justify-center"
                        onClick={() => onBookmarkEvent(event.id)}
                      >
                        <i className={`${event.isBookmarked ? 'ri-bookmark-fill' : 'ri-bookmark-line'} text-white`}></i>
                      </button>
                    </div>
                  </div>
                </div>
                <div className="p-3">
                  <div className="flex items-center mb-2">
                    <i className="ri-map-pin-line text-xs mr-1 text-gray-400"></i>
                    <span className="text-xs text-gray-500">{event.location}</span>
                  </div>
                  <p className="text-xs text-gray-600 mb-3 line-clamp-2">
                    {event.description}
                  </p>
                  <button 
                    className="w-full bg-primary text-white text-sm py-1.5 rounded-lg font-medium"
                    onClick={() => onInterestedInEvent(event.id)}
                  >
                    Me interesa
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pet-Friendly Places */}
      <div className="p-4">
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-heading font-bold text-lg">Lugares Pet-Friendly</h2>
          <button 
            className="text-primary text-sm"
            onClick={onViewAllPlaces}
          >
            Ver todos
          </button>
        </div>
        
        <div className="space-y-4">
          {places.map(place => (
            <div 
              key={place.id} 
              className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 flex"
              onClick={() => onViewPlace(place.id)}
            >
              <img 
                src={place.imageUrl} 
                alt={place.name}
                className="w-24 h-24 object-cover"
              />
              <div className="p-3 flex-1">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-heading font-bold">{place.name}</h3>
                    <div className="flex items-center">
                      <div className="flex text-accent">
                        {[...Array(Math.floor(place.rating))].map((_, i) => (
                          <i key={i} className="ri-star-fill text-xs"></i>
                        ))}
                        {place.rating % 1 !== 0 && (
                          <i className="ri-star-half-line text-xs"></i>
                        )}
                      </div>
                      <span className="text-xs ml-1">({place.reviewCount})</span>
                    </div>
                  </div>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      onBookmarkPlace(place.id);
                    }}
                  >
                    <i className={`${place.isBookmarked ? 'ri-bookmark-fill text-accent' : 'ri-bookmark-line text-gray-400'}`}></i>
                  </button>
                </div>
                <div className="flex items-center mt-1">
                  <i className="ri-map-pin-line text-xs mr-1 text-gray-400"></i>
                  <span className="text-xs text-gray-500">{place.address}</span>
                </div>
                <p className="text-xs text-gray-600 mt-1 line-clamp-1">
                  {place.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
