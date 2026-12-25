import { loadMusicPlaylist } from './music-library';
import { CREDITS_END_SECONDS } from '../data/credits';
import type { AchievementId } from '../data/achievements';
import { CHANGE_EVENT, getAchievements, prefersReducedMotion, recordCreditsWatched, unlockAchievement } from './site-state';

const FLYING_PRAXOR_ACHIEVEMENT: AchievementId = 'creditsFlyingPraxor';
const ENDING_GLIDE_SECONDS = 5;
const FADE_SECONDS = 5;
const AUDIO_VOLUME = .72;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const randomBetween = (min: number, max: number) => min + Math.random() * (max - min);
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

export const initializeCreditsSequence = (baseUrl: string) => {
  const screen = document.querySelector<HTMLElement>('[data-credits-screen]');
  if (!screen || screen.dataset.initialized === 'true') return;
  screen.dataset.initialized = 'true';
  const find = <T extends Element = HTMLElement>(name: string) => screen.querySelector<T>(`[data-${name}]`)!;
  const viewport = find('credits-viewport');
  const ending = find('credits-ending');
  const controls = find('credits-controls');
  const closeButton = find<HTMLButtonElement>('credits-close');
  const muteButton = find<HTMLButtonElement>('credits-mute');
  const startButton = find<HTMLButtonElement>('credits-start');
  const endPanel = find('credits-end');
  const againButton = find<HTMLButtonElement>('credits-again');
  const returnButton = find<HTMLButtonElement>('credits-return');
  const progressBar = find('credits-progress');
  const timeLabel = find('credits-time');
  const flyingPraxor = find<HTMLButtonElement>('flying-praxor');
  const creditsAudio = find<HTMLAudioElement>('credits-audio');
  const wire = find('praxor-wire');
  const loot = find('praxor-loot');
  const ghosts = Array.from(screen.querySelectorAll<HTMLImageElement>('[data-praxor-ghost]'));
  const scenes = Array.from(screen.querySelectorAll<HTMLElement>('[data-start]'));

  const lifecycle = new AbortController();
  const { signal } = lifecycle;
  const reducedMotion = prefersReducedMotion();
  const cameo = document.querySelector<HTMLElement>('[data-cameo]');

  // Each alt character rolls a height, speed and rest once per visit, then sticks with them.
  const hop = (image: HTMLElement) => {
    const height = randomBetween(8, 30);
    const air = randomBetween(260, 800);
    const total = air + randomBetween(0, 600);
    image.animate(
      [
        { offset: 0, transform: 'translateY(0)', easing: 'ease-out' },
        { offset: air / 2 / total, transform: `translateY(-${height}px)`, easing: 'ease-in' },
        { offset: air / total, transform: 'translateY(0)' },
        { offset: 1, transform: 'translateY(0)' },
      ],
      { duration: total, delay: -randomBetween(0, total), iterations: Infinity },
    );
  };
  if (!reducedMotion) {
    document.querySelectorAll<HTMLElement>('.lineup .cast-card img').forEach(hop);
  }
  let controlsTimer = 0;
  let flybyTimer = 0;
  let flybyFrame = 0;
  let presentationFrame = 0;
  let startedAt = 0;
  let started = false;
  let useSongClock = false;
  let isLeaving = false;
  let isCleaningUp = false;
  let counted = false;

  const revealControls = () => {
    if (signal.aborted) return;
    controls.dataset.visible = 'true';
    window.clearTimeout(controlsTimer);
    controlsTimer = window.setTimeout(() => {
      if (!controls.matches(':focus-within')) controls.dataset.visible = 'false';
    }, 4200);
  };

  // The name he is currently running off with, if any.
  let stolen: HTMLElement | null = null;

  const hideFlyingPraxor = () => {
    if (stolen) stolen.style.visibility = '';
    stolen = null;
    loot.hidden = true;
    if (flybyFrame) cancelAnimationFrame(flybyFrame);
    flybyFrame = 0;
    flyingPraxor.hidden = true;
    flyingPraxor.disabled = true;
    flyingPraxor.dataset.visible = 'false';
    flyingPraxor.setAttribute('aria-hidden', 'true');
    viewport.style.transform = '';
    wire.hidden = true;
    ghosts.forEach((ghost) => { ghost.hidden = true; });
  };

  const cleanup = () => {
    if (isCleaningUp) return;
    isCleaningUp = true;
    lifecycle.abort();
    window.clearTimeout(controlsTimer);
    window.clearTimeout(flybyTimer);
    if (presentationFrame) cancelAnimationFrame(presentationFrame);
    hideFlyingPraxor();
    creditsAudio.pause();
    creditsAudio.removeAttribute('src');
    creditsAudio.load();
  };

  const leaveCredits = () => {
    if (isLeaving || signal.aborted) return;
    isLeaving = true;
    const referrer = document.referrer;
    cleanup();
    if (referrer && new URL(referrer).origin === window.location.origin && window.history.length > 1) window.history.back();
    else window.location.assign(baseUrl);
  };

  const isFlybySuppressed = () => getAchievements().some((achievement) => achievement.id === FLYING_PRAXOR_ACHIEVEMENT && achievement.unlocked);

  // One catch game is picked each time the credits open: wire, dash, toss or thief.
  const showFlyingPraxor = (retry?: 'thief') => {
    if (isFlybySuppressed() || signal.aborted || isLeaving) return;
    const bounds = viewport.getBoundingClientRect();
    flyingPraxor.hidden = false;
    const size = flyingPraxor.getBoundingClientRect().width || 112;
    const fromLeft = Math.random() < .5;
    const direction = fromLeft ? 1 : -1;
    const startX = fromLeft ? -size : bounds.width;
    const endX = fromLeft ? bounds.width : -size;
    const floorY = bounds.height - size - 6;
    const games = ['wire', 'dash', 'toss', 'thief'] as const;
    const game = retry ?? games[Math.floor(Math.random() * games.length)];
    // The thief needs a name near the middle of the screen to steal.
    let target: HTMLElement | undefined;
    if (game === 'thief' && !reducedMotion) {
      const names = Array.from(screen.querySelectorAll<HTMLElement>('[data-active="true"] dd, [data-active="true"] li')).filter((name) => {
        const rect = name.getBoundingClientRect();
        return rect.top > bounds.height * .35 && rect.top < bounds.height * .75;
      });
      target = names[Math.floor(Math.random() * names.length)];
      if (!target) {
        flyingPraxor.hidden = true;
        flybyTimer = window.setTimeout(() => showFlyingPraxor('thief'), 500);
        return;
      }
    }
    const textRect = () => {
      const range = document.createRange();
      range.selectNodeContents(target!);
      return range.getBoundingClientRect();
    };
    let grabX = 0;
    let grabY = 0;
    const duration = { wire: 4_500, dash: 2_600, toss: 4_400, thief: 4_600 }[game];
    const exit = Math.random() < .5 ? -1 : 1;
    const startedAt = performance.now();
    const history: { at: number; x: number; y: number; turn: number }[] = [];
    const catImage = flyingPraxor.querySelector('img')!;
    ghosts.forEach((ghost) => { ghost.src = catImage.src; ghost.style.width = `${size}px`; });

    const setClickable = (clickable: boolean) => {
      flyingPraxor.disabled = !clickable;
      flyingPraxor.style.pointerEvents = clickable ? 'auto' : 'none';
    };
    const place = (x: number, y: number, turn: number, scaleX = 1, scaleY = 1) => {
      flyingPraxor.style.transform = `translate3d(${x}px,${y}px,0) rotate(${turn}deg) scale(${scaleX},${scaleY})`;
    };

    flyingPraxor.style.left = '0px';
    flyingPraxor.style.top = '0px';
    flyingPraxor.style.opacity = '1';
    flyingPraxor.style.visibility = 'visible';
    flyingPraxor.dataset.visible = 'true';
    flyingPraxor.setAttribute('aria-hidden', 'false');

    if (reducedMotion) {
      place(randomBetween(16, bounds.width - size - 16), floorY, 0);
      setClickable(true);
      flybyTimer = window.setTimeout(hideFlyingPraxor, 3_300);
      return;
    }

    const step = (timestamp: number) => {
      if (signal.aborted || isFlybySuppressed()) return hideFlyingPraxor();
      const t = timestamp - startedAt;
      const part = (from: number, to: number) => clamp((t - from) / (to - from), 0, 1);
      let x = startX;
      let y = floorY;
      let turn = 0;
      let scaleX = 1;
      let scaleY = 1;
      let clickable = true;
      let ghostStrength = 0;
      let shake = 0;

      if (game === 'wire') {
        // Reeled across the top: catch him before he leaves.
        x = startX + (endX - startX) * part(0, duration);
        y = bounds.height * .16 + Math.sin(t / 300) * 10;
        turn = Math.sin(t / 240) * 16;
      } else if (game === 'dash') {
        // Zooms across with afterimages.
        x = startX + (endX - startX) * part(0, duration);
        y = bounds.height * .48 + Math.sin(t / 210) * bounds.height * .18;
        turn = Math.cos(t / 210) * 14;
        ghostStrength = .4;
      } else if (game === 'toss') {
        // Hurled in from off screen, slams the far wall, barrels down, then rocks back and rolls away.
        const wallX = fromLeft ? bounds.width - size : 0;
        const wallY = bounds.height * .34;
        const floorX = clamp(wallX - direction * size * 1.6, 0, bounds.width - size);
        clickable = t >= 1_500 && t < 3_150;
        if (t < 450) {
          const p = part(0, 450) ** 1.6;
          const fromX = startX - direction * size * 2;
          x = fromX + (wallX - fromX) * p;
          y = bounds.height * .48 + (wallY - bounds.height * .48) * p;
          turn = direction * 900 * p;
          scaleX = 1 + .25 * p;
          scaleY = 1 - .15 * p;
          ghostStrength = .3;
        } else if (t < 700) {
          const hit = Math.sin(part(450, 700) * Math.PI) * .65;
          scaleX = 1 - hit;
          scaleY = 1 + hit * .8;
          x = wallX + direction * size * hit / 2;
          y = wallY;
          shake = 18 * (1 - part(450, 700));
        } else if (t < 1_500) {
          const p = part(700, 1_500);
          x = wallX + (floorX - wallX) * p;
          y = wallY + (floorY - wallY) * p * p - Math.sin(p * Math.PI) * bounds.height * .14;
          turn = -direction * 1_080 * p;
          ghostStrength = .2;
        } else {
          x = floorX;
          y = floorY;
          const landing = Math.sin(part(1_500, 1_750) * Math.PI) * .45;
          scaleX = 1 + landing;
          scaleY = 1 - landing;
          y += size * landing / 2;
          if (t < 1_750) shake = 10 * (1 - part(1_500, 1_750));
          // A little rock the wrong way, then off he rolls.
          const rock = Math.sin(part(2_800, 3_150) * Math.PI);
          x -= exit * size * .3 * rock;
          turn = -exit * 24 * rock;
          if (t >= 3_150) {
            const offX = exit > 0 ? bounds.width + size : -size * 2;
            x = floorX + (offX - floorX) * part(3_150, duration) ** 1.7;
            turn = (x - floorX) / (size / 2) * 180 / Math.PI;
          }
        }
      } else if (target) {
        // Hops in, snatches a name off the roll and runs away with it.
        clickable = t >= 900;
        if (t < 1_700) {
          const rect = textRect();
          grabX = rect.left + rect.width / 2 - size / 2;
          grabY = rect.top + rect.height / 2 - size * .72;
          const p = part(0, 900);
          x = startX + (grabX - startX) * p;
          y = grabY - Math.abs(Math.sin(p * Math.PI * 3)) * size * .5;
          const snatch = Math.sin(part(900, 1_200) * Math.PI) * .3;
          scaleX = 1 + snatch;
          scaleY = 1 - snatch;
          turn = t >= 1_200 ? direction * Math.sin(part(1_200, 1_700) * Math.PI * 2) * 12 : 0;
        } else {
          const p = part(1_700, duration);
          x = grabX + (endX + direction * size - grabX) * p ** 1.3;
          y = grabY - Math.abs(Math.sin(t / 120)) * size * .18;
          turn = direction * 10;
        }
        if (t >= 900) {
          if (!stolen) {
            stolen = target;
            loot.textContent = target.textContent;
            loot.hidden = false;
            target.style.visibility = 'hidden';
          }
          loot.style.left = `${x + size / 2}px`;
          loot.style.top = `${y + size * .72}px`;
        }
      }

      viewport.style.transform = shake ? `translate3d(${Math.sin(t / 14) * shake}px,${Math.cos(t / 11) * shake * .6}px,0)` : '';
      setClickable(clickable);
      place(x, y, turn, scaleX, scaleY);

      wire.hidden = game !== 'wire';
      if (game === 'wire') {
        wire.style.opacity = '1';
        wire.style.left = `${x + size / 2}px`;
        wire.style.height = `${y + size * .15}px`;
      }

      history.unshift({ at: t, x, y, turn });
      history.length = Math.min(history.length, 60);
      // Short stop-motion afterimages: they jump every few frames and never stretch far from him.
      const cut = Math.floor(t / 60) * 60;
      ghosts.forEach((ghost, index) => {
        const past = history.find((entry) => entry.at <= cut - index * 40);
        ghost.hidden = !ghostStrength || !past;
        if (!past) return;
        const reach = (index + 1) * 20;
        const distance = Math.hypot(past.x - x, past.y - y);
        const scale = distance > reach ? reach / distance : 1;
        ghost.style.opacity = String(Math.max(ghostStrength, .35) * (1 - index * .28));
        ghost.style.transform = `translate3d(${x + (past.x - x) * scale}px,${y + (past.y - y) * scale}px,0) rotate(${past.turn}deg)`;
      });

      if (t >= duration) {
        stolen = null; // He got away, so the name stays missing.
        return hideFlyingPraxor();
      }
      flybyFrame = requestAnimationFrame(step);
    };
    step(startedAt);
  };

  // Everything on screen is worked out from the song's timestamp, so it can't drift.
  const update = () => {
    if (signal.aborted || isLeaving) return;
    const time = useSongClock ? creditsAudio.currentTime : (performance.now() - startedAt) / 1000;
    let active = 0;
    scenes.forEach((scene, index) => { if (time >= Number(scene.dataset.start)) active = index; });
    scenes.forEach((scene, index) => { scene.dataset.active = String(index === active); });
    if (cameo) cameo.hidden = time < Number(cameo.dataset.at);

    const glide = reducedMotion ? 1 : clamp((time - (CREDITS_END_SECONDS - ENDING_GLIDE_SECONDS)) / ENDING_GLIDE_SECONDS, 0, 1);
    const fade = clamp((time - CREDITS_END_SECONDS) / FADE_SECONDS, 0, 1);
    ending.style.transform = `translateY(${(1 - glide) * viewport.clientHeight * .6}px)`;
    ending.style.opacity = String(1 - fade);
    creditsAudio.volume = AUDIO_VOLUME * (1 - fade);
    progressBar.style.width = `${clamp(time / CREDITS_END_SECONDS, 0, 1) * 100}%`;
    timeLabel.textContent = `${clock(Math.min(time, CREDITS_END_SECONDS))} / ${clock(CREDITS_END_SECONDS)}`;

    if (time >= CREDITS_END_SECONDS && !counted) {
      counted = true;
      recordCreditsWatched();
    }
    if (fade >= 1) {
      creditsAudio.pause();
      hideFlyingPraxor();
      window.clearTimeout(flybyTimer);
      endPanel.hidden = false;
      return;
    }
    presentationFrame = requestAnimationFrame(update);
  };

  const begin = (withSong: boolean) => {
    if (started || signal.aborted) return;
    started = true;
    useSongClock = withSong;
    startButton.hidden = true;
    startedAt = performance.now();
    flybyTimer = window.setTimeout(showFlyingPraxor, randomBetween(24_000, 52_000));
    update();
  };

  const loadSong = async () => {
    const playlist = await loadMusicPlaylist(`${baseUrl}musicplayer/playlists/all.json`);
    const track = playlist.tracks?.find((candidate) => candidate.title?.toLowerCase().includes('oyasumi'));
    if (!track?.src) throw new Error('Oyasumi was not found in the music library.');
    creditsAudio.src = new URL(track.src, document.baseURI).href;
    creditsAudio.volume = AUDIO_VOLUME;
  };

  const startShow = async () => {
    try {
      await creditsAudio.play();
      begin(true);
    } catch (error) {
      // Autoplay blocked: wait for a press so the song and scenes start together.
      if ((error as DOMException)?.name === 'NotAllowedError') startButton.hidden = false;
      else begin(false);
    }
  };

  screen.addEventListener('pointermove', revealControls, { passive: true, signal });
  screen.addEventListener('touchstart', revealControls, { passive: true, signal });
  document.addEventListener('keydown', (event) => {
    revealControls();
    if (event.key === 'Escape') {
      event.preventDefault();
      leaveCredits();
    }
  }, { capture: true, signal });
  flyingPraxor.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    unlockAchievement(FLYING_PRAXOR_ACHIEVEMENT);
  }, { signal });
  window.addEventListener(CHANGE_EVENT, () => {
    if (isFlybySuppressed()) hideFlyingPraxor();
  }, { signal });
  closeButton.addEventListener('click', leaveCredits, { signal });
  returnButton.addEventListener('click', leaveCredits, { signal });
  againButton.addEventListener('click', () => window.location.reload(), { signal });
  startButton.addEventListener('click', () => void startShow(), { signal });
  muteButton.addEventListener('click', () => {
    creditsAudio.muted = !creditsAudio.muted;
    muteButton.setAttribute('aria-pressed', String(creditsAudio.muted));
    muteButton.setAttribute('aria-label', creditsAudio.muted ? 'Unmute credits audio' : 'Mute credits audio');
    muteButton.title = muteButton.getAttribute('aria-label')!;
    revealControls();
  }, { signal });
  document.addEventListener('astro:before-swap', cleanup, { once: true, signal });

  revealControls();
  loadSong().then(startShow, () => begin(false));
};
