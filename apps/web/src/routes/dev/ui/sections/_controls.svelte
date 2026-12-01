<script lang="ts">
  import { devuiText as t } from '@fo/shared/ui-text/devui';
  import { Button } from '$lib/components/ui/button';
  import * as Tabs from '$lib/components/ui/tabs';
  import * as Menu from '$lib/components/ui/dropdown-menu';
  import * as Tooltip from '$lib/components/ui/tooltip';
  import * as Popover from '$lib/components/ui/popover';
  import * as Pagination from '$lib/components/ui/pagination';
  import * as Breadcrumb from '$lib/components/ui/breadcrumb';
  import * as Toggle from '$lib/components/ui/toggle-group';
  import * as Card from '$lib/components/ui/card';
  import * as Accordion from '$lib/components/ui/accordion';
  import * as Alert from '$lib/components/ui/alert';
  import { Progress } from '$lib/components/ui/progress';
  import { Separator } from '$lib/components/ui/separator';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  const alerts = [
    { label: t.info, cls: 'bg-surface text-ink' },
    { label: t.success, cls: 'bg-success-soft text-success' },
    { label: t.warning, cls: 'bg-warning-soft text-warning' },
    { label: t.alertError, cls: 'bg-error-soft text-error' },
  ];
</script>

<section class="border-b border-rule py-xl" id="controls">
  <h2 class="text-ui-section">{t.controls}</h2>
  <div class="mt-lg grid gap-xl">
    <div>
      <h3 class="text-label-md">{t.tabs}</h3>
      <Tabs.Root value="one" class="mt-sm">
        <Tabs.List>
          <Tabs.Trigger value="one">{t.tabOne}</Tabs.Trigger><Tabs.Trigger
            value="two"
          >
            {t.tabTwo}
          </Tabs.Trigger>
        </Tabs.List><Tabs.Content value="one">
          {t.cardBody}
        </Tabs.Content><Tabs.Content value="two">{t.help}</Tabs.Content>
      </Tabs.Root>
    </div>
    <div class="flex flex-wrap gap-sm">
      <Menu.Root>
        <Menu.Trigger>
          {#snippet child({ props })}<Button variant="outline" {...props}>
              {t.menu}
            </Button>{/snippet}
        </Menu.Trigger><Menu.Content>
          <Menu.Item>{t.edit}</Menu.Item><Menu.Item>{t.archive}</Menu.Item>
        </Menu.Content>
      </Menu.Root>
      <Tooltip.Provider>
        <Tooltip.Root>
          <Tooltip.Trigger>
            {#snippet child({ props })}<Button variant="outline" {...props}>
                {t.tooltip}
              </Button>{/snippet}
          </Tooltip.Trigger><Tooltip.Content>{t.tooltipBody}</Tooltip.Content>
        </Tooltip.Root>
      </Tooltip.Provider>
      <Popover.Root>
        <Popover.Trigger>
          {#snippet child({ props })}<Button variant="outline" {...props}>
              {t.popover}
            </Button>{/snippet}
        </Popover.Trigger><Popover.Content>
          <Popover.Header>
            <Popover.Title>{t.popoverTitle}</Popover.Title><Popover.Description>
              {t.tooltipBody}
            </Popover.Description>
          </Popover.Header>
        </Popover.Content>
      </Popover.Root>
    </div>
    <Breadcrumb.Root>
      <Breadcrumb.List>
        <Breadcrumb.Item>
          <Breadcrumb.Link
            href="#controls"
            class="inline-flex min-h-touch-target min-w-touch-target items-center"
          >
            {t.breadcrumb}
          </Breadcrumb.Link>
        </Breadcrumb.Item><Breadcrumb.Separator /><Breadcrumb.Item>
          <Breadcrumb.Page>{t.card}</Breadcrumb.Page>
        </Breadcrumb.Item>
      </Breadcrumb.List>
    </Breadcrumb.Root>
    <Pagination.Root count={30} perPage={10}>
      <Pagination.Content>
        <Pagination.Item>
          <Pagination.Previous />
        </Pagination.Item><Pagination.Item><Pagination.Next /></Pagination.Item>
      </Pagination.Content>
    </Pagination.Root>
    <div>
      <h3 class="text-label-md">{t.toggle}</h3>
      <Toggle.Root type="multiple" aria-label={t.toggle}>
        <Toggle.Item value="bold">{t.bold}</Toggle.Item><Toggle.Item
          value="italic"
        >
          {t.italic}
        </Toggle.Item>
      </Toggle.Root>
    </div>
    <div>
      <h3 class="text-label-md">{t.progress}</h3>
      <Progress class="mt-sm" value={60} aria-label={t.progress} />
    </div>
    <Card.Root>
      <Card.Header><Card.Title>{t.card}</Card.Title></Card.Header><Card.Content>
        {t.cardBody}
      </Card.Content>
    </Card.Root><Separator />
    <Accordion.Root type="single">
      <Accordion.Item value="details">
        <Accordion.Trigger>{t.accordion}</Accordion.Trigger><Accordion.Content>
          {t.accordionBody}
        </Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>
    <div>
      <h3 class="text-label-md">{t.alerts}</h3>
      <div class="mt-sm grid gap-sm">
        {#each alerts as alert (alert.label)}<Alert.Root class={alert.cls}>
            <CircleAlert aria-hidden="true" /><Alert.Title>
              {alert.label}
            </Alert.Title><Alert.Description>{t.help}</Alert.Description>
          </Alert.Root>{/each}
      </div>
    </div>
  </div>
</section>
