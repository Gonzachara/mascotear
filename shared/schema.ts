import { pgTable, text, serial, integer, boolean, timestamp, jsonb, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Tipo de mensaje abreviado para TypeScript
export interface Message {
  id: number;
  senderId: number;
  receiverId: number;
  content: string;
  isRead: boolean;
  createdAt: Date;
  senderName?: string;
  senderAvatar?: string;
}

// Tipo de notificación abreviado para TypeScript
export interface Notification {
  id: number;
  userId: number;
  type: string;
  content: string;
  relatedId: number | null;
  isRead: boolean;
  createdAt: Date;
}

// Tipo de conversación para TypeScript
export interface Conversation {
  id: number;
  userId: number;
  otherUserId: number;
  otherUserName: string;
  otherUserAvatar: string;
  lastMessage: string;
  unreadCount: number;
  lastMessageTime: Date;
}

// Users table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email"),
  bio: text("bio"),
  location: text("location"),
  avatarUrl: text("avatar_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  pets: many(pets),
  posts: many(posts),
  comments: many(comments),
  likes: many(likes),
  stories: many(stories),
  bookmarks: many(bookmarks),
  sentMessages: many(messages, { relationName: "sender" }),
  receivedMessages: many(messages, { relationName: "receiver" }),
  notifications: many(notifications)
}));

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  email: true,
  bio: true,
  location: true,
  avatarUrl: true,
});

