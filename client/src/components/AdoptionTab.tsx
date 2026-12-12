import { useState } from "react";
import { AdoptionPet } from "@/types";

interface AdoptionTabProps {
  petsForAdoption: AdoptionPet[];
  onContactOwner: (pet: AdoptionPet) => void;
  onFilterChange: (filter: string) => void;
  onPetLike: (petId: number) => void;
  currentFilter: string;
}

export default function AdoptionTab({
  petsForAdoption,
  onContactOwner,
  onFilterChange,
  onPetLike,
  currentFilter
}: AdoptionTabProps) {
  return (
    <div className="h-full overflow-y-auto pb-16">
      {/* Filters */}
      <div className="bg-white p-4 border-b border-gray-200 sticky top-0 z-30">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-heading font-bold text-lg">Adopción</h2>
          <button className="bg-gray-100 p-2 rounded-full">
            <i className="ri-filter-3-line text-lg"></i>
          </button>
        </div>
        <div className="flex space-x-2 overflow-x-auto scrollbar-hide pb-1">
          <button 
            className={`${currentFilter === 'all' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700'} text-xs px-4 py-2 rounded-full whitespace-nowrap`}
            onClick={() => onFilterChange('all')}
          >
            Todos
          </button>
          <button 
            className={`${currentFilter === 'dogs' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700'} text-xs px-4 py-2 rounded-full whitespace-nowrap`}
            onClick={() => onFilterChange('dogs')}
          >
            Perros
          </button>
          <button 
            className={`${currentFilter === 'cats' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700'} text-xs px-4 py-2 rounded-full whitespace-nowrap`}
            onClick={() => onFilterChange('cats')}
          >
            Gatos
          </button>
          <button 
            className={`${currentFilter === 'birds' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700'} text-xs px-4 py-2 rounded-full whitespace-nowrap`}
            onClick={() => onFilterChange('birds')}
          >
            Aves
          </button>
          <button 
            className={`${currentFilter === 'rabbits' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700'} text-xs px-4 py-2 rounded-full whitespace-nowrap`}
            onClick={() => onFilterChange('rabbits')}
          >
            Conejos
          </button>
          <button 
            className={`${currentFilter === 'others' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700'} text-xs px-4 py-2 rounded-full whitespace-nowrap`}
            onClick={() => onFilterChange('others')}
          >
            Otros
          </button>
        </div>
      </div>
      
      {/* Pet Adoption List */}
      <div className="p-4 grid grid-cols-2 gap-4">
        {petsForAdoption.map(pet => (
          <div key={pet.id} className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100">
            <div className="relative">
              <img 
                src={pet.imageUrl} 
                alt={`${pet.name} en adopción`}
                className="w-full h-40 object-cover"
              />
              <div className="absolute top-2 left-2 bg-primary/80 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-lg">
                {pet.adoptionType === 'temporary' ? 'Temporal' : 'Adopción'}
              </div>
              <button 
                className="absolute top-2 right-2 bg-white/80 backdrop-blur-sm w-8 h-8 rounded-full flex items-center justify-center"
                onClick={() => onPetLike(pet.id)}
              >
                <i className={`${pet.isLiked ? 'ri-heart-fill' : 'ri-heart-line'} text-primary`}></i>
              </button>
            </div>
            <div className="p-3">
              <h3 className="font-heading font-bold">{pet.name}</h3>
              <div className="flex justify-between items-center">
                <p className="text-xs text-gray-500">{pet.breed} • {pet.age} {pet.age === 1 ? 'año' : 'años'}</p>
                {pet.vaccinated && (
                  <div className="bg-success/10 text-success text-xs px-2 py-0.5 rounded-full">
                    Vacunado
                  </div>
                )}
                {pet.needsTreatment && (
                  <div className="bg-warning/10 text-warning text-xs px-2 py-0.5 rounded-full">
                    Tratamiento
                  </div>
                )}
              </div>
              <div className="flex items-center mt-1 mb-2">
                <i className="ri-map-pin-line text-xs mr-1 text-gray-400"></i>
                <span className="text-xs text-gray-500">{pet.location}, {pet.distance}km</span>
              </div>
              <button 
                className="w-full bg-secondary text-white text-sm py-1.5 rounded-lg font-medium"
                onClick={() => onContactOwner(pet)}
              >
                Contactar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
