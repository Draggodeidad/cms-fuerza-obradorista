/** Inject per reader/request. The MVP deliberately performs every read in D1. */
export interface ReadCache {
  read<T>(
    key: 'site-settings' | 'social-links',
    load: () => Promise<T>,
  ): Promise<T>;
}

export function createNoopReadCache(): ReadCache {
  return { read: (_key, load) => load() };
}
