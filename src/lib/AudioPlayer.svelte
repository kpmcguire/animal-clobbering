<script>
  import battleMusicFileM4a from '../audio/battle.m4a';
  import soundOn from '../images/icon-sound-on.svg?raw';
  import soundOff from '../images/icon-sound-off.svg?raw';

  let { audioEnabled, toggleAudio } = $props();
  let musicEl;

  $effect(() => {
    if (!musicEl) return;
    if (audioEnabled) {
      musicEl.play().catch(() => {});
    } else {
      musicEl.pause();
    }
  });
</script>

<audio bind:this={musicEl} class="music-player" loop preload="auto">
  <source src={battleMusicFileM4a} type="audio/mp4" />
</audio>

<button
  type="button"
  class="button-audio-toggle"
  aria-label={audioEnabled ? 'Mute audio' : 'Enable audio'}
  onclick={toggleAudio}
>
  <div class="button-inner svg-icon">
    {@html audioEnabled ? soundOn : soundOff}
  </div>
</button>
