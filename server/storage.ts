import {
  users, pets, adoptionPets, lostPetAlerts, matches, posts, comments, likes, stories, places, events, bookmarks, messages, notifications,
  type User, type InsertUser, type Pet, type InsertPet, type AdoptionPet, type InsertAdoptionPet,
  type LostPetAlert, type InsertLostPetAlert, type Match, type InsertMatch, type Post, type InsertPost,
  type Comment, type InsertComment, type Like, type InsertLike, type Story, type InsertStory,
  type Place, type InsertPlace, type Event, type InsertEvent, type Bookmark, type InsertBookmark,
  type Message, type InsertMessage, type Notification, type InsertNotification, type Conversation
} from "@shared/schema";

// Interface for storage operations
export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  authenticateUser(username: string, password: string): Promise<User | null>;
  
  // Pet operations
  getPets(): Promise<Pet[]>;
  getPet(id: number): Promise<Pet | undefined>;
  getUserPets(userId: number): Promise<Pet[]>;
  createPet(pet: InsertPet): Promise<Pet>;
  
  // Adoption operations
  getPetsForAdoption(): Promise<any[]>;
  createAdoptionPet(adoptionPet: InsertAdoptionPet): Promise<AdoptionPet>;
  contactOwnerForAdoption(userId: number, petId: number): Promise<any>;
  
  // Match operations
  createMatch(match: InsertMatch): Promise<Match>;
  checkMatch(pet1Id: number, pet2Id: number): Promise<boolean>;
  passPet(userId: number, petId: number): Promise<void>;
  
  // Lost pet alerts
  createLostPetAlert(alert: InsertLostPetAlert): Promise<LostPetAlert>;
  getActiveLostPetAlert(): Promise<any | null>;
  
  // Post operations
  getPosts(): Promise<any[]>;
  getPost(id: number): Promise<Post | undefined>;
  createPost(post: InsertPost): Promise<Post>;
  
  // Comment operations
  getComments(postId: number): Promise<Comment[]>;
  createComment(comment: InsertComment): Promise<Comment>;
  
  // Like operations
  createLike(userId: number, postId: number | null, petId: number | null): Promise<Like>;
  
  // Story operations
  getStories(): Promise<any[]>;
  createStory(story: InsertStory): Promise<Story>;
  
  // Map operations
  getMapMarkers(): Promise<any[]>;
  
  // Place operations
  getPlaces(): Promise<any[]>;
  
  // Event operations
  getEvents(): Promise<any[]>;
  
  // Bookmark operations
  createBookmark(userId: number, placeId: number | null, eventId: number | null): Promise<Bookmark>;
  getUserBookmarks(userId: number): Promise<any[]>;
  
  // Messaging operations
  createMessage(senderId: number, receiverId: number, content: string): Promise<Message>;
  getUserConversations(userId: number): Promise<Conversation[]>;
  getConversationMessages(conversationId: number): Promise<Message[]>;
  
  // Notification operations
  createNotification(notification: InsertNotification): Promise<Notification>;
  getUserNotifications(userId: number): Promise<Notification[]>;
  markNotificationAsRead(notificationId: number): Promise<void>;
}

// In-memory storage implementation
export class MemStorage implements IStorage {
  private usersData: Map<number, User>;
  private petsData: Map<number, Pet>;
  private adoptionPetsData: Map<number, AdoptionPet>;
  private lostPetAlertsData: Map<number, LostPetAlert>;
  private matchesData: Map<number, Match>;
  private postsData: Map<number, Post>;
  private commentsData: Map<number, Comment>;
  private likesData: Map<number, Like>;
  private storiesData: Map<number, Story>;
  private placesData: Map<number, Place>;
  private eventsData: Map<number, Event>;
  private bookmarksData: Map<number, Bookmark>;
  private messagesData: Map<number, Message>;
  private notificationsData: Map<number, Notification>;
  
