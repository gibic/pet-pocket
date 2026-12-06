<script lang="ts">
  import type { Pet } from '../api/pets'
  import PetActions from './PetActions.svelte'
  import PetAdoptForm from './PetAdoptForm.svelte'
  import PetAvatar, { type Reaction } from './PetAvatar.svelte'
  import PetStats from './PetStats.svelte'
  import RunawayNotice from './RunawayNotice.svelte'

  type Props = {
    pet: Pet
    onfeed: () => Promise<void>
    onplay: () => Promise<void>
    onadopt: (name: string) => Promise<void>
  }
  let { pet, onfeed, onplay, onadopt }: Props = $props()

  let reaction = $state<Reaction | null>(null)
  let announcement = $state('')

  function care(kind: Reaction['kind'], action: () => Promise<void>) {
    return async () => {
      const before = pet
      await action()
      // An unchanged pet means the request failed; the page shows that error.
      if (pet === before) return
      reaction = { kind, id: (reaction?.id ?? 0) + 1 }
      announcement = pet.ranAway
        ? `${pet.name} ran away.`
        : kind === 'feed'
          ? `${pet.name} ate. Hunger ${pet.hunger}%.`
          : `${pet.name} played. Happiness ${pet.happiness}%.`
    }
  }
</script>

<article class="card" class:gone={pet.ranAway}>
  <h2>{pet.name}</h2>
  <PetAvatar {pet} {reaction} />
  <PetStats hunger={pet.hunger} happiness={pet.happiness} />
  {#if pet.ranAway}
    <RunawayNotice name={pet.name} />
    <PetAdoptForm {onadopt} label="Adopt a new pet" />
  {:else}
    <PetActions onfeed={care('feed', onfeed)} onplay={care('play', onplay)} />
  {/if}
  <p role="status" class="visually-hidden">{announcement}</p>
</article>

<style>
  .card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.25rem;
    width: min(100%, 26rem);
    box-sizing: border-box;
    padding: 1.75rem;
    border-radius: 2rem;
    background: var(--surface);
    box-shadow: var(--card-shadow);
  }
  h2 {
    margin: 0;
    font-size: 2rem;
    letter-spacing: -0.02em;
  }
  .gone h2 {
    color: var(--ui-muted-foreground);
  }
  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
