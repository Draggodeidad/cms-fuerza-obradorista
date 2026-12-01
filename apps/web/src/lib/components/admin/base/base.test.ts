import { render, screen, fireEvent, cleanup } from '@testing-library/svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import EmptyState from './empty-state.svelte';
import ErrorNotice from './error-notice.svelte';
import LoadingSkeleton from './loading-skeleton.svelte';
import PageHeader from './page-header.svelte';
import StatusBadge from './status-badge.svelte';
import ActionsFixture from './actions-fixture.svelte';

afterEach(cleanup);
describe('componentes base del panel', () => {
  it('muestra el estado vacío y su guía', () => {
    render(EmptyState, { title: 'Sin notas', description: 'Crea una nota' });
    expect(screen.getByText('Crea una nota')).toBeTruthy();
  });
  it('permite reintentar el error', async () => {
    const retry = vi.fn();
    render(ErrorNotice, { message: 'Falló la carga', onRetry: retry });
    await fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(retry).toHaveBeenCalledOnce();
  });
  it('identifica el estado de carga en cada variante', () => {
    for (const variant of ['list', 'table', 'form'] as const) {
      const view = render(LoadingSkeleton, { label: 'Cargando', variant });
      expect(screen.getByRole('status', { name: 'Cargando' })).toBeTruthy();
      view.unmount();
    }
  });
  it('expone título y descripción del encabezado', () => {
    render(PageHeader, { title: 'Notas', description: 'Administra las notas' });
    expect(
      screen.getByRole('heading', { name: 'Notas', level: 1 }),
    ).toBeTruthy();
  });
  it('configura niveles y muestra descripciones y acciones', () => {
    render(ActionsFixture);
    expect(
      screen.getByRole('heading', { name: 'Notas', level: 2 }),
    ).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: 'Vacío', level: 3 }),
    ).toBeTruthy();
    expect(screen.getByText('Descripción')).toBeTruthy();
    expect(screen.getByText('Ayuda')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Agregar' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Crear' })).toBeTruthy();
  });
  it('adapta el texto de estado al género', () => {
    render(StatusBadge, { status: 'archived', gender: 'masculine' });
    expect(screen.getByText('Archivado')).toBeTruthy();
  });
});
