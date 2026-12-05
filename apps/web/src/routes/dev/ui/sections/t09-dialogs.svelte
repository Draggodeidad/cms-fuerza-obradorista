<script lang="ts">
  import {
    dialogsDemoText as d,
    dialogsText as t,
  } from '@fo/shared/ui-text/dialogs';
  import { Button } from '$lib/components/ui/button';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  import Confirm from '$lib/components/admin/dialogs/confirm-dialog.svelte';
  import Destructive from '$lib/components/admin/dialogs/destructive-dialog.svelte';
  import Conflict from '$lib/components/admin/dialogs/conflict-dialog.svelte';
  import Session from '$lib/components/admin/dialogs/session-expired-dialog.svelte';
  import UnsavedBar from '$lib/components/admin/dialogs/unsaved-bar.svelte';
  import { readDraft, saveDraft, removeDraft, watchDraft } from '$lib/drafts';
  import { unsavedGuard } from '$lib/drafts/unsaved-guard';
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  let simple = $state(false);
  let destructive = $state(false);
  let conflict = $state(false);
  let session = $state(false);
  let leave = $state(false);
  let value = $state('');
  let dirty = $state(false);
  let stored = $state<{ content: string } | null>(null);
  let changed = $state(false);
  let draftError = $state(false);
  let destination: URL;
  const user = 'demo';
  const key = 't09';
  onMount(() => {
    stored = readDraft<{ content: string }>(user, key);
    return watchDraft(user, key, () => {
      stored = readDraft<{ content: string }>(user, key);
      changed = true;
    });
  });
  unsavedGuard(
    () => dirty,
    (url) => {
      destination = url;
      leave = true;
    },
  );
  function update() {
    dirty = true;
    draftError = saveDraft(user, key, { content: value }) !== 'saved';
  }
  function save() {
    dirty = false;
    removeDraft(user, key);
    stored = null;
  }
</script>

<section class="grid gap-md border-t border-rule py-xl">
  <h2 class="text-ui-section">{d.heading}</h2>
  <div class="flex flex-wrap gap-sm">
    <Button
      onclick={(event) => {
        event.currentTarget.focus();
        simple = true;
      }}
    >
      {d.simple}
    </Button><Button
      variant="destructive"
      onclick={(event) => {
        event.currentTarget.focus();
        destructive = true;
      }}
    >
      {d.destructive}
    </Button>
    <Button
      variant="outline"
      onclick={(event) => {
        event.currentTarget.focus();
        conflict = true;
      }}
    >
      {d.conflict}
    </Button><Button
      variant="outline"
      onclick={(event) => {
        event.currentTarget.focus();
        session = true;
      }}
    >
      {d.session}
    </Button>
  </div>
  <label class="grid gap-sm">
    {d.field}<textarea
      class="min-h-3xl w-full rounded-md border border-rule p-sm"
      bind:value
      oninput={update}></textarea>
  </label>
  {#if draftError}<p role="alert" class="flex items-start gap-sm text-error">
      <CircleAlert aria-hidden="true" />{t.draftError}
    </p>{/if}
  <UnsavedBar {dirty}>
    {#snippet action()}<Button onclick={save}>{d.save}</Button>{/snippet}
  </UnsavedBar>
  {#if stored !== null}<Button
      variant="outline"
      onclick={() => {
        value = stored?.content ?? '';
        dirty = true;
      }}
    >
      {d.restore}
    </Button>{/if}
  {#if changed}<p role="status">{d.changed}</p>{/if}
  {#if !dirty}<div><Button onclick={save}>{d.save}</Button></div>{/if}
</section>
<Confirm
  bind:open={simple}
  title={d.simpleTitle}
  description={d.simpleDescription}
  confirmLabel={d.confirm}
  onconfirm={() => {}}
/>
<Destructive
  bind:open={destructive}
  title={d.destructiveTitle}
  description={d.destructiveDescription}
  name={d.name}
  confirmLabel={d.delete}
  onconfirm={() => {}}
/>
<Conflict
  bind:open={conflict}
  changes={value}
  message={d.conflictMessage}
  onreload={() => {}}
/>
<Session
  bind:open={session}
  userId={user}
  resourceKey={key}
  value={{ content: value }}
/>
<Confirm
  bind:open={leave}
  title={t.leaveTitle}
  description={t.leaveDescription}
  confirmLabel={t.leave}
  onconfirm={() => {
    dirty = false;
    // eslint-disable-next-line svelte/no-navigation-without-resolve -- URL de navegación interceptada por SvelteKit.
    void goto(destination);
  }}
/>
