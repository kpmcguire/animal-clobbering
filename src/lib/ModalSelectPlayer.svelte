<script>
  let { messageTextTitle, startingCharacters, initPlayer } = $props();
</script>

<div class="modal absolute w-full h-full top-0 left-0 flex items-center justify-center">
  <div class="modal-overlay absolute w-full h-full bg-black opacity-25 top-0 left-0 cursor-pointer"></div>
  <div class="absolute md:w-1/2 bg-white rounded shadow-lg items-center justify-center text-center z-10 p-5">
    <p class="text-2xl"><span class="text-blue-400 font-bold">{messageTextTitle}</span></p>

    <div class="button-group-player-select">
      {#each startingCharacters as sc}
        <button type="button" class="button-default" onclick={() => initPlayer(sc)}>
          <div class="button-inner">
            <img class="inline-block" src={sc.icon_uri} width="50" alt={sc.name['name-USen']} />
            {sc.name['name-USen']}
          </div>
        </button>
      {/each}
    </div>
  </div>
</div>
