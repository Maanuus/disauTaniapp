CREATE TABLE `pastillas` (
	`id` text PRIMARY KEY NOT NULL,
	`nombre` text NOT NULL,
	`dosis` real NOT NULL,
	`unidad` text NOT NULL,
	`horarios` text NOT NULL,
	`notas` text,
	`createdAt` text NOT NULL,
	`updatedAt` text NOT NULL,
	`deletedAt` text
);
