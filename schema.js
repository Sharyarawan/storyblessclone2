import { pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const stories = pgTable('stories', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  excerpt: text('excerpt'),
  category: text('category').notNull(),
  author: text('author').notNull(),
  image_url: text('image_url'),
  video_url: text('video_url'),
  created_at: timestamp('created_at').defaultNow(),
});
