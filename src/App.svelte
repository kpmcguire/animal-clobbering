<script>
  import { onMount } from 'svelte';
  import './scss/App.scss';
  import './scss/_fonts.scss';

  import Character from './lib/Character.svelte';
  import Modal from './lib/Modal.svelte';
  import ModalSelectPlayer from './lib/ModalSelectPlayer.svelte';
  import Dialog from './lib/Dialog.svelte';
  import AudioPlayer from './lib/AudioPlayer.svelte';
  import {
    INITIAL_TAUNTS,
    createFighter,
    diceRoll,
    personalityModifier,
    randomCharacter,
    sleep,
  } from './lib/game.js';

  import blobSvg from './images/blob.svg?raw';
  import videoOn from './images/icon-film-on.svg?raw';
  import videoOff from './images/icon-film-off.svg?raw';

  import attack1 from './audio/attack1.m4a';
  import enemyHit from './audio/enemyhit.m4a';
  import enemyAttack from './audio/enemyattack.m4a';
  import bump from './audio/bump.m4a';
  import win from './audio/enemydie.m4a';
  import heal1 from './audio/heal.m4a';
  import statsup from './audio/statsup.m4a';
  import ailment from './audio/ailment.m4a';

  let characters = {};
  let startingCharacters = $state([]);
  let player = $state({});
  let enemy = $state({});
  let playerAnim = $state('');
  let enemyAnim = $state('');
  let showEnemyIntent = $state(true);
  let selectedTaunt = $state('');
  let loadError = $state('');
  let game = $state({
    playerDead: true,
    enemyDead: false,
    audioEnabled: false,
    streak: 1,
    bgChoice: '',
    introShown: false,
    videoPlaying: false,
    disabled: true,
  });

  let sfxPlayer;
  let turnId = 0;

  const tauntPool = $derived([...INITIAL_TAUNTS, player['catch-phrase']].filter(Boolean));
  const appClass = $derived(
    ['App', game.bgChoice, game.videoPlaying ? '' : 'static'].filter(Boolean).join(' ')
  );

  onMount(async () => {
    try {
      const response = await fetch('/api/villagers.json');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      characters = await response.json();
    } catch {
      loadError = 'Could not load villager data. Please reload the page.';
      return;
    }

    game.bgChoice = `bg${diceRoll(1, 3)}`;
    enemyApproaches();
    chooseStartingCharacters();
  });

  async function pause(ms, id) {
    await sleep(ms);
    return id === turnId;
  }

  function playAudio(src) {
    if (game.audioEnabled && sfxPlayer) {
      sfxPlayer.src = src;
      sfxPlayer.play().catch(() => {});
    }
  }

  function resetStats() {
    player.power = 10;
    player.defense = 10;
    enemy.power = 10;
    enemy.defense = 10;
  }

  function chooseStartingCharacters() {
    const keys = Object.keys(characters);
    for (let i = keys.length - 1; i > 0; i--) {
      const j = diceRoll(0, i);
      [keys[i], keys[j]] = [keys[j], keys[i]];
    }
    startingCharacters = keys.slice(0, 3).map((key) => characters[key]);
  }

  function enemyApproaches() {
    const villager = randomCharacter(characters);
    if (!villager) return;
    enemy = createFighter(villager);
    enemyChooseAction();
  }

  function enemyChooseAction() {
    const roll = diceRoll(1, 5);
    if (roll <= 3) {
      enemy.action = 'attack';
    } else if (roll === 4) {
      enemy.action = 'defend';
      enemy.defense = enemy.defense + 10 + diceRoll(1, 6) + game.streak;
    } else {
      enemy.action = 'nothing';
    }
  }

  function initPlayer(char) {
    turnId++;
    player = createFighter(char);
    game.playerDead = false;
    game.disabled = false;
    game.streak = 1;
    selectedTaunt = '';
    playerAnim = '';
    enemyAnim = '';
    showEnemyIntent = true;
  }

  async function initEnemy() {
    const id = ++turnId;
    game.enemyDead = false;
    game.disabled = false;
    resetStats();
    selectedTaunt = '';
    playerAnim = '';
    enemyAnim = 'disappear';
    showEnemyIntent = false;
    enemyApproaches();

    if (await pause(500, id)) {
      enemyAnim = '';
      showEnemyIntent = true;
    }
  }

  function handleEnemyDead() {
    turnId++;
    enemy.hitPoints = 0;
    game.enemyDead = true;
    game.disabled = true;
    game.streak += 1;
    playerAnim = '';
    enemyAnim = 'disappear';
    resetStats();
    playAudio(win);
  }

  function handlePlayerDead() {
    turnId++;
    player.hitPoints = 0;
    game.playerDead = true;
    game.disabled = true;
    playerAnim = '';
    enemyAnim = '';
    resetStats();
    chooseStartingCharacters();
  }

  function applyEnemyDamage(amount) {
    enemy.hitPoints = Math.max(0, enemy.hitPoints - amount);
    if (enemy.hitPoints <= 0) handleEnemyDead();
  }

  function applyPlayerDamage(amount) {
    player.hitPoints = Math.max(0, player.hitPoints - amount);
    if (player.hitPoints <= 0) handlePlayerDead();
  }

  async function attack() {
    const id = ++turnId;
    enemyChooseAction();
    playAudio(attack1);
    showEnemyIntent = false;
    game.disabled = true;

    if (diceRoll(1, 3) === 3) {
      selectedTaunt = tauntPool[diceRoll(0, tauntPool.length - 1)];
    }

    player.power = (player.power + game.streak) * personalityModifier(player, enemy);
    playerAnim = 'moveright';

    if (!(await pause(400, id))) return;
    enemyAnim = 'moveright';

    const playerAttackPower = diceRoll(1, 6);
    const thisAttack = Math.max(0, playerAttackPower + player.power);
    const enemyDefense = Math.min(enemy.defense, thisAttack);
    applyEnemyDamage(thisAttack - enemyDefense);

    if (!(await pause(50, id))) return;
    playAudio(enemyHit);

    if (!(await pause(550, id))) return;
    playerAnim = '';

    if (!(await pause(200, id))) return;
    selectedTaunt = '';

    if (!(await pause(100, id))) return;
    enemyAnim = '';
    await enemyAction(id);
  }

  async function defend() {
    const id = ++turnId;
    enemyChooseAction();
    showEnemyIntent = false;
    game.disabled = true;
    playerAnim = 'movedown';
    playAudio(statsup);

    player.defense = 10 + diceRoll(1, 6);
    player.power = 0;

    if (!(await pause(1000, id))) return;
    playerAnim = '';

    if (!(await pause(300, id))) return;
    await enemyAction(id);
  }

  async function heal() {
    const id = ++turnId;
    enemyChooseAction();
    showEnemyIntent = false;
    game.disabled = true;
    playerAnim = 'moveup';
    playAudio(heal1);

    player.hitPoints = Math.min(player.maxHitPoints, player.hitPoints + 10 + diceRoll(1, 10));

    if (!(await pause(1000, id))) return;
    playerAnim = '';

    if (!(await pause(300, id))) return;
    await enemyAction(id);
  }

  function finishTurn() {
    playerAnim = '';
    enemyAnim = '';
    showEnemyIntent = true;
    resetStats();
    game.disabled = false;
  }

  async function enemyAction(id) {
    switch (enemy.action) {
      case 'attack': {
        playAudio(enemyAttack);
        enemyAnim = 'moveleft';

        enemy.power =
          (enemy.power + game.streak + 5) * personalityModifier(enemy, player);

        if (!(await pause(600, id))) return;
        playerAnim = 'moveleft';

        const enemyAttackPower = diceRoll(1, 6);
        const thisAttack = Math.max(0, enemyAttackPower + enemy.power - player.defense);
        const playerDefense = Math.min(player.defense, thisAttack);
        applyPlayerDamage(thisAttack - playerDefense);
        playAudio(bump);

        if (!(await pause(400, id))) return;
        enemyAnim = '';

        if (!(await pause(100, id))) return;
        finishTurn();
        break;
      }
      case 'defend':
        enemyAnim = 'movedown';
        playAudio(statsup);

        if (!(await pause(1100, id))) return;
        finishTurn();
        break;
      case 'nothing':
        playAudio(ailment);
        enemyAnim = 'confused';

        if (!(await pause(1100, id))) return;
        finishTurn();
        break;
      default:
        if (!(await pause(1100, id))) return;
        finishTurn();
    }
  }

  function restartGame() {
    turnId++;
    player = {};
    playerAnim = '';
    enemyAnim = '';
    selectedTaunt = '';
    showEnemyIntent = true;
    game.playerDead = true;
    game.enemyDead = false;
    game.streak = 1;
    game.introShown = false;
    game.disabled = true;
    enemyApproaches();
    chooseStartingCharacters();
  }

  function toggleAudio() {
    game.audioEnabled = !game.audioEnabled;
  }

  function toggleVideoPlaying() {
    game.videoPlaying = !game.videoPlaying;
  }
