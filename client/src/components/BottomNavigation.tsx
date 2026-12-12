import { TabType } from "@/types";

interface BottomNavigationProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  onCreatePost: () => void;
  onProfileClick: () => void;
}

export default function BottomNavigation({ 
  activeTab, 
  setActiveTab, 
  onCreatePost,
  onProfileClick
}: BottomNavigationProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-2 py-2 flex justify-around z-40">
      <button 
        className={`flex flex-col items-center p-2 ${activeTab === "play" ? "text-primary" : "text-gray-500"}`}
        onClick={() => setActiveTab("play")}
      >
        <i className={`${activeTab === "play" ? "ri-heart-fill" : "ri-heart-line"} text-xl`}></i>
        <span className="text-xs mt-1">Jugar</span>
      </button>
      <button 
        className={`flex flex-col items-center p-2 ${activeTab === "explore" ? "text-primary" : "text-gray-500"}`}
        onClick={() => setActiveTab("explore")}
      >
        <i className={`${activeTab === "explore" ? "ri-compass-fill" : "ri-compass-line"} text-xl`}></i>
        <span className="text-xs mt-1">Explorar</span>
      </button>
      <button 
        className="flex flex-col items-center p-2"
        onClick={onCreatePost}
      >
        <div className="bg-primary rounded-full w-12 h-12 flex items-center justify-center -mt-5">
          <i className="ri-add-line text-xl text-white"></i>
        </div>
        <span className="text-xs mt-1 text-gray-500">Publicar</span>
      </button>
      <button 
        className={`flex flex-col items-center p-2 ${activeTab === "community" ? "text-primary" : "text-gray-500"}`}
        onClick={() => setActiveTab("community")}
      >
        <i className={`${activeTab === "community" ? "ri-group-fill" : "ri-group-line"} text-xl`}></i>
        <span className="text-xs mt-1">Comunidad</span>
      </button>
      <button 
        className="flex flex-col items-center p-2 text-gray-500"
        onClick={onProfileClick}
      >
        <i className="ri-user-line text-xl"></i>
        <span className="text-xs mt-1">Perfil</span>
      </button>
    </div>
  );
}
