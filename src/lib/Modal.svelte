<script>
  let { messageTextTitle, messageTextBody, buttonText, buttonAction } = $props();
</script>

<div class="modal absolute w-full h-full top-0 left-0 flex items-center justify-center">
  <div class="modal-overlay absolute w-full h-full bg-black opacity-25 top-0 left-0 cursor-pointer"></div>
  <div class="absolute md:w-1/2 bg-white rounded shadow-lg items-center justify-center text-center z-10 p-5">
    <p class="text-2xl"><span class="text-blue-400 font-bold">{messageTextTitle}</span></p>
    <div>
      <p class="text-xl text-green-400">{messageTextBody}</p>
      <button
        type="button"
        class="bg-green-600 hover:bg-green-800 text-white font-bold py-2 px-6 my-4 text-xl rounded"
        onclick={buttonAction}
      >{buttonText}</button>
    </div>
  </div>
</div>
