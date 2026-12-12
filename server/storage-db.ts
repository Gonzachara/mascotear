import { IStorage } from './storage';
import { 
  users, type User, type InsertUser,
  pets, type Pet, type InsertPet,
  adoptionPets, type AdoptionPet, type InsertAdoptionPet,
  lostPetAlerts, type LostPetAlert, type InsertLostPetAlert,
  matches, type Match, type InsertMatch,
  posts, type Post, type InsertPost,
  comments, type Comment, type InsertComment,
  likes, type Like, type InsertLike,
  stories, type Story, type InsertStory,
  places, type Place, type InsertPlace,
  events, type Event, type InsertEvent,
  bookmarks, type Bookmark, type InsertBookmark,
  messages, type Message, type InsertMessage,
  notifications, type Notification, type InsertNotification
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, desc, isNull, sql, gt } from "drizzle-orm";
import bcrypt from "bcryptjs";

export class DatabaseStorage implements IStorage {
  // === User operations ===
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }
  
  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: InsertUser): Promise<User> {
    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    
    const [user] = await db.insert(users)
      .values({
        ...userData,
        password: hashedPassword
      })
      .returning();
    
    return user;
  }
  
  async authenticateUser(username: string, password: string): Promise<User | null> {
    const user = await this.getUserByUsername(username);
    
    if (!user) {
      return null;
    }
    
    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
      return null;
    }
    
    return user;
  }

  // === Pet operations ===
  async getPets(): Promise<Pet[]> {
    return db.select().from(pets);
  }

  async getPet(id: number): Promise<Pet | undefined> {
    const [pet] = await db.select().from(pets).where(eq(pets.id, id));
    return pet;
  }

  async getUserPets(userId: number): Promise<Pet[]> {
    return db.select().from(pets).where(eq(pets.ownerId, userId));
  }

  async createPet(petData: InsertPet): Promise<Pet> {
    const [pet] = await db.insert(pets)
      .values(petData)
      .returning();
    
    return pet;
  }

  // === Adoption operations ===
  async getPetsForAdoption(): Promise<any[]> {
    return db.select().from(adoptionPets);
  }

  async createAdoptionPet(adoptionPetData: InsertAdoptionPet): Promise<AdoptionPet> {
    const [adoptionPet] = await db.insert(adoptionPets)
      .values(adoptionPetData)
      .returning();
    
    return adoptionPet;
  }

  async contactOwnerForAdoption(userId: number, petId: number): Promise<any> {
    // In real application, we'd create a contact request and notification
    // For now, we'll create a notification for the pet owner
    const [adoptionPet] = await db.select()
      .from(adoptionPets)
      .where(eq(adoptionPets.id, petId));
    
    if (!adoptionPet) {
      throw new Error("Mascota para adopción no encontrada");
    }
    
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    
    // Create notification for the pet owner (in real app, ownerId would be a column in adoptionPets)
    const [notification] = await db.insert(notifications)
      .values({
        userId: adoptionPet.ownerId,
        type: "adoption_request",
        content: `${user.username} está interesado en adoptar a ${adoptionPet.name}`,
        relatedId: petId,
        isRead: false
      })
      .returning();
    
    return {
      success: true,
      message: "Solicitud de contacto enviada",
      notificationId: notification.id
    };
  }

  // === Match operations ===
  async createMatch(matchData: InsertMatch): Promise<Match> {
    const [match] = await db.insert(matches)
      .values(matchData)
      .returning();
    
    // Create notifications for both pet owners
    const pet1 = await this.getPet(matchData.pet1Id);
    const pet2 = await this.getPet(matchData.pet2Id);
    
    if (pet1 && pet2) {
      // Notification for pet1 owner
      await db.insert(notifications)
        .values({
          userId: pet1.ownerId,
          type: "match",
          content: `¡${pet1.name} ha hecho match con ${pet2.name}!`,
          relatedId: match.id,
          isRead: false
        });
      
      // Notification for pet2 owner
      await db.insert(notifications)
        .values({
          userId: pet2.ownerId,
          type: "match",
          content: `¡${pet2.name} ha hecho match con ${pet1.name}!`,
          relatedId: match.id,
          isRead: false
        });
    }
    
    return match;
  }

  async checkMatch(pet1Id: number, pet2Id: number): Promise<boolean> {
    const [match] = await db.select()
      .from(matches)
      .where(
        or(
          and(
            eq(matches.pet1Id, pet1Id),
            eq(matches.pet2Id, pet2Id)
          ),
          and(
            eq(matches.pet1Id, pet2Id),
            eq(matches.pet2Id, pet1Id)
          )
        )
      );
    
    return !!match;
  }

  async passPet(userId: number, petId: number): Promise<void> {
    // In a real app, we'd store "passes" to avoid showing the same pets
    // For simplicity, we'll just do nothing
  }

  // === Lost pet alerts ===
  async createLostPetAlert(alertData: InsertLostPetAlert): Promise<LostPetAlert> {
    const [alert] = await db.insert(lostPetAlerts)
      .values(alertData)
      .returning();
    
    return alert;
  }

  async getActiveLostPetAlert(): Promise<any | null> {
    const now = new Date();
    
    const [alert] = await db.select()
      .from(lostPetAlerts)
      .where(eq(lostPetAlerts.active, true))
      .orderBy(desc(lostPetAlerts.createdAt))
      .limit(1);
    
    if (!alert) {
      return null;
    }
    
    // Get pet and user info for the alert
    const [pet] = alert.petId ? await db.select().from(pets).where(eq(pets.id, alert.petId)) : [null];
    const [user] = await db.select().from(users).where(eq(users.id, alert.reporterId));
    
    return {
      ...alert,
      petName: pet ? pet.name : "Mascota sin identificar",
      petImageUrl: pet ? pet.imageUrl : alert.imageUrl,
      contactInfo: user ? user.username : "Usuario desconocido"
    };
  }

  // === Post operations ===
  async getPosts(): Promise<any[]> {
    const postsData = await db.select().from(posts).orderBy(desc(posts.createdAt));
    
    // Get user info for each post
    const enrichedPosts = await Promise.all(
      postsData.map(async (post) => {
        const [user] = await db.select().from(users).where(eq(users.id, post.userId));
        
        // Get pet info if this post is associated with a pet
        let pet = null;
        if (post.petId) {
          const [petData] = await db.select().from(pets).where(eq(pets.id, post.petId));
          pet = petData;
        }
        
        // Get comment count
        const commentsCount = await db.select({ count: sql<number>`count(*)` })
          .from(comments)
          .where(eq(comments.postId, post.id));
        
        // Get like count
        const likesCount = await db.select({ count: sql<number>`count(*)` })
          .from(likes)
          .where(and(eq(likes.postId, post.id), isNull(likes.petId)));
        
        return {
          ...post,
          userName: user ? user.username : "Usuario desconocido",
          userAvatar: user ? user.avatarUrl : null,
          petName: pet ? pet.name : null,
          petImage: pet ? pet.imageUrl : null,
          comments: commentsCount[0].count,
          likes: likesCount[0].count,
          userLiked: false // This would be updated based on current user
        };
      })
    );
    
    return enrichedPosts;
  }

  async getPost(id: number): Promise<Post | undefined> {
    const [post] = await db.select().from(posts).where(eq(posts.id, id));
    return post;
  }

  async createPost(postData: InsertPost): Promise<Post> {
    const [post] = await db.insert(posts)
      .values(postData)
      .returning();
    
    return post;
  }

  // === Comment operations ===
  async getComments(postId: number): Promise<Comment[]> {
    return db.select()
      .from(comments)
      .where(eq(comments.postId, postId))
      .orderBy(comments.createdAt);
  }

  async createComment(commentData: InsertComment): Promise<Comment> {
    const [comment] = await db.insert(comments)
      .values(commentData)
      .returning();
    
    // Create notification for post owner
    const [post] = await db.select().from(posts).where(eq(posts.id, commentData.postId));
    const [user] = await db.select().from(users).where(eq(users.id, commentData.userId));
    
    if (post && post.userId !== commentData.userId) {
      await db.insert(notifications)
        .values({
          userId: post.userId,
          type: "comment",
          content: `${user.username} ha comentado en tu publicación`,
          relatedId: commentData.postId,
          isRead: false
        });
    }
    
    return comment;
  }

  // === Like operations ===
  async createLike(userId: number, postId: number | null, petId: number | null): Promise<Like> {
    // Check if like already exists
    const [existingLike] = await db.select()
      .from(likes)
      .where(
        and(
          eq(likes.userId, userId),
          postId ? eq(likes.postId, postId) : isNull(likes.postId),
          petId ? eq(likes.petId, petId) : isNull(likes.petId)
        )
      );
    
    if (existingLike) {
      return existingLike;
    }
    
    const [like] = await db.insert(likes)
      .values({
        userId,
        postId,
        petId
      })
      .returning();
    
    // Create notification for content owner
    if (postId) {
      const [post] = await db.select().from(posts).where(eq(posts.id, postId));
      const [user] = await db.select().from(users).where(eq(users.id, userId));
      
      if (post && post.userId !== userId) {
        await db.insert(notifications)
          .values({
            userId: post.userId,
            type: "like",
            content: `A ${user.username} le gusta tu publicación`,
            relatedId: postId,
            isRead: false
          });
      }
    } else if (petId) {
      const [pet] = await db.select().from(pets).where(eq(pets.id, petId));
      const [user] = await db.select().from(users).where(eq(users.id, userId));
      
      if (pet && pet.ownerId !== userId) {
        await db.insert(notifications)
          .values({
            userId: pet.ownerId,
            type: "like",
            content: `A ${user.username} le gusta ${pet.name}`,
            relatedId: petId,
            isRead: false
          });
      }
    }
    
    return like;
  }

  // === Story operations ===
  async getStories(): Promise<any[]> {
    const now = new Date();
    
    const storiesData = await db.select()
      .from(stories)
      .where(gt(stories.expireAt, now))
      .orderBy(desc(stories.createdAt));
    
    // Get user info for each story
    const enrichedStories = await Promise.all(
      storiesData.map(async (story) => {
        const [user] = await db.select().from(users).where(eq(users.id, story.userId));
        
        // Get pet info if this story is associated with a pet
        let pet = null;
        if (story.petId) {
          const [petData] = await db.select().from(pets).where(eq(pets.id, story.petId));
          pet = petData;
        }
        
        return {
          ...story,
          userName: user ? user.username : "Usuario desconocido",
          userAvatar: user ? user.avatarUrl : null,
          petName: pet ? pet.name : null
        };
      })
    );
    
    return enrichedStories;
  }

  async createStory(storyData: InsertStory): Promise<Story> {
    const [story] = await db.insert(stories)
      .values(storyData)
      .returning();
    
    return story;
  }

  // === Map operations ===
  async getMapMarkers(): Promise<any[]> {
    const markers = [];
    
    // Add pets as markers
    const petsData = await db.select().from(pets);
    for (const pet of petsData) {
      if (pet.location) {
        // In a real app, location would be stored as lat/lng
        // For demo purposes, we'll generate random coordinates in Argentina
        const lat = -34.603722 + (Math.random() - 0.5) * 0.1;
        const lng = -58.381592 + (Math.random() - 0.5) * 0.1;
        
        markers.push({
          id: pet.id,
          type: 'pet',
          lat,
          lng,
          data: pet
        });
      }
    }
    
    // Add pet services and parks as markers (in real app, these would be from database)
    markers.push({
      id: 1000,
      type: 'service',
      lat: -34.606349,
      lng: -58.432952,
      data: {
        name: 'Hospital Veterinario Buenos Aires',
        description: 'Atención 24 horas',
        rating: 4.8
      }
    });
    
    markers.push({
      id: 1001,
      type: 'park',
      lat: -34.575722,
      lng: -58.412133,
      data: {
        name: 'Parque para Perros Palermo',
        description: 'Área cercada donde los perros pueden jugar sin correa',
        amenities: ['Agua potable', 'Juegos', 'Sombra']
      }
    });
    
    // Add active lost pet alert as marker
    const lostPetAlert = await this.getActiveLostPetAlert();
    if (lostPetAlert) {
      // In real app, we'd use the last seen location coordinates
      markers.push({
        id: 2000,
        type: 'lost',
        lat: -34.595888,
        lng: -58.438648,
        data: lostPetAlert
      });
    }
    
    return markers;
  }

  // === Place operations ===
  async getPlaces(): Promise<any[]> {
    return db.select().from(places);
  }

  // === Event operations ===
  async getEvents(): Promise<any[]> {
    return db.select().from(events);
  }

  // === Bookmark operations ===
  async createBookmark(userId: number, placeId: number | null, eventId: number | null): Promise<Bookmark> {
    // Check if bookmark already exists
    const [existingBookmark] = await db.select()
      .from(bookmarks)
      .where(
        and(
          eq(bookmarks.userId, userId),
          placeId ? eq(bookmarks.placeId, placeId) : isNull(bookmarks.placeId),
          eventId ? eq(bookmarks.eventId, eventId) : isNull(bookmarks.eventId)
        )
      );
    
    if (existingBookmark) {
      return existingBookmark;
    }
    
    const [bookmark] = await db.insert(bookmarks)
      .values({
        userId,
        placeId,
        eventId
      })
      .returning();
    
    return bookmark;
  }

  async getUserBookmarks(userId: number): Promise<any[]> {
    const bookmarksData = await db.select()
      .from(bookmarks)
      .where(eq(bookmarks.userId, userId));
    
    const result = [];
    
    for (const bookmark of bookmarksData) {
      if (bookmark.placeId) {
        const [place] = await db.select().from(places).where(eq(places.id, bookmark.placeId));
        if (place) {
          result.push({
            ...place,
            id: bookmark.id, // Use bookmark ID so we can identify it
            type: 'place',
            bookmarkedAt: bookmark.createdAt
          });
        }
      } else if (bookmark.eventId) {
        const [event] = await db.select().from(events).where(eq(events.id, bookmark.eventId));
        if (event) {
          result.push({
            ...event,
            id: bookmark.id, // Use bookmark ID so we can identify it
            type: 'event',
            bookmarkedAt: bookmark.createdAt
          });
        }
      }
    }
    
    return result.sort((a, b) => new Date(b.bookmarkedAt).getTime() - new Date(a.bookmarkedAt).getTime());
  }

  // === Messaging operations ===
  async createMessage(senderId: number, receiverId: number, content: string): Promise<Message> {
    const [message] = await db.insert(messages)
      .values({
        senderId,
        receiverId,
        content,
        isRead: false
      })
      .returning();
    
    // Create a notification for the receiver
    const [sender] = await db.select().from(users).where(eq(users.id, senderId));
    if (sender) {
      await db.insert(notifications)
        .values({
          userId: receiverId,
          type: "message",
          content: `Nuevo mensaje de ${sender.username}`,
          relatedId: message.id,
          isRead: false
        });
    }
    
    return message;
  }

  async getUserConversations(userId: number): Promise<any[]> {
    // Get all messages where this user is sender or receiver
    const userMessages = await db.select()
      .from(messages)
      .where(or(eq(messages.senderId, userId), eq(messages.receiverId, userId)))
      .orderBy(desc(messages.createdAt));
    
    // Get unique conversation partners
    const conversationPartners = new Map<number, {
      lastMessage: Message,
      unreadCount: number
    }>();
    
    for (const message of userMessages) {
      const partnerId = message.senderId === userId ? message.receiverId : message.senderId;
      
      if (!conversationPartners.has(partnerId)) {
        conversationPartners.set(partnerId, {
          lastMessage: message,
          unreadCount: (message.receiverId === userId && !message.isRead) ? 1 : 0
        });
      } else if (message.receiverId === userId && !message.isRead) {
        const current = conversationPartners.get(partnerId)!;
        current.unreadCount += 1;
        conversationPartners.set(partnerId, current);
      }
    }
    
    // Build conversations with user details
    const conversations = [];
    
    for (const [partnerId, data] of conversationPartners.entries()) {
      const [partner] = await db.select().from(users).where(eq(users.id, partnerId));
      
      if (partner) {
        conversations.push({
          id: data.lastMessage.id, // Use last message ID as the conversation ID
          userId: userId,
          otherUserId: partnerId,
          otherUserName: partner.username,
          otherUserAvatar: partner.avatarUrl || '',
          lastMessage: data.lastMessage.content,
          unreadCount: data.unreadCount,
          lastMessageTime: data.lastMessage.createdAt
        });
      }
    }
    
    return conversations.sort((a, b) => new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime());
  }

  async getConversationMessages(conversationId: number): Promise<Message[]> {
    // For our implementation, conversationId is actually just a message ID
    const [targetMessage] = await db.select().from(messages).where(eq(messages.id, conversationId));
    
    if (!targetMessage) {
      return [];
    }
    
    const userId1 = targetMessage.senderId;
    const userId2 = targetMessage.receiverId;
    
    // Get all messages between these two users
    return db.select()
      .from(messages)
      .where(
        or(
          and(
            eq(messages.senderId, userId1),
            eq(messages.receiverId, userId2)
          ),
          and(
            eq(messages.senderId, userId2),
            eq(messages.receiverId, userId1)
          )
        )
      )
      .orderBy(messages.createdAt);
  }

  // === Notification operations ===
  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db.insert(notifications)
      .values(notification)
      .returning();
    
    return newNotification;
  }

  async getUserNotifications(userId: number): Promise<Notification[]> {
    return db.select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async markNotificationAsRead(notificationId: number): Promise<void> {
    await db.update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, notificationId));
  }
}