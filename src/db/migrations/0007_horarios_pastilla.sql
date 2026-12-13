CREATE TABLE `horariosPastilla` (
	`id` text PRIMARY KEY NOT NULL,
	`pastillaId` text NOT NULL,
	`desde` text NOT NULL,
	`horarios` text NOT NULL,
	`repeticion` text,
	`diasSemana` text,
	`inicio` text,
	`termino` text,
	`createdAt` text NOT NULL,
	`updatedAt` text NOT NULL
);
