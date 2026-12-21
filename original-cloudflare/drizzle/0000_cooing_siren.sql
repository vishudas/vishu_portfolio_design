CREATE TABLE `sprint_distances` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`distance` integer NOT NULL,
	`created` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `sprint_distance_order` ON `sprint_distances` (`distance`,`created`);