CREATE TABLE `controles` (
	`id` text PRIMARY KEY NOT NULL,
	`tipo` text NOT NULL,
	`dia` text NOT NULL,
	`hora` text,
	`especialista` text,
	`lugar` text,
	`preguntas` text,
	`notas` text,
	`createdAt` text NOT NULL,
	`updatedAt` text NOT NULL,
	`deletedAt` text
);