  private userIdCounter: number;
  private petIdCounter: number;
  private adoptionPetIdCounter: number;
  private lostPetAlertIdCounter: number;
  private matchIdCounter: number;
  private postIdCounter: number;
  private commentIdCounter: number;
  private likeIdCounter: number;
  private storyIdCounter: number;
  private placeIdCounter: number;
  private eventIdCounter: number;
  private bookmarkIdCounter: number;
  private messageIdCounter: number;
  private notificationIdCounter: number;
  
  constructor() {
    // Initialize maps
    this.usersData = new Map<number, User>();
    this.petsData = new Map<number, Pet>();
    this.adoptionPetsData = new Map<number, AdoptionPet>();
    this.lostPetAlertsData = new Map<number, LostPetAlert>();
    this.matchesData = new Map<number, Match>();
    this.postsData = new Map<number, Post>();
    this.commentsData = new Map<number, Comment>();
    this.likesData = new Map<number, Like>();
    this.storiesData = new Map<number, Story>();
    this.placesData = new Map<number, Place>();
    this.eventsData = new Map<number, Event>();
    this.bookmarksData = new Map<number, Bookmark>();
    this.messagesData = new Map<number, Message>();
    this.notificationsData = new Map<number, Notification>();
    
    // Initialize counters
    this.userIdCounter = 1;
    this.petIdCounter = 1;
    this.adoptionPetIdCounter = 1;
    this.lostPetAlertIdCounter = 1;
    this.matchIdCounter = 1;
    this.postIdCounter = 1;
    this.commentIdCounter = 1;
    this.likeIdCounter = 1;
    this.storyIdCounter = 1;
    this.placeIdCounter = 1;
    this.eventIdCounter = 1;
    this.bookmarkIdCounter = 1;
    this.messageIdCounter = 1;
    this.notificationIdCounter = 1;
    
    // Initialize with some default data for demonstration
    this.initializeData();
  }
  
