import { sqliteTable, text, integer, real, index } from "drizzle-orm/sqlite-core";
export const sprintDistances = sqliteTable("sprint_distances", {
  id: text("id").primaryKey().notNull(),
  name: text("name").notNull(),
  distance: integer("distance").notNull(),
  created: integer("created").notNull()
}, (t) => [index("sprint_distance_order").on(t.distance,t.created)]);

export const boardStickers = sqliteTable("board_stickers", {
 id: text("id").primaryKey().notNull(),
 page: integer("page").notNull(),
 x: real("x").notNull(),
 y: real("y").notNull(),
 ratio: real("ratio").notNull(),
 created: integer("created").notNull()
}, (t) => [index("board_sticker_page").on(t.page,t.created)]);
