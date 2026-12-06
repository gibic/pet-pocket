<script lang="ts">
  import type { Pet } from '../api/pets'

  export type Reaction = { kind: 'feed' | 'play'; id: number }

  let { pet, reaction = null }: { pet: Pet; reaction?: Reaction | null } = $props()

  // Looks only: the API owns the game rules, this just picks a face for the numbers it sends.
  const mood = $derived(
    pet.ranAway
      ? 'gone'
      : pet.hunger >= 70
        ? 'hungry'
        : pet.happiness <= 30
          ? 'sad'
          : pet.happiness >= 70
            ? 'happy'
            : 'okay',
  )
  const label = $derived(mood === 'gone' ? `${pet.name}’s empty bed` : `${pet.name} looks ${mood}`)
</script>

<div class="stage mood-{mood}">
  <svg viewBox="0 0 200 170" role="img" aria-label={label}>
    <ellipse class="shadow" cx="100" cy="152" rx="52" ry="8" />

    {#if mood === 'gone'}
      <path class="bed" d="M40 140 Q40 112 70 112 H130 Q160 112 160 140 Z" />
      <path class="blanket" d="M52 140 Q60 124 100 126 Q140 124 148 140 Z" />
      <g class="prints">
        {#each [0, 1, 2] as step (step)}
          <g transform="translate({150 + step * 16} {108 - step * 14}) rotate(-35)">
            <ellipse cx="0" cy="0" rx="3.5" ry="4.5" />
            <circle cx="-4" cy="-6" r="1.6" />
            <circle cx="0" cy="-8" r="1.6" />
            <circle cx="4" cy="-6" r="1.6" />
          </g>
        {/each}
      </g>
      <text class="question" x="100" y="92" text-anchor="middle">?</text>
    {:else}
      {#key reaction?.id}
        <g class="body react-{reaction?.kind ?? 'none'}">
          <g class="idle">
            <ellipse class="ear" cx="62" cy="52" rx="14" ry="22" transform="rotate(-20 62 52)" />
            <ellipse class="ear" cx="138" cy="52" rx="14" ry="22" transform="rotate(20 138 52)" />
            <path class="blob" d="M100 34 C150 34 168 78 166 112 C164 140 140 150 100 150 C60 150 36 140 34 112 C32 78 50 34 100 34 Z" />
            <ellipse class="belly" cx="100" cy="122" rx="36" ry="22" />
            <circle class="cheek" cx="62" cy="104" r="8" />
            <circle class="cheek" cx="138" cy="104" r="8" />

            {#if mood === 'happy'}
              <path class="line" d="M68 86 Q76 76 84 86 M116 86 Q124 76 132 86" />
              <path class="mouth" d="M84 102 Q100 122 116 102 Z" />
            {:else}
              <g class="eyes">
                <circle class="eye" cx="76" cy="86" r="7" />
                <circle class="eye" cx="124" cy="86" r="7" />
                <circle class="glint" cx="78.5" cy={mood === 'hungry' ? 81 : 83.5} r="2.2" />
                <circle class="glint" cx="126.5" cy={mood === 'hungry' ? 81 : 83.5} r="2.2" />
              </g>
              {#if mood === 'okay'}
                <path class="line" d="M88 106 Q100 114 112 106" />
              {:else if mood === 'sad'}
                <path class="line" d="M64 72 L84 78 M136 72 L116 78" />
                <path class="line" d="M88 112 Q100 102 112 112" />
                <path class="tear" d="M126 96 Q122 104 126 108 Q130 104 126 96 Z" />
              {:else}
                <ellipse class="mouth" cx="100" cy="108" rx="7" ry="8" />
                <path class="drool" d="M106 114 Q104 122 107 126 Q110 122 108 114 Z" />
              {/if}
            {/if}
          </g>
          {#if reaction}
            <g class="particles" aria-hidden="true">
              {#each [-1, 0, 1] as offset (offset)}
                <text x={100 + offset * 38} y="40" style="--i: {offset + 1}">
                  {reaction.kind === 'feed' ? '✨' : '💖'}
                </text>
              {/each}
            </g>
          {/if}
        </g>
      {/key}
    {/if}
  </svg>
</div>

<style>
  .stage {
    --pet: #ffb38a;
    --pet-ink: #5b2e1a;
    width: min(240px, 70vw);
    aspect-ratio: 200 / 170;
  }
  .mood-happy {
    --pet: #ffb38a;
  }
  .mood-okay {
    --pet: #f5c58f;
  }
  .mood-sad {
    --pet: #a9b8e8;
    --pet-ink: #232d57;
  }
  .mood-hungry {
    --pet: #e9cf9a;
  }
  svg {
    width: 100%;
    height: 100%;
    overflow: visible;
  }
  .shadow {
    fill: rgb(0 0 0 / 0.12);
  }
  .blob,
  .ear {
    fill: var(--pet);
    transition: fill 0.6s;
  }
  .belly {
    fill: rgb(255 255 255 / 0.4);
  }
  .cheek {
    fill: #ff6b8a;
    opacity: 0.45;
  }
  .eye,
  .mouth {
    fill: var(--pet-ink);
  }
  .glint {
    fill: white;
  }
  .line {
    fill: none;
    stroke: var(--pet-ink);
    stroke-width: 4;
    stroke-linecap: round;
  }
  .tear,
  .drool {
    fill: #7cc4ff;
  }
  .bed {
    fill: color-mix(in oklab, var(--ui-primary) 35%, var(--surface));
  }
  .blanket {
    fill: color-mix(in oklab, var(--ui-primary) 60%, var(--surface));
  }
  .prints {
    fill: var(--ui-muted-foreground);
    opacity: 0.6;
  }
  .question {
    font-size: 36px;
    font-weight: 800;
    fill: var(--ui-muted-foreground);
  }

  .body,
  .idle,
  .eyes,
  .tear,
  .drool,
  .question {
    transform-box: fill-box;
    transform-origin: 50% 100%;
  }
  .eyes {
    transform-origin: 50% 50%;
    animation: blink 4s infinite;
  }
  .idle {
    animation: breathe 2.6s ease-in-out infinite;
  }
  .mood-happy .idle {
    animation: bounce 1.1s ease-in-out infinite;
  }
  .mood-sad .idle {
    animation-duration: 4s;
  }
  .mood-hungry .idle {
    animation: rumble 0.25s linear infinite alternate;
  }
  .tear {
    animation: drip 2s ease-in infinite;
  }
  .drool {
    animation: drip 1.6s ease-in-out infinite alternate;
  }
  .question {
    animation: float 2s ease-in-out infinite alternate;
  }
  .react-feed {
    animation: munch 0.6s ease-in-out;
  }
  .react-play {
    animation: hop 0.7s cubic-bezier(0.3, 1.6, 0.5, 1);
  }
  .particles text {
    font-size: 22px;
    opacity: 0;
    animation: rise 1s ease-out calc(var(--i) * 90ms) forwards;
  }

  @keyframes breathe {
    50% {
      transform: scale(1.03, 0.97);
    }
  }
  @keyframes bounce {
    0%,
    100% {
      transform: translateY(0) scale(1.03, 0.97);
    }
    50% {
      transform: translateY(-8px) scale(0.98, 1.02);
    }
  }
  @keyframes rumble {
    to {
      transform: translateX(1.5px);
    }
  }
  @keyframes blink {
    0%,
    94%,
    100% {
      transform: scaleY(1);
    }
    97% {
      transform: scaleY(0.1);
    }
  }
  @keyframes drip {
    from {
      transform: translateY(0);
      opacity: 1;
    }
    to {
      transform: translateY(10px);
      opacity: 0.2;
    }
  }
  @keyframes float {
    to {
      transform: translateY(-6px);
    }
  }
  @keyframes munch {
    20%,
    60% {
      transform: scale(1.12, 0.88);
    }
    40%,
    80% {
      transform: scale(0.95, 1.05);
    }
  }
  @keyframes hop {
    40% {
      transform: translateY(-28px) rotate(-6deg);
    }
    70% {
      transform: translateY(0) scale(1.1, 0.9);
    }
  }
  @keyframes rise {
    0% {
      opacity: 0;
      transform: translateY(10px) scale(0.6);
    }
    30% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      transform: translateY(-30px) scale(1.2);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .stage :global(*) {
      animation: none !important;
    }
    .particles text {
      opacity: 1;
    }
  }
</style>
