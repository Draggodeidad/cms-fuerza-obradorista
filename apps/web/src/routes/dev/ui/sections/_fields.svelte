<script lang="ts">
  import { parseDate } from '@internationalized/date';
  import { devuiText as t } from '@fo/shared/ui-text/devui';
  import * as Field from '$lib/components/ui/field';
  import { Input } from '$lib/components/ui/input';
  import { Textarea } from '$lib/components/ui/textarea';
  import { Checkbox } from '$lib/components/ui/checkbox';
  import { Switch } from '$lib/components/ui/switch';
  import * as Radio from '$lib/components/ui/radio-group';
  import * as Select from '$lib/components/ui/select';
  import * as DatePicker from '$lib/components/ui/date-picker';
  let selectValues = $state<
    Record<'normal' | 'help' | 'error' | 'readonly' | 'disabled', string>
  >({
    normal: 'noticias',
    help: 'noticias',
    error: 'noticias',
    disabled: 'noticias',
    readonly: 'noticias',
  });
  const states = [
    { id: 'normal', label: t.normal },
    { id: 'help', label: t.helpState },
    { id: 'error', label: t.errorState },
    { id: 'readonly', label: t.readonly },
    { id: 'disabled', label: t.disabled },
  ] as const;
  const kinds = [
    { id: 'text', label: t.field },
    { id: 'textarea', label: t.textarea },
    { id: 'select', label: t.select },
    { id: 'checkbox', label: t.checkbox },
    { id: 'radio', label: t.radio },
    { id: 'switch', label: t.switch },
    { id: 'date', label: t.date },
    { id: 'file', label: t.file },
  ];
</script>

<section id="fields" class="border-b border-rule py-xl">
  <h2 class="text-ui-section">{t.fields}</h2>
  <div class="mt-lg grid gap-xl">
    {#each kinds as kind (kind.id)}<div>
        <h3 class="text-label-md">{kind.label}</h3>
        <div class="mt-md grid gap-lg md:grid-cols-2">
          {#each states as state (state.id)}
            {#if !(state.id === 'readonly' && ['file', 'switch', 'select'].includes(kind.id))}
              {@const id = `field-${kind.id}-${state.id}`}
              {@const description =
                state.id === 'error'
                  ? `${id}-error`
                  : state.id === 'help'
                    ? `${id}-help`
                    : undefined}
              <Field.Field>
                {#if !['checkbox', 'switch', 'radio'].includes(kind.id)}<Field.Label
                    for={id}
                  >
                    {kind.label} · {state.label}
                  </Field.Label>{/if}
                {#if kind.id === 'text'}<Input
                    {id}
                    value={state.id === 'normal' ? '' : t.value}
                    placeholder={t.placeholder}
                    readonly={state.id === 'readonly'}
                    disabled={state.id === 'disabled'}
                    aria-invalid={state.id === 'error'}
                    aria-describedby={description}
                  />
                {:else if kind.id === 'textarea'}<Textarea
                    {id}
                    value={t.value}
                    readonly={state.id === 'readonly'}
                    disabled={state.id === 'disabled'}
                    aria-invalid={state.id === 'error'}
                    aria-describedby={description}
                  />
                {:else if kind.id === 'date'}<DatePicker.Root
                    {id}
                    label={`${kind.label} · ${state.label}`}
                    value={['normal', 'readonly', 'disabled'].includes(state.id)
                      ? parseDate('2026-11-26')
                      : undefined}
                    disabled={state.id === 'disabled'}
                    readonly={state.id === 'readonly'}
                    invalid={state.id === 'error'}
                    aria-describedby={description}
                  />
                {:else if kind.id === 'file'}<Input
                    {id}
                    type="file"
                    disabled={state.id === 'disabled'}
                    aria-invalid={state.id === 'error'}
                    aria-describedby={description}
                  />
                {:else if kind.id === 'select'}<Select.Root
                    type="single"
                    bind:value={selectValues[state.id]}
                    disabled={state.id === 'disabled'}
                  >
                    <Select.Trigger
                      {id}
                      aria-invalid={state.id === 'error'}
                      aria-describedby={description}
                    >
                      {selectValues[state.id] === 'comunicados'
                        ? t.optionTwo
                        : t.optionOne}
                    </Select.Trigger><Select.Content>
                      <Select.Item
                        value="noticias"
                        label={t.optionOne}
                      /><Select.Item value="comunicados" label={t.optionTwo} />
                    </Select.Content>
                  </Select.Root>
                {:else if kind.id === 'checkbox'}<div
                    class="flex min-h-touch-target items-center px-md"
                  >
                    <Checkbox
                      {id}
                      checked={state.id === 'disabled' ||
                        state.id === 'readonly'}
                      readonly={state.id === 'readonly'}
                      disabled={state.id === 'disabled'}
                      aria-invalid={state.id === 'error'}
                      aria-describedby={description}
                    /><Field.Label
                      for={id}
                      class="ml-md min-h-touch-target items-center"
                    >
                      {kind.label} · {state.label}
                    </Field.Label>
                  </div>
                {:else if kind.id === 'switch'}<div
                    class="flex min-h-touch-target items-center gap-sm"
                  >
                    <Switch
                      {id}
                      checked={state.id === 'disabled'}
                      disabled={state.id === 'disabled'}
                      aria-invalid={state.id === 'error'}
                      aria-describedby={description}
                    /><Field.Label
                      for={id}
                      class="min-h-touch-target items-center {state.id ===
                      'disabled'
                        ? 'opacity-50'
                        : ''}"
                    >
                      {kind.label} · {state.label}
                    </Field.Label>
                  </div>
                {:else}<Field.Set>
                    <Field.Legend variant="label">
                      {kind.label} · {state.label}
                    </Field.Legend><Radio.Root
                      value="uno"
                      readonly={state.id === 'readonly'}
                      disabled={state.id === 'disabled'}
                      aria-label={`${kind.label} · ${state.label}`}
                      aria-describedby={description}
                    >
                      <div
                        class="flex min-h-touch-target items-center gap-lg px-md"
                      >
                        <Radio.Item
                          {id}
                          value="uno"
                          aria-invalid={state.id === 'error'}
                          aria-describedby={description}
                        /><Field.Label for={id}>{t.optionOne}</Field.Label>
                      </div>
                      <div
                        class="flex min-h-touch-target items-center gap-lg px-md"
                      >
                        <Radio.Item
                          id={`${id}-two`}
                          value="dos"
                          aria-describedby={description}
                          aria-invalid={state.id === 'error'}
                        /><Field.Label for={`${id}-two`}>
                          {t.optionTwo}
                        </Field.Label>
                      </div>
                    </Radio.Root>
                  </Field.Set>{/if}
                {#if state.id === 'help'}<Field.Description
                    id={description}
                    class={kind.id === 'checkbox'
                      ? 'pl-2xl'
                      : kind.id === 'switch'
                        ? 'pl-touch-target'
                        : undefined}
                  >
                    <span class={kind.id === 'switch' ? 'pl-sm' : undefined}>
                      {t.help}
                    </span>
                  </Field.Description>{:else if state.id === 'error'}<p
                    id={description}
                    class="text-body-sm text-error {kind.id === 'checkbox'
                      ? 'pl-2xl'
                      : kind.id === 'switch'
                        ? 'pl-touch-target'
                        : ''}"
                  >
                    <span class={kind.id === 'switch' ? 'pl-sm' : undefined}>
                      {t.error}
                    </span>
                  </p>{/if}
              </Field.Field>{/if}
          {/each}
        </div>
      </div>{/each}
  </div>
</section>
