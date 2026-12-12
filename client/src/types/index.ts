export type TabType = 'play' | 'feed' | 'map' | 'adoption' | 'explore';

export type User = {
  id: number;
  username: string;
  avatarUrl: string;
  email?: string;
  location?: string;
  bio?: string;
  createdAt?: Date;
};

export type Pet = {
  id: number;
  name: string;
  breed: string;
  age: number;
  description: string;
  imageUrl: string;
  personality?: string;
  distance?: number;
  location?: string;
  tags?: string[];
  interests?: string[];
  ownerId: number;
  verified?: boolean;
  createdAt?: Date;
};

export type AdoptionPet = {
  id: number;
  name: string;
  breed: string;
  age: number;
  description: string;
  imageUrl: string;
  personality?: string;
  ownerName: string;
  ownerContact: string;
  location: string;
  vaccinated: boolean;
  spayedNeutered: boolean;
  fee?: number;
  requirements?: string;
  adoptionStatus: 'available' | 'pending' | 'adopted';
  createdAt: Date;
};

export type AlertProps = {
  id: number;
  petName: string;
  petImageUrl: string;
  lastSeenLocation: string;
  lastSeenTime: string;
  description: string;
  contactInfo: string;
  createdAt: Date;
};

export type Post = {
  id: number;
  userId: number;
  userName: string;
  userAvatar: string;
  petId?: number;
  petName?: string;
  petImage?: string;
  content: string;
  imageUrl?: string;
  likes: number;
  comments: number;
  createdAt: Date;
  userLiked?: boolean;
};

export type Story = {
  id: number;
  userId: number;
  userName: string;
  userAvatar: string;
  petId?: number;
  petName?: string;
  imageUrl: string;
  createdAt: Date;
  expireAt: Date;
};

export type Comment = {
  id: number;
  postId: number;
  userId: number;
  userName: string;
  userAvatar: string;
  content: string;
  createdAt: Date;
};

export type PetEvent = {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  date: Date;
  time: string;
  location: string;
  organizer: string;
  attendees: number;
  price?: number;
  isUserBookmarked?: boolean;
};

export type PetPlace = {
  id: number;
  name: string;
  description: string;
  imageUrl: string;
  address: string;
  rating: number;
  reviewCount: number;
  openingHours?: string[];
  category: string;
  isPetFriendly: boolean;
  amenities?: string[];
  isUserBookmarked?: boolean;
  lat: number;
  lng: number;
};

export type MapMarker = {
  id: number;
  type: 'pet' | 'service' | 'lost' | 'park';
  lat: number;
  lng: number;
  data: any;
};

export type Conversation = {
  id: number;
  userId: number;
  otherUserId: number;
  otherUserName: string;
  otherUserAvatar: string;
  lastMessage: string;
  unreadCount: number;
  lastMessageTime: Date;
};

export type Message = {
  id: number;
  senderId: number;
  receiverId: number;
  content: string;
  isRead: boolean;
  createdAt: Date;
  senderName?: string;
  senderAvatar?: string;
};

export type Notification = {
  id: number;
  userId: number;
  type: 'message' | 'match' | 'like' | 'comment' | 'alert';
  content: string;
  relatedId: number | null;
  isRead: boolean;
  createdAt: Date;
};