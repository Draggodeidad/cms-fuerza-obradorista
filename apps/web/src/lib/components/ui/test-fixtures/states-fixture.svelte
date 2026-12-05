<script lang="ts">
  import { Checkbox } from '../checkbox';
  import { Switch } from '../switch';
  import * as Tabs from '../tabs';
</script>

<Checkbox checked aria-label="Casilla" />
<Switch checked aria-label="Interruptor" />
<Tabs.Root value="uno">
  <Tabs.List>
    <Tabs.Trigger value="uno">Uno</Tabs.Trigger><Tabs.Trigger value="dos">
      Dos
    </Tabs.Trigger>
  </Tabs.List><Tabs.Content value="uno">Contenido</Tabs.Content>
</Tabs.Root>
