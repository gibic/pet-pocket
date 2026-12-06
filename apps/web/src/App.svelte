<script lang="ts">
  import { createPetApi } from './lib/api/pets'
  import PetAdoptForm from './lib/components/PetAdoptForm.svelte'
  import PetCard from './lib/components/PetCard.svelte'
  import { createPetState } from './lib/state/pet.svelte'

  const petState = createPetState(createPetApi())
</script>

<main>
  <header>
    <span class="logo" aria-hidden="true">🐣</span>
    <span class="brand">Pocket Pet</span>
  </header>

  {#if petState.pet}
    <PetCard pet={petState.pet} onfeed={petState.feed} onplay={petState.play} onadopt={petState.create} />
  {:else}
    <section class="welcome">
      <div class="egg" aria-hidden="true">🥚</div>
      <h1>Someone is about to hatch</h1>
      <p>Give them a name. Feed them when they’re hungry, play when they’re glum, and don’t let hunger reach 100.</p>
      <PetAdoptForm onadopt={petState.create} />
    </section>
  {/if}

  <div class="toast" role="alert">
    {#if petState.error}<p>{petState.error}</p>{/if}
  </div>
</main>

<style>
  main {
    min-height: 100svh;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2rem;
    padding: 1.5rem 1rem 4rem;
    box-sizing: border-box;
  }
  header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-weight: 800;
    font-size: 1.1rem;
  }
  .logo {
    font-size: 1.5rem;
  }
  .welcome {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    width: min(100%, 26rem);
    padding: 2rem 1.75rem;
    box-sizing: border-box;
    border-radius: 2rem;
    background: var(--surface);
    box-shadow: var(--card-shadow);
    text-align: center;
  }
  h1 {
    margin: 0;
    font-size: 1.6rem;
    line-height: 1.2;
    letter-spacing: -0.02em;
  }
  p {
    margin: 0;
    color: var(--ui-muted-foreground);
  }
  .egg {
    font-size: 4.5rem;
    line-height: 1;
    animation: wobble 2.4s ease-in-out infinite;
    transform-origin: 50% 90%;
  }
  @keyframes wobble {
    0%,
    60%,
    100% {
      transform: rotate(0);
    }
    70% {
      transform: rotate(-12deg);
    }
    80% {
      transform: rotate(10deg);
    }
    90% {
      transform: rotate(-5deg);
    }
  }
  .toast {
    position: fixed;
    bottom: 1.25rem;
    left: 50%;
    translate: -50% 0;
  }
  .toast p {
    padding: 0.75rem 1.1rem;
    border-radius: 999px;
    background: var(--ui-destructive);
    color: white;
    font-weight: 600;
    box-shadow: var(--card-shadow);
  }
  @media (prefers-reduced-motion: reduce) {
    .egg {
      animation: none;
    }
  }
</style>
