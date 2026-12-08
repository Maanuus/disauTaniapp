CREATE TABLE `tomas` (
	`id` text PRIMARY KEY NOT NULL,
	`pastillaId` text NOT NULL,
	`programadaPara` text NOT NULL,
	`estado` text NOT NULL,
	`registradaEn` text NOT NULL,
	`createdAt` text NOT NULL,
	`updatedAt` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tomas_pastilla_programada` ON `tomas` (`pastillaId`,`programadaPara`);