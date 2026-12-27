CREATE TABLE `sintomas` (
	`id` text PRIMARY KEY NOT NULL,
	`ocurridoEn` text NOT NULL,
	`mareo` integer,
	`palpitaciones` integer,
	`fatiga` integer,
	`nieblaMental` integer,
	`dolorCabeza` integer,
	`nauseas` integer,
	`createdAt` text NOT NULL,
	`updatedAt` text NOT NULL,
	`deletedAt` text
);
