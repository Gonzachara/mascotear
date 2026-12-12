import { TabType } from '@/types';

interface TabNavigationProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export default function TabNavigation({ 
  activeTab, 
  onTabChange 
}: TabNavigationProps) {
  const tabs: { key: TabType; label: string; icon: string }[] = [
    { key: 'play', label: 'Jugar', icon: 'ri-gamepad-line' },
    { key: 'feed', label: 'Comunidad', icon: 'ri-compass-3-line' },
    { key: 'map', label: 'Mapa', icon: 'ri-map-pin-line' },
    { key: 'adoption', label: 'Adopción', icon: 'ri-heart-line' },
    { key: 'explore', label: 'Explorar', icon: 'ri-search-line' },
  ];
  
  return (
    <div className="bg-white border-b sticky top-14 z-10">
      <div className="flex overflow-x-auto scrollbar-hide">
        {tabs.map(tab => (
          <button
            key={tab.key}
            className={`flex-1 min-w-[60px] flex flex-col items-center py-2 px-1 text-xs ${
              activeTab === tab.key
                ? 'text-primary border-b-2 border-primary font-medium'
                : 'text-gray-500 hover:text-gray-800'
            }`}
            onClick={() => onTabChange(tab.key)}
          >
            <i className={`${tab.icon} text-lg mb-1`}></i>
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
}