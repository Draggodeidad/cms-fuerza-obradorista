<script lang="ts">
  import PageHeader from './page-header.svelte';
  import EmptyState from './empty-state.svelte';
</script>

<PageHeader title="Notas" description="Descripción" level={2}>
  {#snippet actions()}<button>Agregar</button>{/snippet}
</PageHeader>
<EmptyState title="Vacío" description="Ayuda" level={3}>
  {#snippet actions()}<button>Crear</button>{/snippet}
</EmptyState>
