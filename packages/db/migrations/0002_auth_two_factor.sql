-- Better Auth 1.7.28: enrollment verification and persistent TOTP lockout.
ALTER TABLE two_factor ADD COLUMN verified INTEGER DEFAULT 1;
--> statement-breakpoint
ALTER TABLE two_factor ADD COLUMN failed_verification_count INTEGER DEFAULT 0;
--> statement-breakpoint
ALTER TABLE two_factor ADD COLUMN locked_until INTEGER;
--> statement-breakpoint
CREATE INDEX idx_two_factor_secret ON two_factor (secret);