  // Initialize some default data
  private initializeData() {
    // Create default user
    const defaultUser: User = {
      id: this.userIdCounter++,
      username: "carlos_rodriguez",
      password: "password123", // In a real app, this would be hashed
      email: "carlos@example.com",
      bio: "Amante de perros y actividades al aire libre",
      location: "Madrid",
      avatarUrl: "https://randomuser.me/api/portraits/men/1.jpg",
      createdAt: new Date()
    };
    this.usersData.set(defaultUser.id, defaultUser);
    
    // Create default pet
    const defaultPet: Pet = {
      id: this.petIdCounter++,
      name: "Max",
      breed: "Golden Retriever",
      age: 4,
      description: "Amigable y le encanta jugar con otros perros en el parque",
      imageUrl: "https://images.unsplash.com/photo-1583337130417-3346a1be7dee",
      personality: "Juguetón",
      verified: true,
      ownerId: defaultUser.id,
      location: "Parque del Retiro, Madrid",
      distance: 0,
      tags: ["Parque", "Pelota", "Social"],
      interests: [],
      createdAt: new Date()
    };
    this.petsData.set(defaultPet.id, defaultPet);
    
    // Sample pets for match to play
    const samplePets = [
      {
        id: this.petIdCounter++,
        name: "Luna",
        breed: "Border Collie",
        age: 2,
        description: "A Luna le encanta jugar con la pelota y correr en el parque. Es amigable con otros perros y busca compañeros de juego.",
        imageUrl: "https://images.unsplash.com/photo-1543466835-00a7907e9de1",
        personality: "Juguetón",
        verified: true,
        ownerId: 2,
        location: "Parque Central",
        distance: 1.3,
        tags: ["Parque", "Energético", "Social"],
        interests: ["1"],
        createdAt: new Date()
      },
      {
        id: this.petIdCounter++,
        name: "Rocky",
        breed: "Labrador",
        age: 3,
        description: "Perro tranquilo y amable. Le gusta nadar y jugar a buscar la pelota.",
        imageUrl: "https://images.unsplash.com/photo-1517849845537-4d257902454a",
        personality: "Tranquilo",
        verified: false,
        ownerId: 3,
        location: "Playa Canina",
        distance: 2.5,
        tags: ["Playa", "Agua", "Relajado"],
        interests: [],
        createdAt: new Date()
      },
      {
        id: this.petIdCounter++,
        name: "Nina",
        breed: "Mestizo",
        age: 2,
        description: "Nina es una perra rescatada muy dulce. Le gusta jugar con otros perros pequeños.",
        imageUrl: "https://images.unsplash.com/photo-1535930891776-0c2dfb7fda1a",
        personality: "Tímido",
        verified: false,
        ownerId: 4,
        location: "Parque para Perros",
        distance: 3.1,
        tags: ["Perros pequeños", "Tranquilo", "Paseos cortos"],
        interests: ["1"],
        createdAt: new Date()
      },
      {
        id: this.petIdCounter++,
        name: "Misha",
        breed: "Persa",
        age: 3,
        description: "Gato elegante y curioso. Prefiere ambientes tranquilos.",
        imageUrl: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba",
        personality: "Curioso",
        verified: true,
        ownerId: 5,
        location: "Café para Gatos",
        distance: 4.2,
        tags: ["Indoors", "Calmado", "Mimoso"],
        interests: [],
        createdAt: new Date()
      }
    ];
    
    for (const pet of samplePets) {
      this.petsData.set(pet.id, pet as Pet);
    }
    
    // Sample adoption pets
    const adoptionPet1: AdoptionPet = {
      id: this.adoptionPetIdCounter++,
      petId: 3, // Rocky
      adoptionType: "permanent",
      vaccinated: true,
      needsTreatment: false,
      createdAt: new Date()
    };
    
    const adoptionPet2: AdoptionPet = {
      id: this.adoptionPetIdCounter++,
      petId: 5, // Misha
      adoptionType: "permanent",
      vaccinated: true,
      needsTreatment: false,
      createdAt: new Date()
    };
    
    this.adoptionPetsData.set(adoptionPet1.id, adoptionPet1);
    this.adoptionPetsData.set(adoptionPet2.id, adoptionPet2);
    
    // Sample posts
    const samplePosts = [
      {
        id: this.postIdCounter++,
        userId: 2,
        petId: 2,
        content: "Luna disfrutando de la tarde en el parque. ¿Alguien quiere reunirse para una sesión de juego mañana a las 4pm?",
        imageUrl: "https://images.unsplash.com/photo-1530281700549-e82e7bf110d6",
        location: "Parque Central",
        tags: ["juego", "perros", "parque"],
        placeInfo: null,
        createdAt: new Date(Date.now() - 45 * 60000) // 45 minutes ago
      },
      {
        id: this.postIdCounter++,
        userId: 3,
        petId: 3,
        content: "¡Recomendación! La Clínica Veterinaria Dr. Martínez ofrece revisiones gratuitas este fin de semana. Milo acaba de tener su revisión anual y todo perfecto.",
        imageUrl: null,
        location: "Clínica Veterinaria",
        tags: ["Veterinario", "Descuento"],
        placeInfo: {
          name: "Clínica Veterinaria Dr. Martínez",
          address: "Calle Principal 123, Madrid"
        },
        createdAt: new Date(Date.now() - 120 * 60000) // 2 hours ago
      }
    ];
    
    for (const post of samplePosts) {
      this.postsData.set(post.id, post as Post);
    }
    
    // Sample comment
    const sampleComment: Comment = {
      id: this.commentIdCounter++,
      postId: 1,
      userId: 4,
      content: "¡Nos encantaría! Rocky necesita socializar más. ¿En qué área del parque?",
      createdAt: new Date(Date.now() - 30 * 60000) // 30 minutes ago
    };
    
    this.commentsData.set(sampleComment.id, sampleComment);
    
    // Sample stories
    const sampleStories = [
      {
        id: this.storyIdCounter++,
        userId: 2,
        petId: 2,
        imageUrl: "https://images.unsplash.com/photo-1517849845537-4d257902454a",
        expireAt: new Date(Date.now() + 24 * 60 * 60000), // 24 hours from now
        createdAt: new Date(Date.now() - 2 * 60 * 60000) // 2 hours ago
      },
      {
        id: this.storyIdCounter++,
        userId: 3,
        petId: 3,
        imageUrl: "https://images.unsplash.com/photo-1535930891776-0c2dfb7fda1a",
        expireAt: new Date(Date.now() + 24 * 60 * 60000), // 24 hours from now
        createdAt: new Date(Date.now() - 3 * 60 * 60000) // 3 hours ago
      }
    ];
    
    for (const story of sampleStories) {
      this.storiesData.set(story.id, story as Story);
    }
    
    // Sample places
    const samplePlaces = [
      {
        id: this.placeIdCounter++,
        name: "Café Patitas",
        description: "Café con áreas designadas para mascotas. Ofrecen agua y snacks para perros.",
        address: "C/ Gran Vía 21, Madrid",
        imageUrl: "https://images.unsplash.com/photo-1552566626-52f8b828add9",
        rating: 4.5,
        reviewCount: 126,
        lat: "40.4166",
        lng: "-3.7038",
        createdAt: new Date()
      },
      {
        id: this.placeIdCounter++,
        name: "Parque Canino Central",
        description: "Amplio parque con áreas cercadas, obstáculos y fuentes para perros.",
        address: "Av. de los Encinas, Barcelona",
        imageUrl: "https://images.unsplash.com/photo-1566847438217-76e82d383f84",
        rating: 5,
        reviewCount: 208,
        lat: "41.3851",
        lng: "2.1734",
        createdAt: new Date()
      },
      {
        id: this.placeIdCounter++,
        name: "Veterinaria 24h López",
        description: "Servicio veterinario las 24 horas. Atención de emergencias y consultas generales.",
        address: "C/ Valencia 123, Valencia",
        imageUrl: "https://images.unsplash.com/photo-1581262177000-8139a463e531",
        rating: 4,
        reviewCount: 87,
        lat: "39.4699",
        lng: "-0.3763",
        createdAt: new Date()
      }
    ];
    
    for (const place of samplePlaces) {
      this.placesData.set(place.id, place as Place);
    }
    
    // Sample events
    const sampleEvents = [
      {
        id: this.eventIdCounter++,
        title: "Festival Canino",
        description: "Un día completo de actividades, concursos y diversión para perros y sus dueños. ¡No te lo pierdas!",
        date: "23 de Mayo",
        time: "10:00 - 18:00",
        location: "Parque del Retiro, Madrid",
        imageUrl: "https://images.unsplash.com/photo-1558929996-da64ba858215",
        lat: "40.4153",
        lng: "-3.6845",
        createdAt: new Date()
      },
      {
        id: this.eventIdCounter++,
        title: "Carrera con Mascota",
        description: "Carrera de 5km para dueños y sus perros. Premios para los mejores tiempos y disfraces.",
        date: "5 de Junio",
        time: "9:00 - 12:00",
        location: "Paseo Marítimo, Barcelona",
        imageUrl: "https://images.unsplash.com/photo-1548199973-03cce0bbc87b",
        lat: "41.3797",
        lng: "2.1999",
        createdAt: new Date()
      }
    ];
    
    for (const event of sampleEvents) {
      this.eventsData.set(event.id, event as Event);
    }
    
    // Create a sample lost pet alert (not active by default)
    const lostPetAlert: LostPetAlert = {
      id: this.lostPetAlertIdCounter++,
      petId: 3,
      lastSeenLocation: "Parque Norte",
      lastSeenDateTime: "Hoy, 14:30",
      description: "Se perdió mientras jugaba con otros perros. Tiene collar azul con placa de identificación.",
      reporterId: 3,
      active: false,
      photos: ["https://images.unsplash.com/photo-1517849845537-4d257902454a"],
      createdAt: new Date(Date.now() - 3 * 60 * 60000) // 3 hours ago
    };
    
    this.lostPetAlertsData.set(lostPetAlert.id, lostPetAlert);
  }
  
