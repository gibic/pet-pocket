<script lang="ts">
  import { Button } from '@ui-sdk/svelte/button'

  let { onfeed, onplay }: { onfeed: () => Promise<void>; onplay: () => Promise<void> } = $props()
</script>

<div class="actions">
  <Button onclick={() => onfeed()} pendingAnnouncement="Feeding">
    <span class="emoji" aria-hidden="true">🍖</span><span>Feed</span>
  </Button>
  <Button onclick={() => onplay()} pendingAnnouncement="Playing">
    <span class="emoji" aria-hidden="true">🧶</span><span>Play</span>
  </Button>
</div>

<style>
  .actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.75rem;
    width: 100%;
  }
  .actions :global([data-slot='button']) {
    height: auto;
    flex-direction: column;
    gap: 0.25rem;
    padding: 0.8rem;
    font-size: 1rem;
    font-weight: 700;
    border-radius: 1rem;
    border: 2px solid var(--ui-input);
    background: var(--surface);
    box-shadow: 0 4px 0 var(--ui-input);
    transition:
      transform 0.1s,
      box-shadow 0.1s,
      border-color 0.2s;
  }
  .actions :global([data-slot='button']:hover) {
    border-color: var(--ui-primary);
  }
  .actions :global([data-slot='button']:active) {
    transform: translateY(3px);
    box-shadow: 0 1px 0 var(--ui-input);
  }
  .emoji {
    font-size: 1.75rem;
    line-height: 1;
    transition: transform 0.2s;
  }
  :global([data-slot='button']:hover) .emoji {
    transform: scale(1.15) rotate(-8deg);
  }
  :global([data-slot='button'][data-pending]) .emoji {
    animation: bob 0.4s ease-in-out infinite alternate;
  }
  @keyframes bob {
    to {
      transform: translateY(-4px) rotate(8deg);
    }
  }
</style>
