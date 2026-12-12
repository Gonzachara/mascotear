import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPetSchema, insertLostPetAlertSchema, insertPostSchema, insertCommentSchema } from "@shared/schema";
import { ZodError } from "zod";
import { WebSocketServer, WebSocket } from "ws";

export async function registerRoutes(app: Express): Promise<Server> {
  // API prefix for all routes
  const API_PREFIX = "/api";

  // Error handler middleware
  const handleError = (err: any, res: Response) => {
    if (err instanceof ZodError) {
      return res.status(400).json({ message: "Datos no válidos", errors: err.errors });
    }
    console.error("Error:", err);
    res.status(500).json({ message: "Error interno del servidor" });
  };

  // === AUTH ROUTES ===
  // Login
  app.post(`${API_PREFIX}/auth/login`, async (req: Request, res: Response) => {
    try {
      const { username, password } = req.body;
      const user = await storage.authenticateUser(username, password);
      if (!user) {
        return res.status(401).json({ message: "Credenciales inválidas" });
      }
      req.session!.userId = user.id;
      res.json(user);
    } catch (err) {
      handleError(err, res);
    }
  });

  // Logout
  app.post(`${API_PREFIX}/auth/logout`, (req: Request, res: Response) => {
    req.session!.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Error al cerrar sesión" });
      }
      res.json({ message: "Sesión cerrada correctamente" });
    });
  });

  // Register
  app.post(`${API_PREFIX}/auth/register`, async (req: Request, res: Response) => {
    try {
      const user = await storage.createUser(req.body);
      req.session!.userId = user.id;
      res.status(201).json(user);
    } catch (err) {
      handleError(err, res);
    }
  });
  
  // Google Login
  app.post(`${API_PREFIX}/auth/google-login`, async (req: Request, res: Response) => {
    try {
      const { email, displayName, photoURL, uid } = req.body;
      
      if (!email || !uid) {
        return res.status(400).json({ message: "Información de Google insuficiente" });
      }
      
      // Intentar encontrar al usuario por email
      let user = await storage.getUserByEmail(email);
      
      // Si no existe, creamos uno nuevo con los datos de Google
      if (!user) {
        // Generar un nombre de usuario único basado en displayName o email
        const username = displayName ? 
          displayName.toLowerCase().replace(/\s+/g, '_') : 
          email.split('@')[0];
        
        // Generamos una contraseña aleatoria para usuarios de Google
        const randomPassword = Math.random().toString(36).slice(-10);
        
        user = await storage.createUser({
          username,
          email,
          password: randomPassword,
          avatarUrl: photoURL || null,
          createdAt: new Date(),
          updatedAt: new Date(),
          bio: null,
          location: null,
        });
      }
      
      // Iniciar sesión
      req.session!.userId = user.id;
      return res.json(user);
    } catch (err) {
      handleError(err, res);
    }
  });

  // === USER ROUTES ===
  // Get current user
  app.get(`${API_PREFIX}/user`, async (req: Request, res: Response) => {
    try {
      if (!req.session?.userId) {
        return res.status(401).json({ message: "No autenticado" });
      }
      const user = await storage.getUser(req.session.userId);
      if (!user) {
        return res.status(404).json({ message: "Usuario no encontrado" });
      }
      res.json(user);
    } catch (err) {
      handleError(err, res);
    }
  });

  // Get user's pets
  app.get(`${API_PREFIX}/user/pets`, async (req: Request, res: Response) => {
    try {
      if (!req.session?.userId) {
        return res.status(401).json({ message: "No autenticado" });
      }
      const pets = await storage.getUserPets(req.session.userId);
      res.json(pets);
    } catch (err) {
      handleError(err, res);
    }
  });

  // === PETS ROUTES ===
  // Get pets for match to play
  app.get(`${API_PREFIX}/pets`, async (req: Request, res: Response) => {
    try {
      const pets = await storage.getPets();
      res.json(pets);
    } catch (err) {
      handleError(err, res);
    }
  });

  // Create a pet
  app.post(`${API_PREFIX}/pets`, async (req: Request, res: Response) => {
    try {
      if (!req.session?.userId) {
        return res.status(401).json({ message: "No autenticado" });
      }
      
      const petData = insertPetSchema.parse({
        ...req.body,
        ownerId: req.session.userId
      });
      
      const pet = await storage.createPet(petData);
      res.status(201).json(pet);
    } catch (err) {
      handleError(err, res);
    }
  });

  // Like a pet (match feature)
  app.post(`${API_PREFIX}/pets/:id/like`, async (req: Request, res: Response) => {
    try {
      if (!req.session?.userId) {
        return res.status(401).json({ message: "No autenticado" });
      }
      
      const petId = parseInt(req.params.id);
      const userId = req.session.userId;
      
      // Get user's pet ID
      const userPets = await storage.getUserPets(userId);
      if (!userPets.length) {
        return res.status(400).json({ message: "No tienes mascotas registradas" });
      }
      
      const userPetId = userPets[0].id;
      await storage.createLike(userId, null, petId);
      
      // Check if it's a match
      const isMatch = await storage.checkMatch(userPetId, petId);
      
      res.json({ success: true, isMatch });
    } catch (err) {
      handleError(err, res);
    }
  });

  // Pass on a pet
  app.post(`${API_PREFIX}/pets/:id/pass`, async (req: Request, res: Response) => {
    try {
      if (!req.session?.userId) {
        return res.status(401).json({ message: "No autenticado" });
      }
      
      const petId = parseInt(req.params.id);
      const userId = req.session.userId;
      
      await storage.passPet(userId, petId);
      res.json({ success: true });
    } catch (err) {
      handleError(err, res);
    }
  });

  // === ADOPTION ROUTES ===
  // Get pets for adoption
  app.get(`${API_PREFIX}/pets/adoption`, async (req: Request, res: Response) => {
    try {
      const petsForAdoption = await storage.getPetsForAdoption();
      res.json(petsForAdoption);
    } catch (err) {
      handleError(err, res);
    }
  });

  // Like a pet for adoption
  app.post(`${API_PREFIX}/pets/adoption/:id/like`, async (req: Request, res: Response) => {
    try {
      if (!req.session?.userId) {
        return res.status(401).json({ message: "No autenticado" });
      }
      
      const petId = parseInt(req.params.id);
      const userId = req.session.userId;
      
      await storage.createLike(userId, null, petId);
      res.json({ success: true });
    } catch (err) {
      handleError(err, res);
    }
  });

  // Contact a pet owner for adoption
  app.post(`${API_PREFIX}/pets/adoption/:id/contact`, async (req: Request, res: Response) => {
    try {
      if (!req.session?.userId) {
        return res.status(401).json({ message: "No autenticado" });
      }
      
      const petId = parseInt(req.params.id);
      const userId = req.session.userId;
      
      const contactResult = await storage.contactOwnerForAdoption(userId, petId);
      res.json(contactResult);
    } catch (err) {
      handleError(err, res);
    }
  });

  // === LOST PET ALERTS ===
  // Report a lost pet
  app.post(`${API_PREFIX}/pets/lost`, async (req: Request, res: Response) => {
    try {
      if (!req.session?.userId) {
        return res.status(401).json({ message: "No autenticado" });
      }
      
      const alertData = insertLostPetAlertSchema.parse({
        ...req.body,
        reporterId: req.session.userId
      });
      
      const alert = await storage.createLostPetAlert(alertData);
      res.status(201).json(alert);
    } catch (err) {
      handleError(err, res);
    }
  });

  // Get active lost pet alerts nearby
  app.get(`${API_PREFIX}/alerts/active`, async (req: Request, res: Response) => {
    try {
      const alert = await storage.getActiveLostPetAlert();
      res.json(alert);
    } catch (err) {
      handleError(err, res);
    }
  });

  // === POSTS ROUTES ===
  // Get community posts
  app.get(`${API_PREFIX}/posts`, async (req: Request, res: Response) => {
    try {
      const posts = await storage.getPosts();
      res.json(posts);
    } catch (err) {
      handleError(err, res);
    }
  });

  // Create a post
  app.post(`${API_PREFIX}/posts`, async (req: Request, res: Response) => {
    try {
      if (!req.session?.userId) {
        return res.status(401).json({ message: "No autenticado" });
      }
      
      const postData = insertPostSchema.parse({
        ...req.body,
        userId: req.session.userId
      });
      
      const post = await storage.createPost(postData);
      res.status(201).json(post);
    } catch (err) {
      handleError(err, res);
    }
  });

  // Like a post
  app.post(`${API_PREFIX}/posts/:id/like`, async (req: Request, res: Response) => {
    try {
      if (!req.session?.userId) {
        return res.status(401).json({ message: "No autenticado" });
      }
      
      const postId = parseInt(req.params.id);
      const userId = req.session.userId;
      
      await storage.createLike(userId, postId, null);
      res.json({ success: true });
    } catch (err) {
      handleError(err, res);
    }
  });

  // Comment on a post
  app.post(`${API_PREFIX}/posts/:id/comment`, async (req: Request, res: Response) => {
    try {
      if (!req.session?.userId) {
        return res.status(401).json({ message: "No autenticado" });
      }
      
      const postId = parseInt(req.params.id);
      const userId = req.session.userId;
      
      const commentData = insertCommentSchema.parse({
        postId,
        userId,
        content: req.body.content
      });
      
      const comment = await storage.createComment(commentData);
      res.status(201).json(comment);
    } catch (err) {
      handleError(err, res);
    }
  });

  // === STORIES ROUTES ===
  // Get stories
  app.get(`${API_PREFIX}/stories`, async (req: Request, res: Response) => {
    try {
      const stories = await storage.getStories();
      res.json(stories);
    } catch (err) {
      handleError(err, res);
    }
  });

  // === MAP ROUTES ===
  // Get map markers
  app.get(`${API_PREFIX}/map/markers`, async (req: Request, res: Response) => {
    try {
      const markers = await storage.getMapMarkers();
      res.json(markers);
    } catch (err) {
      handleError(err, res);
    }
  });

  // === EVENTS ROUTES ===
  // Get events
  app.get(`${API_PREFIX}/events`, async (req: Request, res: Response) => {
    try {
      const events = await storage.getEvents();
      res.json(events);
    } catch (err) {
      handleError(err, res);
    }
  });

  // Bookmark an event
  app.post(`${API_PREFIX}/events/:id/bookmark`, async (req: Request, res: Response) => {
    try {
      if (!req.session?.userId) {
        return res.status(401).json({ message: "No autenticado" });
      }
      
      const eventId = parseInt(req.params.id);
      const userId = req.session.userId;
      
      await storage.createBookmark(userId, null, eventId);
      res.json({ success: true });
    } catch (err) {
      handleError(err, res);
    }
  });

  // === PLACES ROUTES ===
  // Get places
  app.get(`${API_PREFIX}/places`, async (req: Request, res: Response) => {
    try {
      const places = await storage.getPlaces();
      res.json(places);
    } catch (err) {
      handleError(err, res);
    }
  });

  // Bookmark a place
  app.post(`${API_PREFIX}/places/:id/bookmark`, async (req: Request, res: Response) => {
    try {
      if (!req.session?.userId) {
        return res.status(401).json({ message: "No autenticado" });
      }
      
      const placeId = parseInt(req.params.id);
      const userId = req.session.userId;
      
      await storage.createBookmark(userId, placeId, null);
      res.json({ success: true });
    } catch (err) {
      handleError(err, res);
    }
  });

  // Get user bookmarks
  app.get(`${API_PREFIX}/user/bookmarks`, async (req: Request, res: Response) => {
    try {
      if (!req.session?.userId) {
        return res.status(401).json({ message: "No autenticado" });
      }
      
      const bookmarks = await storage.getUserBookmarks(req.session.userId);
      res.json(bookmarks);
    } catch (err) {
      handleError(err, res);
    }
  });

  // === MESSAGING ROUTES ===
  // Get user messages/conversations
  app.get(`${API_PREFIX}/messages`, async (req: Request, res: Response) => {
    try {
      if (!req.session?.userId) {
        return res.status(401).json({ message: "No autenticado" });
      }
      
      const conversations = await storage.getUserConversations(req.session.userId);
      res.json(conversations);
    } catch (err) {
      handleError(err, res);
    }
  });

  // Get messages in a conversation
  app.get(`${API_PREFIX}/messages/:conversationId`, async (req: Request, res: Response) => {
    try {
      if (!req.session?.userId) {
        return res.status(401).json({ message: "No autenticado" });
      }
      
      const conversationId = parseInt(req.params.conversationId);
      const messages = await storage.getConversationMessages(conversationId);
      res.json(messages);
    } catch (err) {
      handleError(err, res);
    }
  });

  // Send a message
  app.post(`${API_PREFIX}/messages/:userId`, async (req: Request, res: Response) => {
    try {
      if (!req.session?.userId) {
        return res.status(401).json({ message: "No autenticado" });
      }
      
      const receiverId = parseInt(req.params.userId);
      const senderId = req.session.userId;
      const { content } = req.body;
      
      if (!content) {
        return res.status(400).json({ message: "El mensaje no puede estar vacío" });
      }
      
      const message = await storage.createMessage(senderId, receiverId, content);
      
      // Si hay una conexión WebSocket abierta para el destinatario, enviar notificación
      const receiverSocket = connectedUsers.get(receiverId);
      if (receiverSocket && receiverSocket.readyState === WebSocket.OPEN) {
        receiverSocket.send(JSON.stringify({
          type: 'new_message',
          message
        }));
      }
      
      res.status(201).json(message);
    } catch (err) {
      handleError(err, res);
    }
  });

  // === NOTIFICATIONS ROUTES ===
  // Get user notifications
  app.get(`${API_PREFIX}/notifications`, async (req: Request, res: Response) => {
    try {
      if (!req.session?.userId) {
        return res.status(401).json({ message: "No autenticado" });
      }
      
      const notifications = await storage.getUserNotifications(req.session.userId);
      res.json(notifications);
    } catch (err) {
      handleError(err, res);
    }
  });

  // Mark notification as read
  app.post(`${API_PREFIX}/notifications/:id/read`, async (req: Request, res: Response) => {
    try {
      if (!req.session?.userId) {
        return res.status(401).json({ message: "No autenticado" });
      }
      
      const notificationId = parseInt(req.params.id);
      await storage.markNotificationAsRead(notificationId);
      res.json({ success: true });
    } catch (err) {
      handleError(err, res);
    }
  });

  // === CREATE HTTP SERVER ===
  const httpServer = createServer(app);
  
  // === WEBSOCKET SERVER SETUP ===
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  // Mantener un mapa de conexiones de usuarios
  const connectedUsers = new Map<number, WebSocket>();
  
  // Datos de geolocalización de usuarios
  const userLocations = new Map<number, { latitude: number, longitude: number, timestamp: number }>();
  
  wss.on('connection', (ws: WebSocket) => {
    let userId: number | null = null;
    
    console.log('Nueva conexión WebSocket establecida');
    
    ws.on('message', (message: string) => {
      try {
        const data = JSON.parse(message);
        
        // Mensaje de identificación inicial
        if (data.type === 'identify' && data.userId) {
          userId = data.userId;
          connectedUsers.set(userId, ws);
          console.log(`Usuario ${userId} conectado por WebSocket`);
          
          // Enviar notificaciones pendientes al conectarse
          storage.getUserNotifications(userId)
            .then(notifications => {
              if (notifications && notifications.length > 0) {
                ws.send(JSON.stringify({
                  type: 'notifications',
                  notifications
                }));
              }
            })
            .catch(err => console.error('Error al obtener notificaciones:', err));
        }
        
        // Actualización de ubicación 
        if (data.type === 'location_update' && data.userId && data.location) {
          userLocations.set(data.userId, data.location);
          
          // Buscar mascotas cercanas basadas en la ubicación
          const nearbyPets: any[] = [];
          
          // Agregar lógica para encontrar mascotas cercanas
          // Esta es una simplificación; en un sistema real, usarías una consulta espacial
          storage.getPets()
            .then(pets => {
              // Filtrar mascotas cercanas (simulado para demostración)
              // En una app real, calcularías la distancia basada en coordenadas
              const filteredPets = pets.filter(pet => 
                pet.ownerId !== data.userId && pet.distance < 5
              );
              
              if (filteredPets.length > 0 && ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({
                  type: 'nearby_pets',
                  pets: filteredPets
                }));
              }
            })
            .catch(err => console.error('Error al buscar mascotas cercanas:', err));
        }
        
        // Mensaje directo a otro usuario
        if (data.type === 'direct_message' && data.toUserId && data.content && userId) {
          // Guardar mensaje en la base de datos
          storage.createMessage(userId, data.toUserId, data.content)
            .then(message => {
              // Intentar entregar el mensaje si el destinatario está conectado
              const recipientWs = connectedUsers.get(data.toUserId);
              if (recipientWs && recipientWs.readyState === WebSocket.OPEN) {
                recipientWs.send(JSON.stringify({
                  type: 'new_message',
                  message
                }));
              }
              
              // Crear notificación de mensaje nuevo
              return storage.createNotification({
                userId: data.toUserId,
                type: 'message',
                content: `Nuevo mensaje de ${userId}`,
                relatedId: message.id,
                isRead: false
              });
            })
            .catch(err => console.error('Error al enviar mensaje directo:', err));
        }
        
      } catch (error) {
        console.error('Error al procesar mensaje WebSocket:', error);
      }
    });
    
    ws.on('close', () => {
      console.log(`Conexión WebSocket cerrada ${userId ? `para el usuario ${userId}` : ''}`);
      if (userId) {
        connectedUsers.delete(userId);
        userLocations.delete(userId);
      }
    });
    
    ws.on('error', (error) => {
      console.error('Error en conexión WebSocket:', error);
    });
  });
  
  return httpServer;
}
