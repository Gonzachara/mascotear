import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { TabType, AlertProps, MapMarker } from "@/types";
import { useAuth } from "@/hooks/useAuth";
import { usePets } from "@/hooks/usePets";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";

import TopNavigation from "@/components/TopNavigation";
import TabNavigation from "@/components/TabNavigation";
import BottomNavigation from "@/components/BottomNavigation";
import MatchToPlayTab from "@/components/MatchToPlayTab";
import CommunityFeedTab from "@/components/CommunityFeedTab";
import MapViewTab from "@/components/MapViewTab";
import AdoptionTab from "@/components/AdoptionTab";
import ExploreTab from "@/components/ExploreTab";
import LostPetAlert from "@/components/LostPetAlert";
import LostPetAlertModal from "@/components/LostPetAlertModal";
import NotificationsPanel from "@/components/NotificationsPanel";
import ArgentinaMap from "@/components/ArgentinaMap";

export default function Home() {
  const [location, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<TabType>("play");
  const [lostPetModalOpen, setLostPetModalOpen] = useState(false);
  const [notificationsPanelOpen, setNotificationsPanelOpen] = useState(false);
  const [adoptionFilter, setAdoptionFilter] = useState<string>("all");
  const [selectedMapMarker, setSelectedMapMarker] = useState<MapMarker | null>(null);
  
  // Auth and pets hooks
  const { currentUser, userPets } = useAuth();
  const { pets, petsForAdoption, likePet, passPet, likeAdoptionPet, contactOwner, reportLostPet } = usePets();
  
  // Fetch active lost pet alerts
  const { data: lostPetAlert } = useQuery({
    queryKey: ['/api/alerts/active'],
    retry: false,
  });
  
  // Fetch community posts
  const { data: posts = [] } = useQuery({
    queryKey: ['/api/posts'],
    retry: false,
  });
  
  // Fetch stories
  const { data: stories = [] } = useQuery({
    queryKey: ['/api/stories'],
    retry: false,
  });
  
  // Fetch map markers
  const { data: mapMarkers = [] } = useQuery({
    queryKey: ['/api/map/markers'],
    retry: false,
  });
  
  // Fetch notifications (only when user is logged in)
  const { data: notifications = [] } = useQuery({
    queryKey: ['/api/notifications'],
    enabled: !!currentUser,
    retry: false,
  });
  
  // Fetch events and places for explore tab
  const { data: events = [] } = useQuery({
    queryKey: ['/api/events'],
    retry: false,
  });
  
  const { data: places = [] } = useQuery({
    queryKey: ['/api/places'],
    retry: false,
  });
  
  // Mutations
  const likeMutation = useMutation({
    mutationFn: async (postId: number) => {
      return apiRequest(`/api/posts/${postId}/like`, {
        method: 'POST'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
    }
  });
  
  const commentMutation = useMutation({
    mutationFn: async ({ postId, content }: { postId: number, content: string }) => {
      return apiRequest(`/api/posts/${postId}/comment`, {
        method: 'POST',
        data: { content }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
    }
  });
  
  const bookmarkEventMutation = useMutation({
    mutationFn: async (eventId: number) => {
      return apiRequest(`/api/events/${eventId}/bookmark`, {
        method: 'POST'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/events'] });
      queryClient.invalidateQueries({ queryKey: ['/api/user/bookmarks'] });
    }
  });
  
  const bookmarkPlaceMutation = useMutation({
    mutationFn: async (placeId: number) => {
      return apiRequest(`/api/places/${placeId}/bookmark`, {
        method: 'POST'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/places'] });
      queryClient.invalidateQueries({ queryKey: ['/api/user/bookmarks'] });
    }
  });
  
  // Event handlers
  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
  };
  
  const handlePostLike = (postId: number) => {
    if (!currentUser) {
      setLocation("/login");
      return;
    }
    likeMutation.mutate(postId);
  };
  
  const handlePostComment = (postId: number, comment: string) => {
    if (!currentUser) {
      setLocation("/login");
      return;
    }
    commentMutation.mutate({ postId, comment });
  };
  
  const handleAdoptionPetLike = (petId: number) => {
    if (!currentUser) {
      setLocation("/login");
      return;
    }
    likeAdoptionPet(petId);
  };
  
  const handleContactOwner = (petId: number) => {
    if (!currentUser) {
      setLocation("/login");
      return;
    }
    contactOwner(petId);
  };
  
  const handlePetLike = (petId: number) => {
    if (!currentUser) {
      setLocation("/login");
      return;
    }
    
    if (!userPets || userPets.length === 0) {
      setLocation("/add-pet");
      return;
    }
    
    likePet(petId);
  };
  
  const handlePetPass = (petId: number) => {
    if (!currentUser) {
      setLocation("/login");
      return;
    }
    passPet(petId);
  };
  
  const handleCreatePost = () => {
    if (!currentUser) {
      setLocation("/login");
      return;
    }
    // Here you would open a modal to create a post
    alert("Próximamente: Crear publicación");
  };
  
  const handleAddStory = () => {
    if (!currentUser) {
      setLocation("/login");
      return;
    }
    // Here you would open a modal to add a story
    alert("Próximamente: Añadir historia");
  };
  
  const handleViewStory = (storyId: number) => {
    // Here you would open a story viewer
    alert(`Ver historia ${storyId}`);
  };
  
  const handleFilterChange = (filter: string) => {
    setAdoptionFilter(filter);
  };
  
  const handleViewAlert = () => {
    if (lostPetAlert) {
      // Navigate to map tab and focus on lost pet location
      setActiveTab("map");
      // Additional logic to focus on pet
    }
  };
  
  const handleMarkerSelect = (marker: MapMarker) => {
    setSelectedMapMarker(marker);
  };
  
  const handleGetDirections = (marker: MapMarker) => {
    // Open Google Maps directions
    const url = `https://www.google.com/maps/dir/?api=1&destination=${marker.lat},${marker.lng}`;
    window.open(url, '_blank');
  };
  
  const handleBookmarkEvent = (eventId: number) => {
    if (!currentUser) {
      setLocation("/login");
      return;
    }
    bookmarkEventMutation.mutate(eventId);
  };
  
  const handleBookmarkPlace = (placeId: number) => {
    if (!currentUser) {
      setLocation("/login");
      return;
    }
    bookmarkPlaceMutation.mutate(placeId);
  };
  
  const handleLostPetSubmit = (data: {
    petId: number;
    lastSeenLocation: string;
    lastSeenDateTime: string;
    description: string;
    photos: FileList | null;
  }) => {
    reportLostPet({
      ...data,
      photos: data.photos ? Array.from(data.photos).map(file => URL.createObjectURL(file)) : []
    });
    setLostPetModalOpen(false);
  };
  
  // Check for unread notifications
  const hasUnreadNotifications = notifications.some((notification: any) => !notification.isRead);
  
  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Top Navigation */}
      <TopNavigation 
        currentUser={currentUser}
        onNotificationClick={() => setNotificationsPanelOpen(true)}
        hasNotifications={hasUnreadNotifications}
      />
      
      {/* Tab Navigation */}
      <TabNavigation 
        activeTab={activeTab}
        onTabChange={handleTabChange}
      />
      
      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-16">
        {/* Alert for lost pets */}
        {lostPetAlert && (
          <LostPetAlert 
            alert={lostPetAlert as AlertProps} 
            onView={handleViewAlert} 
          />
        )}
        
        {/* Tab Content */}
        <div className="px-4 py-2">
          {/* Match to Play Tab */}
          {activeTab === "play" && (
            <MatchToPlayTab 
              pets={pets || []}
              userPet={userPets && userPets.length > 0 ? userPets[0] : null}
              onSwipeLeft={handlePetPass}
              onSwipeRight={handlePetLike}
              onFilterClick={() => {}}
              onLocationClick={() => {}}
            />
          )}
          
          {/* Community Feed Tab */}
          {activeTab === "feed" && (
            <CommunityFeedTab 
              posts={posts}
              stories={stories}
              currentUser={currentUser}
              currentPet={userPets && userPets.length > 0 ? userPets[0] : null}
              onLike={handlePostLike}
              onComment={handlePostComment}
              onAddStory={handleAddStory}
              onViewStory={handleViewStory}
              onCreatePost={handleCreatePost}
              onShare={() => {}}
            />
          )}
          
          {/* Map View Tab */}
          {activeTab === "map" && (
            <div className="h-full -mx-4 -mt-2">
              <ArgentinaMap onMarkerSelect={handleMarkerSelect} />
            </div>
          )}
          
          {/* Adoption Tab */}
          {activeTab === "adoption" && (
            <AdoptionTab 
              petsForAdoption={petsForAdoption || []}
              onContactOwner={handleContactOwner}
              onFilterChange={handleFilterChange}
              onPetLike={handleAdoptionPetLike}
              currentFilter={adoptionFilter}
            />
          )}
          
          {/* Explore Tab */}
          {activeTab === "explore" && (
            <ExploreTab 
              events={events}
              places={places}
              onBookmarkEvent={handleBookmarkEvent}
              onBookmarkPlace={handleBookmarkPlace}
              onInterestedInEvent={() => {}}
              onViewPlace={() => {}}
              onSearchChange={() => {}}
              onViewAllEvents={() => {}}
              onViewAllPlaces={() => {}}
            />
          )}
        </div>
      </main>
      
      {/* Bottom Navigation */}
      <BottomNavigation 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onCreatePost={handleCreatePost}
        onProfileClick={() => setLocation("/profile")}
      />
      
      {/* Lost Pet Alert Modal */}
      <LostPetAlertModal 
        isOpen={lostPetModalOpen}
        onClose={() => setLostPetModalOpen(false)}
        onSubmit={handleLostPetSubmit}
        userPets={userPets || []}
      />
      
      {/* Notifications Panel */}
      <NotificationsPanel 
        isOpen={notificationsPanelOpen}
        onClose={() => setNotificationsPanelOpen(false)}
      />
    </div>
  );
}