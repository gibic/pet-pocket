<script lang="ts">
  let { name }: { name: string } = $props()
</script>

<section class="notice">
  <h3>{name} ran away</h3>
  <p>
    {name} got too hungry and left to find food. A pet that ran away can’t be fed or played with.
  </p>
</section>

<style>
  .notice {
    width: 100%;
    box-sizing: border-box;
    padding: 1rem 1.25rem;
    border-radius: 1rem;
    border: 2px dashed var(--bad);
    background: color-mix(in oklab, var(--bad) 10%, transparent);
    text-align: center;
  }
  h3 {
    margin: 0 0 0.25rem;
    font-size: 1.25rem;
  }
  p {
    margin: 0;
  }
</style>
