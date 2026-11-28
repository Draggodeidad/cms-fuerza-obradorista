ALTER TABLE `two_factor` ADD `verified` integer DEFAULT true;--> statement-breakpoint
ALTER TABLE `two_factor` ADD `failed_verification_count` integer DEFAULT 0;--> statement-breakpoint
ALTER TABLE `two_factor` ADD `locked_until` integer;--> statement-breakpoint
CREATE INDEX `idx_two_factor_secret` ON `two_factor` (`secret`);