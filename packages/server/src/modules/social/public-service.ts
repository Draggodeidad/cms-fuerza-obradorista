import type { PublicSocialLink } from '@fo/shared/schemas/public';
import type { Deps } from '../../env';
import * as repository from './public-repository';

export function listVisibleSocialLinks(
  deps: Deps,
): Promise<PublicSocialLink[]> {
  return repository.listVisibleSocialLinks(deps);
}
