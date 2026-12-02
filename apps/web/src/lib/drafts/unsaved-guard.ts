import { beforeNavigate } from '$app/navigation';
import { onMount } from 'svelte';

/** El consumidor muestra su confirmación y navega al destino tras aceptar. */
export function unsavedGuard(
  isDirty: () => boolean,
  onBlocked: (url: URL) => void,
) {
  beforeNavigate((navigation) => {
    if (!isDirty() || !navigation.to || navigation.willUnload) return;
    navigation.cancel();
    onBlocked(navigation.to.url);
  });
  onMount(() => {
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (isDirty()) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', beforeUnload);
    return () => window.removeEventListener('beforeunload', beforeUnload);
  });
}