// Pets table
export const pets = pgTable("pets", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  breed: text("breed").notNull(),
  age: integer("age").notNull(),
  description: text("description").notNull(),
  imageUrl: text("image_url").notNull(),
  personality: text("personality"),
  verified: boolean("verified").default(false),
  ownerId: integer("owner_id").notNull().references(() => users.id),
  location: text("location"),
  distance: integer("distance").default(0),
  tags: text("tags").array(),
  interests: text("interests").array(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const petsRelations = relations(pets, ({ one, many }) => ({
  owner: one(users, {
    fields: [pets.ownerId],
    references: [users.id]
  }),
  adoptionPet: many(adoptionPets),
  likes: many(likes),
  stories: many(stories),
  posts: many(posts),
  lostAlerts: many(lostPetAlerts),
  matchesAsInitiator: many(matches, { relationName: "pet1" }),
  matchesAsReceiver: many(matches, { relationName: "pet2" })
}));

export const insertPetSchema = createInsertSchema(pets).pick({
  name: true,
  breed: true,
  age: true,
  description: true,
  imageUrl: true,
  personality: true,
  ownerId: true,
  location: true,
  tags: true,
});

// Adoption pets table
export const adoptionPets = pgTable("adoption_pets", {
  id: serial("id").primaryKey(),
  petId: integer("pet_id").notNull().references(() => pets.id),
  adoptionType: text("adoption_type").notNull(),
  vaccinated: boolean("vaccinated").default(false),
  needsTreatment: boolean("needs_treatment").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const adoptionPetsRelations = relations(adoptionPets, ({ one }) => ({
  pet: one(pets, {
    fields: [adoptionPets.petId],
    references: [pets.id]
  })
}));

export const insertAdoptionPetSchema = createInsertSchema(adoptionPets).pick({
  petId: true,
  adoptionType: true,
  vaccinated: true,
  needsTreatment: true,
});

// Lost pet alerts table
export const lostPetAlerts = pgTable("lost_pet_alerts", {
  id: serial("id").primaryKey(),
  petId: integer("pet_id").notNull().references(() => pets.id),
  lastSeenLocation: text("last_seen_location").notNull(),
  lastSeenDateTime: text("last_seen_date_time").notNull(),
  description: text("description").notNull(),
  reporterId: integer("reporter_id").notNull().references(() => users.id),
  active: boolean("active").default(true),
  photos: text("photos").array(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const lostPetAlertsRelations = relations(lostPetAlerts, ({ one }) => ({
  pet: one(pets, {
    fields: [lostPetAlerts.petId],
    references: [pets.id]
  }),
  reporter: one(users, {
    fields: [lostPetAlerts.reporterId],
    references: [users.id]
  })
}));

export const insertLostPetAlertSchema = createInsertSchema(lostPetAlerts).pick({
  petId: true,
  lastSeenLocation: true,
  lastSeenDateTime: true,
  description: true,
  reporterId: true,
  photos: true,
});

// Matches table
export const matches = pgTable("matches", {
  id: serial("id").primaryKey(),
  pet1Id: integer("pet1_id").notNull().references(() => pets.id),
  pet2Id: integer("pet2_id").notNull().references(() => pets.id),
  status: text("status").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const matchesRelations = relations(matches, ({ one }) => ({
  pet1: one(pets, {
    fields: [matches.pet1Id],
    references: [pets.id],
    relationName: "pet1"
  }),
  pet2: one(pets, {
    fields: [matches.pet2Id],
    references: [pets.id],
    relationName: "pet2"
  })
}));

export const insertMatchSchema = createInsertSchema(matches).pick({
  pet1Id: true,
  pet2Id: true,
  status: true,
});

// Posts table
export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  petId: integer("pet_id").references(() => pets.id),
  content: text("content").notNull(),
  imageUrl: text("image_url"),
  location: text("location"),
  tags: text("tags").array(),
  placeInfo: jsonb("place_info"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPostSchema = createInsertSchema(posts).pick({
  userId: true,
  petId: true,
  content: true,
  imageUrl: true,
  location: true,
  tags: true,
  placeInfo: true,
});

// Comments table
export const comments = pgTable("comments", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").notNull().references(() => posts.id),
  userId: integer("user_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertCommentSchema = createInsertSchema(comments).pick({
  postId: true,
  userId: true,
  content: true,
});

// Likes table
export const likes = pgTable("likes", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  postId: integer("post_id").references(() => posts.id),
  petId: integer("pet_id").references(() => pets.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertLikeSchema = createInsertSchema(likes).pick({
  userId: true,
  postId: true,
  petId: true,
});

// Stories table
export const stories = pgTable("stories", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  petId: integer("pet_id").references(() => pets.id),
  imageUrl: text("image_url").notNull(),
  expireAt: timestamp("expire_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertStorySchema = createInsertSchema(stories).pick({
  userId: true,
  petId: true,
  imageUrl: true,
  expireAt: true,
});

// Places table
export const places = pgTable("places", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  address: text("address").notNull(),
  imageUrl: text("image_url"),
  rating: integer("rating").default(0),
  reviewCount: integer("review_count").default(0),
  lat: text("lat").notNull(),
  lng: text("lng").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPlaceSchema = createInsertSchema(places).pick({
  name: true,
  description: true,
  address: true,
  imageUrl: true,
  lat: true,
  lng: true,
});

// Events table
export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  date: text("date").notNull(),
  time: text("time").notNull(),
  location: text("location").notNull(),
  imageUrl: text("image_url"),
  lat: text("lat").notNull(),
  lng: text("lng").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertEventSchema = createInsertSchema(events).pick({
  title: true,
  description: true,
  date: true,
  time: true,
  location: true,
  imageUrl: true,
  lat: true,
  lng: true,
});

// Bookmarks table
export const bookmarks = pgTable("bookmarks", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  placeId: integer("place_id").references(() => places.id),
  eventId: integer("event_id").references(() => events.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertBookmarkSchema = createInsertSchema(bookmarks).pick({
  userId: true,
  placeId: true,
  eventId: true,
});

// Messages table
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  senderId: integer("sender_id").notNull().references(() => users.id),
  receiverId: integer("receiver_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMessageSchema = createInsertSchema(messages).pick({
  senderId: true,
  receiverId: true,
  content: true,
  isRead: true,
});

// Notifications table
export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  type: text("type").notNull(), // 'match', 'message', 'like', 'comment', 'alert'
  content: text("content").notNull(),
  relatedId: integer("related_id"), // Optional, depends on notification type
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertNotificationSchema = createInsertSchema(notifications).pick({
  userId: true,
  type: true,
  content: true,
  relatedId: true,
  isRead: true,
});

// Export types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertPet = z.infer<typeof insertPetSchema>;
export type Pet = typeof pets.$inferSelect;

export type InsertAdoptionPet = z.infer<typeof insertAdoptionPetSchema>;
export type AdoptionPet = typeof adoptionPets.$inferSelect;

export type InsertLostPetAlert = z.infer<typeof insertLostPetAlertSchema>;
export type LostPetAlert = typeof lostPetAlerts.$inferSelect;

export type InsertMatch = z.infer<typeof insertMatchSchema>;
export type Match = typeof matches.$inferSelect;

export type InsertPost = z.infer<typeof insertPostSchema>;
export type Post = typeof posts.$inferSelect;

export type InsertComment = z.infer<typeof insertCommentSchema>;
export type Comment = typeof comments.$inferSelect;

export type InsertLike = z.infer<typeof insertLikeSchema>;
export type Like = typeof likes.$inferSelect;

export type InsertStory = z.infer<typeof insertStorySchema>;
export type Story = typeof stories.$inferSelect;

export type InsertPlace = z.infer<typeof insertPlaceSchema>;
export type Place = typeof places.$inferSelect;

export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Event = typeof events.$inferSelect;

export type InsertBookmark = z.infer<typeof insertBookmarkSchema>;
export type Bookmark = typeof bookmarks.$inferSelect;

export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;

export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;
