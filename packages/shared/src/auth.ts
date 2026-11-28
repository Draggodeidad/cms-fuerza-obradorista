import type { UserSummary } from './dto';

export interface AuthUser extends UserSummary {
  twoFactorEnabled: boolean;
  mustChangePassword: boolean;
}
