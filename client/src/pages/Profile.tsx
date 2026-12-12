import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { User, Pet } from "@/types";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";

export default function Profile() {
  const { currentUser, userPets, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<"mascotas" | "favoritos" | "mensajes" | "configuración">("mascotas");
  
  // Fetch user bookmarks (eventos y lugares guardados)
  const { data: userBookmarks = [] } = useQuery({
    queryKey: ['/api/user/bookmarks'],
    retry: false,
    enabled: !!currentUser,
  });
  
  if (!currentUser) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6">
        <div className="text-center mb-6">
          <i className="ri-user-line text-6xl text-gray-300 mb-2"></i>
          <h2 className="font-heading font-bold text-xl mb-2">Inicia sesión para ver tu perfil</h2>
          <p className="text-gray-500 mb-4">Conecta con otros dueños de mascotas en Argentina</p>
        </div>
        <Link href="/login">
          <a className="w-full bg-primary text-white font-medium py-3 rounded-lg text-center">
            Iniciar sesión
          </a>
        </Link>
        <Link href="/register">
          <a className="w-full mt-3 border border-gray-300 font-medium py-3 rounded-lg text-center">
            Registrarse
          </a>
        </Link>
      </div>
    );
  }
  
  return (
    <div className="h-full overflow-y-auto pb-16">
      {/* Barra de navegación superior */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200">
        <div className="flex justify-between items-center p-4">
          <Link href="/">
            <a className="text-xl font-bold text-primary flex items-center">
              <i className="ri-arrow-left-line mr-2"></i>
              <span>Volver</span>
            </a>
          </Link>
          <h1 className="text-xl font-bold">Mi Perfil</h1>
          <div></div> {/* Elemento vacío para equilibrar la navegación */}
        </div>
      </div>
      
      <div className="relative">
        {/* Portada */}
        <div className="h-32 bg-gradient-to-r from-primary to-secondary"></div>
        
        {/* Información del usuario */}
        <div className="relative px-4 pb-4">
          <div className="absolute -top-16 left-4 w-24 h-24 rounded-full border-4 border-white overflow-hidden">
            <img 
              src={currentUser.avatarUrl || 'https://randomuser.me/api/portraits/men/1.jpg'} 
              alt={currentUser.username}
              className="w-full h-full object-cover"
            />
          </div>
          
          <div className="pt-10 flex justify-between items-start">
            <div>
              <h1 className="font-heading font-bold text-xl">{currentUser.username}</h1>
              <p className="text-gray-500 text-sm">
                <i className="ri-map-pin-line mr-1"></i>
                {currentUser.location || 'Buenos Aires, Argentina'}
              </p>
              <p className="text-sm mt-1">{currentUser.bio || 'Amante de las mascotas'}</p>
            </div>
            
            <div className="flex space-x-2">
              <button 
                onClick={() => {}}
                className="bg-gray-100 p-2 rounded-full"
              >
                <i className="ri-share-line text-gray-500"></i>
              </button>
              <button 
                onClick={() => logout()}
                className="bg-gray-100 p-2 rounded-full"
              >
                <i className="ri-logout-box-line text-gray-500"></i>
              </button>
            </div>
          </div>
          
          <div className="flex mt-4 border-y border-gray-200 py-3 justify-between">
            <div className="text-center flex-1">
              <p className="font-bold">{userPets?.length || 0}</p>
              <p className="text-xs text-gray-500">Mascotas</p>
            </div>
            <div className="text-center flex-1">
              <p className="font-bold">12</p>
              <p className="text-xs text-gray-500">Seguidores</p>
            </div>
            <div className="text-center flex-1">
              <p className="font-bold">24</p>
              <p className="text-xs text-gray-500">Siguiendo</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Pestañas */}
      <div className="border-b border-gray-200">
        <div className="flex">
          <button 
            onClick={() => setActiveTab("mascotas")}
            className={`flex-1 py-3 px-4 text-sm font-medium ${activeTab === "mascotas" ? "text-primary border-b-2 border-primary" : "text-gray-500"}`}
          >
            Mascotas
          </button>
          <button 
            onClick={() => setActiveTab("favoritos")}
            className={`flex-1 py-3 px-4 text-sm font-medium ${activeTab === "favoritos" ? "text-primary border-b-2 border-primary" : "text-gray-500"}`}
          >
            Favoritos
          </button>
          <button 
            onClick={() => setActiveTab("mensajes")}
            className={`flex-1 py-3 px-4 text-sm font-medium ${activeTab === "mensajes" ? "text-primary border-b-2 border-primary" : "text-gray-500"}`}
          >
            Mensajes
          </button>
          <button 
            onClick={() => setActiveTab("configuración")}
            className={`flex-1 py-3 px-4 text-sm font-medium ${activeTab === "configuración" ? "text-primary border-b-2 border-primary" : "text-gray-500"}`}
          >
            Config
          </button>
        </div>
      </div>
      
      {/* Contenido según la pestaña */}
      <div className="p-4">
        {/* Mascotas */}
        {activeTab === "mascotas" && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-heading font-bold">Mis mascotas</h2>
              <Link href="/add-pet">
                <a className="bg-secondary text-white text-sm py-1 px-3 rounded-full font-medium">
                  <i className="ri-add-line mr-1"></i>
                  Añadir
                </a>
              </Link>
            </div>
            
            {userPets && userPets.length > 0 ? (
              <div className="space-y-4">
                {userPets.map((pet) => (
                  <div key={pet.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex">
                    <img 
                      src={pet.imageUrl} 
                      alt={pet.name}
                      className="w-24 h-24 object-cover"
                    />
                    <div className="p-3 flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-heading font-bold">
                            {pet.name} {pet.verified && <span className="text-accent">★</span>}
                          </h3>
                          <p className="text-xs text-gray-500">{pet.breed} • {pet.age} {pet.age === 1 ? 'año' : 'años'}</p>
                        </div>
                        <Link href={`/edit-pet/${pet.id}`}>
                          <a className="text-gray-400">
                            <i className="ri-more-2-fill"></i>
                          </a>
                        </Link>
                      </div>
                      <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                        {pet.description}
                      </p>
                      <div className="flex space-x-1 mt-2">
                        {pet.tags?.map((tag, index) => (
                          <span key={index} className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center p-6 bg-gray-50 rounded-lg">
                <i className="ri-github-line text-4xl text-gray-300 mb-2"></i>
                <p className="text-gray-500">No tienes mascotas registradas</p>
                <Link href="/add-pet">
                  <a className="mt-3 bg-secondary text-white text-sm py-1 px-3 rounded-full font-medium inline-block">
                    Añadir mascota
                  </a>
                </Link>
              </div>
            )}
          </div>
        )}
        
        {/* Favoritos */}
        {activeTab === "favoritos" && (
          <div>
            <h2 className="font-heading font-bold mb-4">Lugares y eventos guardados</h2>
            
            {userBookmarks.length > 0 ? (
              <div className="space-y-4">
                {userBookmarks.map((bookmark: any) => (
                  <div key={bookmark.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex">
                    <img 
                      src={bookmark.imageUrl} 
                      alt={bookmark.name || bookmark.title}
                      className="w-24 h-24 object-cover"
                    />
                    <div className="p-3 flex-1">
                      <h3 className="font-heading font-bold">{bookmark.name || bookmark.title}</h3>
                      <div className="flex items-center mt-1">
                        <i className="ri-map-pin-line text-xs mr-1 text-gray-400"></i>
                        <span className="text-xs text-gray-500">{bookmark.address || bookmark.location}</span>
                      </div>
                      <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                        {bookmark.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center p-6 bg-gray-50 rounded-lg">
                <i className="ri-bookmark-line text-4xl text-gray-300 mb-2"></i>
                <p className="text-gray-500">No tienes lugares o eventos guardados</p>
                <Link href="/explore">
                  <a className="mt-3 bg-secondary text-white text-sm py-1 px-3 rounded-full font-medium inline-block">
                    Explorar
                  </a>
                </Link>
              </div>
            )}
          </div>
        )}
        
        {/* Mensajes */}
        {activeTab === "mensajes" && (
          <div>
            <h2 className="font-heading font-bold mb-4">Mensajes recientes</h2>
            
            <div className="space-y-3">
              {[1, 2, 3].map((id) => (
                <div key={id} className="bg-white p-3 rounded-xl shadow-sm border border-gray-100 flex items-center">
                  <img 
                    src={`https://randomuser.me/api/portraits/${id % 2 === 0 ? 'women' : 'men'}/${id}.jpg`}
                    alt="Usuario"
                    className="w-12 h-12 rounded-full mr-3"
                  />
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <h3 className="font-medium">
                        {id === 1 ? 'Laura Gómez' : id === 2 ? 'Carlos Rodríguez' : 'Ana Martínez'}
                      </h3>
                      <span className="text-xs text-gray-500">12:30</span>
                    </div>
                    <p className="text-sm text-gray-500 line-clamp-1">
                      {id === 1 ? '¿Mañana a las 15:00 en el parque?' : id === 2 ? 'Ya me llegó la info, gracias!' : 'Hola, ¿cómo estás?'}
                    </p>
                  </div>
                  {id === 1 && (
                    <div className="w-3 h-3 bg-primary rounded-full ml-2"></div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Configuración */}
        {activeTab === "configuración" && (
          <div>
            <h2 className="font-heading font-bold mb-4">Configuración</h2>
            
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <h3 className="font-medium mb-3">Perfil</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm text-gray-500 block mb-1">Nombre de usuario</label>
                    <input 
                      type="text" 
                      value={currentUser.username}
                      className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                      readOnly
                    />
                  </div>
                  <div>
                    <label className="text-sm text-gray-500 block mb-1">Email</label>
                    <input 
                      type="email" 
                      value={currentUser.email || 'usuario@example.com'}
                      className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                      readOnly
                    />
                  </div>
                  <div>
                    <label className="text-sm text-gray-500 block mb-1">Ubicación</label>
                    <input 
                      type="text" 
                      value={currentUser.location || 'Buenos Aires, Argentina'}
                      className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                      readOnly
                    />
                  </div>
                </div>
                <button className="w-full mt-4 border border-gray-200 text-primary font-medium py-2 rounded-lg text-sm">
                  Editar perfil
                </button>
              </div>
              
              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <h3 className="font-medium mb-3">Preferencias</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Notificaciones</span>
                    <div className="w-10 h-6 bg-primary rounded-full relative">
                      <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Alertas de mascotas cercanas</span>
                    <div className="w-10 h-6 bg-primary rounded-full relative">
                      <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Compartir mi ubicación</span>
                    <div className="w-10 h-6 bg-primary rounded-full relative">
                      <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                    </div>
                  </div>
                </div>
              </div>
              
              <button 
                onClick={() => logout()}
                className="w-full mt-4 border border-gray-200 text-destructive font-medium py-3 rounded-lg"
              >
                Cerrar sesión
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}