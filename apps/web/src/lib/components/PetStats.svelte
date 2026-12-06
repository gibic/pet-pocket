<script lang="ts">
  import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from '@ui-sdk/svelte/meter'

  let { hunger, happiness }: { hunger: number; happiness: number } = $props()

  // Colour only: how worrying a reading looks, where 100 is the worst.
  const tone = (worry: number) => (worry >= 70 ? 'bad' : worry >= 40 ? 'warn' : 'good')

  const stats = $derived([
    { label: 'Hunger', icon: '🍖', value: hunger, tone: tone(hunger) },
    { label: 'Happiness', icon: '💖', value: happiness, tone: tone(100 - happiness) },
  ])
</script>

<div class="stats">
  {#each stats as stat (stat.label)}
    <Meter value={stat.value} data-tone={stat.tone}>
      <span class="icon" aria-hidden="true">{stat.icon}</span>
      <MeterLabel>{stat.label}</MeterLabel>
      <MeterValue />
      <MeterTrack>
        <MeterIndicator />
      </MeterTrack>
    </Meter>
  {/each}
</div>

<style>
  .stats {
    display: grid;
    gap: 1rem;
    width: 100%;
  }
  .stats :global([data-slot='meter']) {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    column-gap: 0.5rem;
    row-gap: 0.35rem;
    min-width: 0;
  }
  .icon {
    font-size: 1.1rem;
  }
  .stats :global([data-slot='meter-label']) {
    font-weight: 700;
  }
  .stats :global([data-slot='meter-value']) {
    font-variant-numeric: tabular-nums;
    font-weight: 700;
  }
  .stats :global([data-slot='meter-track']) {
    grid-column: 1 / -1;
    height: 0.9rem;
    border-radius: 999px;
    background: var(--track);
    overflow: hidden;
    box-shadow: inset 0 1px 2px rgb(0 0 0 / 0.15);
  }
  .stats :global([data-slot='meter-indicator']) {
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, color-mix(in oklab, var(--fill) 75%, white), var(--fill));
    transition:
      width 0.6s cubic-bezier(0.34, 1.56, 0.64, 1),
      background 0.4s;
  }
  .stats :global([data-tone='good']) {
    --fill: var(--good);
  }
  .stats :global([data-tone='warn']) {
    --fill: var(--warn);
  }
  .stats :global([data-tone='bad']) {
    --fill: var(--bad);
  }
  .stats :global([data-tone='bad'] [data-slot='meter-indicator']) {
    animation: throb 1.2s ease-in-out infinite;
  }
  @keyframes throb {
    50% {
      filter: brightness(1.25);
    }
  }
</style>
