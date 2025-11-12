import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User roles
export type UserRole = 'customer' | 'business' | 'admin';

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().$type<UserRole>(),
  displayName: text("display_name").notNull(),
  businessName: text("business_name"),
  location: text("location"),
  isActive: integer("is_active").notNull().default(1),
});

// Food listings table
export const foodListings = pgTable("food_listings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  businessId: varchar("business_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  foodType: text("food_type").notNull(),
  quantity: integer("quantity").notNull(),
  imageUrl: text("image_url"),
  pickupTime: text("pickup_time").notNull(),
  expiryTime: text("expiry_time").notNull(),
  location: text("location").notNull(),
  distance: text("distance"),
  status: text("status").notNull().default('available'),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Claims table
export const claims = pgTable("claims", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").notNull(),
  listingId: varchar("listing_id").notNull(),
  quantity: integer("quantity").notNull(),
  status: text("status").notNull().default('pending'),
  claimDate: timestamp("claim_date").notNull().defaultNow(),
  pickupDate: timestamp("pickup_date"),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertFoodListingSchema = createInsertSchema(foodListings).omit({ 
  id: true, 
  createdAt: true 
});
export const insertClaimSchema = createInsertSchema(claims).omit({ 
  id: true, 
  claimDate: true 
});

// TypeScript types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type FoodListing = typeof foodListings.$inferSelect;
export type InsertFoodListing = z.infer<typeof insertFoodListingSchema>;

export type Claim = typeof claims.$inferSelect;
export type InsertClaim = z.infer<typeof insertClaimSchema>;

// Extended types for UI
export interface FoodListingWithBusiness extends FoodListing {
  businessName: string;
}

export interface ClaimWithDetails extends Claim {
  listing: FoodListing;
  businessName: string;
}

export interface AdminStats {
  totalUsers: number;
  totalMeals: number;
  totalBusinesses: number;
  activeClaims: number;
}
