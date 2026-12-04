PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_games` (
	`ID` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`IDeditor` integer,
	`releaseDate` date,
	`gameName` char,
	`PEGI` integer,
	`markOn20` integer,
	`gameDescription` char,
	`isPin` boolean,
	`gameImage` char,
	FOREIGN KEY (`IDeditor`) REFERENCES `editors`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_games`("ID", "IDeditor", "releaseDate", "gameName", "PEGI", "markOn20", "gameDescription", "isPin", "gameImage") SELECT "ID", "IDeditor", "releaseDate", "gameName", "PEGI", "markOn20", "gameDescription", "isPin", "gameImage" FROM `games`;--> statement-breakpoint
DROP TABLE `games`;--> statement-breakpoint
ALTER TABLE `__new_games` RENAME TO `games`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE TABLE `__new_editors` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`editorName` char,
	`birthDate` integer,
	`IDnationality` integer,
	FOREIGN KEY (`IDnationality`) REFERENCES `nationalities`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_editors`("id", "editorName", "birthDate", "IDnationality") SELECT "id", "editorName", "birthDate", "IDnationality" FROM `editors`;--> statement-breakpoint
DROP TABLE `editors`;--> statement-breakpoint
ALTER TABLE `__new_editors` RENAME TO `editors`;--> statement-breakpoint
CREATE UNIQUE INDEX `editors_editorName_unique` ON `editors` (`editorName`);