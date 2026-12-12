import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { Link } from "wouter";

export default function AddPet() {
  const [name, setName] = useState("");
  const [breed, setBreed] = useState("");
  const [age, setAge] = useState<number>(1);
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("https://images.unsplash.com/photo-1543466835-00a7907e9de1");
  const [personality, setPersonality] = useState("Juguetón");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [error, setError] = useState("");
  
  const { createPet } = useAuth();
  const [_, navigate] = useLocation();
  
  const personalities = ["Juguetón", "Tranquilo", "Tímido", "Sociable", "Activo", "Curioso"];
  const availableTags = ["Parque", "Playa", "Pelota", "Paseos", "Agua", "Social", "Perros pequeños", "Perros grandes", "Entrenado"];
  
  const handleTagToggle = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (!name || !breed || !description || !imageUrl) {
      setError("Por favor completa todos los campos obligatorios");
      return;
    }
    
    try {
      await createPet({
        name,
        breed,
        age,
        description,
        imageUrl,
        personality,
        tags: selectedTags,
        ownerId: 0, // Esto se establece en el servidor
      });
      
      navigate("/profile");
    } catch (err: any) {
      setError(err.message || "Error al crear la mascota");
    }
  };
  
  return (
    <div className="min-h-screen p-4">
      <div className="max-w-md mx-auto">
        <div className="flex items-center mb-6">
          <Link href="/profile">
            <a className="p-2">
              <i className="ri-arrow-left-line text-lg"></i>
            </a>
          </Link>
          <h1 className="font-heading font-bold text-xl ml-2">Añadir mascota</h1>
        </div>
        
        {error && (
          <div className="bg-destructive/10 text-destructive p-3 rounded-lg mb-4">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Foto de la mascota */}
          <div className="text-center">
            <div className="w-32 h-32 mx-auto bg-gray-200 rounded-full overflow-hidden relative">
              {imageUrl ? (
                <img 
                  src={imageUrl} 
                  alt="Vista previa de la mascota"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <i className="ri-image-line text-3xl text-gray-400"></i>
                </div>
              )}
              <button 
                type="button"
                className="absolute bottom-1 right-1 bg-white rounded-full p-1.5 shadow-md"
              >
                <i className="ri-camera-line text-primary"></i>
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">Toca para cambiar la foto</p>
          </div>
          
          {/* Información básica */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Nombre*</label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nombre de tu mascota"
                className="w-full border border-gray-200 rounded-lg p-3 text-sm"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Raza*</label>
              <input 
                type="text" 
                value={breed}
                onChange={(e) => setBreed(e.target.value)}
                placeholder="Raza o tipo de mascota"
                className="w-full border border-gray-200 rounded-lg p-3 text-sm"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Edad (años)*</label>
              <div className="flex items-center">
                <button 
                  type="button"
                  onClick={() => setAge(prev => Math.max(0.5, prev - 0.5))}
                  className="p-2 bg-gray-100 rounded-l-lg"
                >
                  <i className="ri-subtract-line"></i>
                </button>
                <input 
                  type="number" 
                  value={age}
                  onChange={(e) => setAge(parseFloat(e.target.value) || 1)}
                  min="0.5"
                  step="0.5"
                  className="flex-1 border-y border-gray-200 p-3 text-sm text-center"
                />
                <button 
                  type="button"
                  onClick={() => setAge(prev => prev + 0.5)}
                  className="p-2 bg-gray-100 rounded-r-lg"
                >
                  <i className="ri-add-line"></i>
                </button>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Descripción*</label>
              <textarea 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Cuéntanos sobre tu mascota, sus gustos, etc."
                className="w-full border border-gray-200 rounded-lg p-3 text-sm h-24 resize-none"
                required
              ></textarea>
            </div>
          </div>
          
          {/* Personalidad */}
          <div>
            <label className="block text-sm font-medium mb-3">Personalidad</label>
            <div className="grid grid-cols-3 gap-2">
              {personalities.map((p) => (
                <button 
                  key={p}
                  type="button"
                  onClick={() => setPersonality(p)}
                  className={`py-2 px-3 rounded-lg text-sm text-center ${
                    personality === p 
                      ? 'bg-primary text-white' 
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          
          {/* Intereses/Tags */}
          <div>
            <label className="block text-sm font-medium mb-3">Intereses y preferencias</label>
            <div className="flex flex-wrap gap-2">
              {availableTags.map((tag) => (
                <button 
                  key={tag}
                  type="button"
                  onClick={() => handleTagToggle(tag)}
                  className={`py-1.5 px-3 rounded-full text-xs ${
                    selectedTags.includes(tag) 
                      ? 'bg-secondary text-white' 
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
          
          {/* Razas populares en Argentina */}
          <div className="bg-gray-50 p-3 rounded-lg">
            <p className="text-sm font-medium mb-2">Razas populares en Argentina:</p>
            <div className="flex overflow-x-auto space-x-2 scrollbar-hide pb-1">
              {["Labrador", "Golden Retriever", "Bulldog Francés", "Caniche", "Pastor Alemán", "Mestizo", "Boxer", "Schnauzer", "Dálmata"].map((breed) => (
                <button 
                  key={breed}
                  type="button"
                  onClick={() => setBreed(breed)}
                  className="whitespace-nowrap py-1.5 px-3 rounded-full text-xs bg-white border border-gray-200"
                >
                  {breed}
                </button>
              ))}
            </div>
          </div>
          
          <button 
            type="submit" 
            className="w-full bg-primary text-white font-medium py-3 rounded-lg mt-6"
          >
            Crear perfil de mascota
          </button>
        </form>
      </div>
    </div>
  );
}