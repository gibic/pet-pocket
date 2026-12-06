<script lang="ts">
  import { Button } from '@ui-sdk/svelte/button'
  import { Field, FieldDescription, FieldError, FieldLabel } from '@ui-sdk/svelte/field'
  import { Input } from '@ui-sdk/svelte/input'

  let { onadopt, label = 'Name your pet' }: { onadopt: (name: string) => Promise<void>; label?: string } = $props()

  const MAX_NAME_LENGTH = 20
  let name = $state('')
  let pending = $state(false)

  // Runs only once native validation passes.
  async function submit(event: SubmitEvent) {
    event.preventDefault()
    pending = true
    try {
      await onadopt(name)
    } finally {
      pending = false
    }
  }
</script>

<form class="adopt" onsubmit={submit}>
  <Field name="name">
    <FieldLabel>{label}</FieldLabel>
    <div class="row">
      <Input
        bind:value={name}
        required
        maxlength={MAX_NAME_LENGTH}
        pattern={String.raw`.*\S.*`}
        placeholder="Mochi"
        autocomplete="off"
      />
      <Button type="submit" disabled={pending} focusableWhenDisabled>
        <span aria-hidden="true" class="paw">🐾</span><span>Adopt</span>
      </Button>
    </div>
    <FieldDescription>{name.length} / {MAX_NAME_LENGTH}</FieldDescription>
    <FieldError match="valueMissing">Every pet needs a name.</FieldError>
    <FieldError match="patternMismatch">A name needs more than spaces.</FieldError>
  </Field>
</form>

<style>
  .adopt {
    width: 100%;
  }
  .row {
    display: flex;
    gap: 0.5rem;
  }
  .row :global([data-slot='input']) {
    flex: 1;
    height: 2.75rem;
    font-size: 1.05rem;
  }
  .row :global([data-slot='button']) {
    height: 2.75rem;
    padding-inline: 1.1rem;
    font-weight: 700;
  }
  .paw {
    display: inline-block;
    transition: transform 0.2s;
  }
  :global([data-slot='button']:hover) .paw {
    transform: rotate(-15deg) scale(1.15);
  }
  :global([data-slot='button'][data-disabled]) .paw {
    animation: wiggle 0.5s ease-in-out infinite alternate;
  }
  @keyframes wiggle {
    to {
      transform: rotate(20deg);
    }
  }
</style>
