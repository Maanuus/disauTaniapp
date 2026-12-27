CREATE TABLE `mediciones` (
	`id` text PRIMARY KEY NOT NULL,
	`ocurridoEn` text NOT NULL,
	`presionAlta` integer,
	`presionBaja` integer,
	`pulso` integer,
	`saturacion` integer,
	`temperatura` real,
	`peso` real,
	`posicion` text,
	`notas` text,
	`createdAt` text NOT NULL,
	`updatedAt` text NOT NULL,
	`deletedAt` text
);
