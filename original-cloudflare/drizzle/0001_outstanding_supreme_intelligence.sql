CREATE TABLE `board_stickers` (
	`id` text PRIMARY KEY NOT NULL,
	`page` integer NOT NULL,
	`x` real NOT NULL,
	`y` real NOT NULL,
	`ratio` real NOT NULL,
	`created` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `board_sticker_page` ON `board_stickers` (`page`,`created`);