</script>

<div class={appClass}>
  <header class="app-header wood-texture">
    <h1>Animal <wbr /> Clobbering</h1>

    <audio bind:this={sfxPlayer} class="sfx-player" preload="auto"></audio>

    <div class="header-buttons">
      <AudioPlayer audioEnabled={game.audioEnabled} {toggleAudio} />
      <button
        class="button-video-toggle"
        aria-label={game.videoPlaying ? 'Pause animated background' : 'Play animated background'}
        onclick={toggleVideoPlaying}
      >
        <div class="button-inner svg-icon">
          {@html game.videoPlaying ? videoOn : videoOff}
        </div>
      </button>
    </div>
  </header>

  <main>
    <div class="hide-me">{@html blobSvg}</div>

    {#if loadError}
      <Modal
        messageTextTitle="Uh oh"
        messageTextBody={loadError}
        buttonText="Retry"
        buttonAction={() => location.reload()}
      />
    {:else if game.enemyDead && game.streak > 20}
      <Modal
        messageTextTitle="It's over"
        messageTextBody="All the other animals are dead. And you killed them. You are the ultimate champion."
        buttonText="Play again"
        buttonAction={restartGame}
      />
    {:else if game.enemyDead}
      <Modal
        messageTextTitle="You won!"
        messageTextBody="The carnage must continue..."
        buttonText="Go again?"
        buttonAction={initEnemy}
      />
    {/if}

    {#if game.playerDead && startingCharacters[0] && game.introShown}
      <ModalSelectPlayer
        messageTextTitle="Choose your combatant"
        {startingCharacters}
        {initPlayer}
      />
    {/if}

    {#if !game.introShown && !loadError}
      <Modal
        messageTextTitle="Animal Clobbering"
        messageTextBody="The time for polite chatting and gift-giving is over."
        buttonText="Commence the bloodbath!"
        buttonAction={() => (game.introShown = true)}
      />
    {/if}

    <div class="grid grid-cols-11 battle-arena mx-auto max-w-5xl">
      <div class="player-character-wrapper col-span-5">
        {#if player.name && player.image_uri}
          <Character
            char={player}
            textColor={player['text-color']}
            bubbleColor={player['bubble-color']}
            anim={playerAnim}
          />
          <div class="player-action-buttons">
            <button type="button" class="button-attack" onclick={attack} disabled={game.disabled}>
              <div class="button-inner">
                <span class="icon icon-attack"></span>
                <span class="button-text">Attack</span>
              </div>
            </button>&nbsp;
            <button type="button" class="button-defend" onclick={defend} disabled={game.disabled}>
              <div class="button-inner">
                <span class="icon icon-defend"></span>
                <span class="button-text">Defend</span>
              </div>
            </button>&nbsp;
            <button type="button" class="button-heal" onclick={heal} disabled={game.disabled}>
              <div class="button-inner">
                <span class="icon icon-heal"></span>
                <span class="button-text">Heal</span>
              </div>
            </button>
          </div>
        {/if}

        {#if selectedTaunt}
          <Dialog
            taunt={selectedTaunt}
            name={player.name['name-USen']}
            textColor={player['text-color']}
            bubbleColor={player['bubble-color']}
          />
        {/if}
      </div>

      <div class="no-mans-land col-span-1">
        <div class="knock-out-wrapper">KO</div>
      </div>

      <div class="enemy-character-wrapper col-span-5">
        {#if enemy.name && enemy.image_uri}
          <Character
            char={enemy}
            textColor={enemy['text-color']}
            bubbleColor={enemy['bubble-color']}
            anim={enemyAnim}
            showActions={showEnemyIntent}
          />
        {/if}
      </div>
    </div>
  </main>

  <footer class="wood-texture vertically-centered">
    <small>A DIY project from <a href="https://kpmcguire.github.io">Kevin McGuire</a></small>
  </footer>
</div>
