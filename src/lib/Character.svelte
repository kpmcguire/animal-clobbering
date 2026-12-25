<script>
  let { char, textColor, bubbleColor, anim = '', showActions = true } = $props();
</script>

<p
  class="player-name"
  style:clip-path="url('#bean')"
  style:background-color={bubbleColor}
  style:color={textColor}
>
  {char.name['name-USen']}
</p>

<progress class="player-hp-meter" max={char.maxHitPoints} value={char.hitPoints}></progress>

<ul>
  <li style="display: none">HP: {char.hitPoints}/{char.maxHitPoints}</li>
  <li style="display: none">AT: {char.power}/{char.defense}</li>
</ul>

<div class="image-wrapper">
  <img
    class={['w-64', 'mx-auto', anim]}
    src={char.icon_uri}
    alt={char.name['name-USen']}
  />
</div>

{#if showActions}
  <div class="player-action-buttons">
    {#if char.action === 'attack'}
      <button type="button" class="button-attack" aria-label="Enemy intends to attack">
        <div class="button-inner"><span class="icon icon-attack"></span></div>
      </button>
    {/if}
    {#if char.action === 'defend'}
      <button type="button" class="button-defend" aria-label="Enemy intends to defend">
        <div class="button-inner"><span class="icon icon-defend"></span></div>
      </button>
    {/if}
    {#if char.action === 'nothing'}
      <button type="button" class="button-nothing" aria-label="Enemy intends to do nothing">
        <div class="button-inner"><span class="icon icon-nothing"></span></div>
      </button>
    {/if}
  </div>
{/if}
