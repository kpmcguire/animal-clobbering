<script>
  let { taunt, name, textColor, bubbleColor } = $props();
</script>

<div class="speech-bubble-wrapper-wrapper">
  <div class="speech-bubble-wrapper">
    <div
      class="name"
      style:clip-path="url('#bean')"
      style:background-color={bubbleColor}
      style:color={textColor}
    >{name}</div>
    <div class="speech-bubble" style:clip-path="url('#bread')">
      <div class="content">{taunt}</div>
    </div>
  </div>
</div>