  // === User operations ===
  async getUser(id: number): Promise<User | undefined> {
    return this.usersData.get(id);
  }
  
  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.usersData.values()).find(user => user.username === username);
  }
  
  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.usersData.values()).find(user => user.email === email);
  }
  
  async createUser(userData: InsertUser): Promise<User> {
    const id = this.userIdCounter++;
    const user: User = { 
      ...userData, 
      id, 
      createdAt: new Date(),
      avatarUrl: userData.avatarUrl || `https://randomuser.me/api/portraits/${Math.random() > 0.5 ? 'men' : 'women'}/${Math.floor(Math.random() * 100)}.jpg`
    };
    this.usersData.set(id, user);
    return user;
  }
  
  async authenticateUser(username: string, password: string): Promise<User | null> {
    const user = await this.getUserByUsername(username);
    if (!user || user.password !== password) {
      return null;
    }
    return user;
  }
  
  // === Pet operations ===
  async getPets(): Promise<Pet[]> {
    return Array.from(this.petsData.values());
  }
  
  async getPet(id: number): Promise<Pet | undefined> {
    return this.petsData.get(id);
  }
  
  async getUserPets(userId: number): Promise<Pet[]> {
    return Array.from(this.petsData.values()).filter(pet => pet.ownerId === userId);
  }
  
  async createPet(petData: InsertPet): Promise<Pet> {
    const id = this.petIdCounter++;
    const pet: Pet = { 
      ...petData, 
      id, 
      distance: 0,
      interests: [],
      createdAt: new Date() 
    };
    this.petsData.set(id, pet);
    return pet;
  }
  
  // === Adoption operations ===
  async getPetsForAdoption(): Promise<any[]> {
    const adoptionPets = Array.from(this.adoptionPetsData.values());
    const result = [];
    
    for (const adoptionPet of adoptionPets) {
      const pet = await this.getPet(adoptionPet.petId);
      if (pet) {
        const owner = await this.getUser(pet.ownerId);
        
        // Check if pet is liked by current user
        const isLiked = false; // This would be based on the current user
        
        result.push({
          id: pet.id,
          name: pet.name,
          breed: pet.breed,
          age: pet.age,
          description: pet.description,
          imageUrl: pet.imageUrl,
          ownerId: pet.ownerId,
          ownerName: owner?.username,
          location: pet.location || owner?.location,
          distance: pet.distance,
          adoptionType: adoptionPet.adoptionType,
          vaccinated: adoptionPet.vaccinated,
          needsTreatment: adoptionPet.needsTreatment,
          isLiked
        });
      }
    }
    
    return result;
  }
  
  async createAdoptionPet(adoptionPetData: InsertAdoptionPet): Promise<AdoptionPet> {
    const id = this.adoptionPetIdCounter++;
    const adoptionPet: AdoptionPet = { 
      ...adoptionPetData, 
      id, 
      createdAt: new Date() 
    };
    this.adoptionPetsData.set(id, adoptionPet);
    return adoptionPet;
  }
  
  async contactOwnerForAdoption(userId: number, petId: number): Promise<any> {
    // In a real app, this would create a chat or message between users
    const pet = await this.getPet(petId);
    if (!pet) {
      throw new Error("Mascota no encontrada");
    }
    
    const owner = await this.getUser(pet.ownerId);
    if (!owner) {
      throw new Error("Propietario no encontrado");
    }
    
    return {
      success: true,
      message: `Contacto establecido con ${owner.username}`,
      chatId: Math.floor(Math.random() * 1000) // Simulated chat ID
    };
  }
  
  // === Match operations ===
  async createMatch(matchData: InsertMatch): Promise<Match> {
    const id = this.matchIdCounter++;
    const match: Match = { 
      ...matchData, 
      id, 
      createdAt: new Date() 
    };
    this.matchesData.set(id, match);
    return match;
  }
  
  async checkMatch(pet1Id: number, pet2Id: number): Promise<boolean> {
    // Check if pet2 has liked pet1
    const pet2 = await this.getPet(pet2Id);
    if (!pet2) return false;
    
    return pet2.interests?.includes(pet1Id.toString()) || false;
  }
  
  async passPet(userId: number, petId: number): Promise<void> {
    // In a real app, this would record that the user passed on this pet
    // For now, we'll just do nothing
  }
  
  // === Lost pet alerts ===
  async createLostPetAlert(alertData: InsertLostPetAlert): Promise<LostPetAlert> {
    const id = this.lostPetAlertIdCounter++;
    const alert: LostPetAlert = { 
      ...alertData, 
      id, 
      active: true,
      createdAt: new Date() 
    };
    this.lostPetAlertsData.set(id, alert);
    return alert;
  }
  
  async getActiveLostPetAlert(): Promise<any | null> {
    const activeAlerts = Array.from(this.lostPetAlertsData.values()).filter(alert => alert.active);
    
    if (activeAlerts.length === 0) return null;
    
    const alert = activeAlerts[0];
    const pet = await this.getPet(alert.petId);
    
    if (!pet) return null;
    
    return {
      id: alert.id,
      petId: pet.id,
      petType: pet.breed.includes("Gato") ? "Gato" : "Perro",
      petName: pet.name,
      distance: 1.2, // This would be calculated based on user's location
      createdAt: alert.createdAt.toISOString()
    };
  }
  
  // === Post operations ===
  async getPosts(): Promise<any[]> {
    const posts = Array.from(this.postsData.values()).sort((a, b) => 
      b.createdAt.getTime() - a.createdAt.getTime()
    );
    
    const result = [];
    
    for (const post of posts) {
      const user = await this.getUser(post.userId);
      const pet = post.petId ? await this.getPet(post.petId) : null;
      
      // Get comments for this post
      const comments = await this.getComments(post.id);
      const formattedComments = [];
      
      for (const comment of comments) {
        const commentUser = await this.getUser(comment.userId);
        
        if (commentUser) {
          formattedComments.push({
            id: comment.id,
            userId: comment.userId,
            userName: `${commentUser.username}`,
            userImageUrl: commentUser.avatarUrl,
            content: comment.content,
            createdAt: this.formatTimeAgo(comment.createdAt)
          });
        }
      }
      
      // Check if post is liked by current user (would be based on current user session)
      const isLiked = false;
      
      // Count total likes for this post
      const likes = Array.from(this.likesData.values()).filter(like => like.postId === post.id).length;
      
      if (user) {
        result.push({
          id: post.id,
          userId: post.userId,
          userName: user.username,
          userImageUrl: user.avatarUrl,
          petId: post.petId,
          petName: pet?.name || "",
          content: post.content,
          imageUrl: post.imageUrl,
          location: post.location,
          timeAgo: this.formatTimeAgo(post.createdAt),
          likes,
          isLiked,
          comments: formattedComments,
          tags: post.tags,
          placeInfo: post.placeInfo
        });
      }
    }
    
    return result;
  }
  
  async getPost(id: number): Promise<Post | undefined> {
    return this.postsData.get(id);
  }
  
  async createPost(postData: InsertPost): Promise<Post> {
    const id = this.postIdCounter++;
    const post: Post = { 
      ...postData, 
      id, 
      createdAt: new Date() 
    };
    this.postsData.set(id, post);
    return post;
  }
  
  // === Comment operations ===
  async getComments(postId: number): Promise<Comment[]> {
    return Array.from(this.commentsData.values())
      .filter(comment => comment.postId === postId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }
  
  async createComment(commentData: InsertComment): Promise<Comment> {
    const id = this.commentIdCounter++;
    const comment: Comment = { 
      ...commentData, 
      id, 
      createdAt: new Date() 
    };
    this.commentsData.set(id, comment);
    return comment;
  }
  
  // === Like operations ===
  async createLike(userId: number, postId: number | null, petId: number | null): Promise<Like> {
    // Check if already liked
    const existingLike = Array.from(this.likesData.values()).find(
      like => like.userId === userId && 
      (postId ? like.postId === postId : true) && 
      (petId ? like.petId === petId : true)
    );
    
    if (existingLike) {
      // Remove the like (toggle)
      this.likesData.delete(existingLike.id);
      return existingLike;
    }
    
    // Create new like
    const id = this.likeIdCounter++;
    const like: Like = { 
      id, 
      userId, 
      postId, 
      petId, 
      createdAt: new Date() 
    };
    this.likesData.set(id, like);
    
    // If this is a pet like, update the pet's interests
    if (petId) {
      const userPets = await this.getUserPets(userId);
      if (userPets.length > 0) {
        const userPetId = userPets[0].id;
        const targetPet = await this.getPet(petId);
        
        if (targetPet) {
          if (!targetPet.interests) {
            targetPet.interests = [];
          }
          
          if (!targetPet.interests.includes(userPetId.toString())) {
            targetPet.interests.push(userPetId.toString());
            this.petsData.set(targetPet.id, targetPet);
          }
        }
      }
    }
    
    return like;
  }
  
  // === Story operations ===
  async getStories(): Promise<any[]> {
    // Get stories that haven't expired
    const activeStories = Array.from(this.storiesData.values())
      .filter(story => story.expireAt > new Date())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    
    const result = [];
    
    for (const story of activeStories) {
      const user = await this.getUser(story.userId);
      const pet = story.petId ? await this.getPet(story.petId) : null;
      
      if (user && pet) {
        // For demo purpose, stories are randomly viewed or not
        const viewed = Math.random() > 0.5;
        
        result.push({
          id: story.id,
          userId: story.userId,
          petId: story.petId,
          petName: pet.name,
          petImageUrl: pet.imageUrl,
          imageUrl: story.imageUrl,
          createdAt: story.createdAt.toISOString(),
          viewed
        });
      }
    }
    
    return result;
  }
  
  async createStory(storyData: InsertStory): Promise<Story> {
    const id = this.storyIdCounter++;
    const story: Story = { 
      ...storyData, 
      id, 
      createdAt: new Date() 
    };
    this.storiesData.set(id, story);
    return story;
  }
  
  // === Map operations ===
  async getMapMarkers(): Promise<any[]> {
    const result = [];
    
    // Add pets to map
    for (const pet of this.petsData.values()) {
      // Generate random coordinates near Madrid
      const lat = 40.416775 + (Math.random() - 0.5) * 0.05;
      const lng = -3.70379 + (Math.random() - 0.5) * 0.05;
      
      result.push({
        id: pet.id,
        type: "pet",
        lat,
        lng,
        data: {
          ...pet,
          lat,
          lng
        }
      });
    }
    
    // Add places to map
    for (const place of this.placesData.values()) {
      result.push({
        id: place.id,
        type: "service",
        lat: parseFloat(place.lat),
        lng: parseFloat(place.lng),
        data: place
      });
    }
    
    // Add active lost pet alerts to map
    const activeAlerts = Array.from(this.lostPetAlertsData.values()).filter(alert => alert.active);
    
    for (const alert of activeAlerts) {
      const pet = await this.getPet(alert.petId);
      if (pet) {
        // Generate random coordinates near Madrid
        const lat = 40.416775 + (Math.random() - 0.5) * 0.02;
        const lng = -3.70379 + (Math.random() - 0.5) * 0.02;
        
        result.push({
          id: alert.id,
          type: "lost",
          lat,
          lng,
          data: {
            ...pet,
            lastSeen: alert.lastSeenDateTime,
            reporterId: alert.reporterId,
            reportDate: alert.createdAt.toISOString(),
            lat,
            lng
          }
        });
      }
    }
    
    // Add dog parks
    const dogParks = [
      {
        id: 1,
        name: "Parque Canino Central",
        description: "Parque con área cercada para perros",
        address: "Parque del Retiro, Madrid",
        lat: 40.41811,
        lng: -3.68436,
        features: ["Cercado", "Bebederos", "Sombra"],
        imageUrl: "https://images.unsplash.com/photo-1566847438217-76e82d383f84"
      },
      {
        id: 2,
        name: "Zona Canina Norte",
        description: "Área para perros con obstáculos",
        address: "Parque Norte, Madrid",
        lat: 40.42584,
        lng: -3.69158,
        features: ["Obstáculos", "Agility", "Bancos"],
        imageUrl: "https://images.unsplash.com/photo-1548199973-03cce0bbc87b"
      }
    ];
    
    for (const park of dogParks) {
      result.push({
        id: park.id,
        type: "park",
        lat: park.lat,
        lng: park.lng,
        data: park
      });
    }
    
    return result;
  }
  
  // === Place operations ===
  async getPlaces(): Promise<any[]> {
    const places = Array.from(this.placesData.values());
    
    return places.map(place => ({
      ...place,
      // Check if place is bookmarked by current user (would be based on user session)
      isBookmarked: Math.random() > 0.8 // For demo purposes, randomly bookmarked
    }));
  }
  
  // === Event operations ===
  async getEvents(): Promise<any[]> {
    const events = Array.from(this.eventsData.values());
    
    return events.map(event => ({
      ...event,
      // Check if event is bookmarked by current user (would be based on user session)
      isBookmarked: Math.random() > 0.8 // For demo purposes, randomly bookmarked
    }));
  }
  
  // === Bookmark operations ===
  async createBookmark(userId: number, placeId: number | null, eventId: number | null): Promise<Bookmark> {
    // Check if already bookmarked
    const existingBookmark = Array.from(this.bookmarksData.values()).find(
      bookmark => bookmark.userId === userId && 
      (placeId ? bookmark.placeId === placeId : true) && 
      (eventId ? bookmark.eventId === eventId : true)
    );
    
    if (existingBookmark) {
      // Remove the bookmark (toggle)
      this.bookmarksData.delete(existingBookmark.id);
      return existingBookmark;
    }
    
    // Create new bookmark
    const id = this.bookmarkIdCounter++;
    const bookmark: Bookmark = { 
      id, 
      userId, 
      placeId, 
      eventId, 
      createdAt: new Date() 
    };
    this.bookmarksData.set(id, bookmark);
    return bookmark;
  }
  
  // Helper function to format time ago
  private formatTimeAgo(date: Date): string {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    
    let interval = Math.floor(seconds / 31536000);
    if (interval >= 1) {
      return interval + " año" + (interval > 1 ? "s" : "");
    }
    
    interval = Math.floor(seconds / 2592000);
    if (interval >= 1) {
      return interval + " mes" + (interval > 1 ? "es" : "");
    }
    
    interval = Math.floor(seconds / 86400);
    if (interval >= 1) {
      return interval + " día" + (interval > 1 ? "s" : "");
    }
    
    interval = Math.floor(seconds / 3600);
    if (interval >= 1) {
      return interval + "h";
    }
    
    interval = Math.floor(seconds / 60);
    if (interval >= 1) {
      return interval + " min";
    }
    
    return "Ahora";
  }
}

// Import the DatabaseStorage implementation
import { DatabaseStorage } from "./storage-db";

// Use the DatabaseStorage implementation backed by PostgreSQL
export const storage = new DatabaseStorage();
