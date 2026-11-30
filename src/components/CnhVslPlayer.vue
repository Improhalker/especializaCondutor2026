<script setup>
import { nextTick, ref } from "vue";
import { Maximize, Pause, Play, Volume2, VolumeX } from "lucide-vue-next";
import cover from "../assets/cnh-kit-poster.webp";
import { cnhKitOffer } from "../config/cnhKit";

const frame = ref(null);
const video = ref(null);
const toggle = ref(null);
const started = ref(false);
const playing = ref(false);
const muted = ref(true);
const position = ref(0);
const duration = ref(0);
const error = ref("");
const canExpand = document.fullscreenEnabled || "webkitEnterFullscreen" in HTMLVideoElement.prototype;

function clock(seconds) {
  const value = Math.floor(seconds);
  return Math.floor(value / 60) + ":" + String(value % 60).padStart(2, "0");
}

async function play() {
  const firstPlay = !started.value;
  error.value = "";
  try {
    if (video.value.error) video.value.load();
    await video.value.play();
    started.value = true;
    if (firstPlay) {
      await nextTick();
      toggle.value?.focus({ preventScroll: true });
    }
  } catch (reason) {
    if (reason.name !== "AbortError") error.value = "O vídeo não carregou. Toque em reproduzir para tentar novamente.";
  }
}

async function expand() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.fullscreenEnabled) await frame.value.requestFullscreen();
    else video.value.webkitEnterFullscreen();
  } catch {
    error.value = "Seu navegador não conseguiu abrir a tela cheia.";
  }
}
</script>

<template>
  <div ref="frame" class="vsl" role="group" aria-label="Apresentação em vídeo do Kit Aprovação Teórica">
    <div class="screen">
      <video ref="video" :src="cnhKitOffer.videoUrl" autoplay muted playsinline preload="metadata"
        aria-label="Apresentação do Kit Aprovação Teórica"
        @timeupdate="position = video.currentTime"
        @loadedmetadata="duration = video.duration"
        @playing="playing = true; started = true"
        @pause="playing = false"
        @ended="playing = false"
        @volumechange="muted = video.muted"
        @error="error = 'Não foi possível carregar o vídeo. Tente reproduzir novamente.'"
      ></video>
      <button v-if="playing && muted" class="sound-prompt" type="button" @click="video.muted = false">
        <Volume2 :size="18" aria-hidden="true" /> Toque para ativar o som
      </button>
      <button v-if="!started" class="cover" type="button" aria-label="Reproduzir vídeo" @click="play">
        <img :src="cover" alt="" fetchpriority="high" width="960" height="1200" />
        <span class="cover-copy">
          <span class="cover-title">Kit Aprovação<br /><em>Prova Teórica</em></span>
          <span class="cover-play"><Play :size="21" fill="currentColor" aria-hidden="true" /> Reproduzir vídeo</span>
          <span class="runtime">1 min 14 s</span>
        </span>
      </button>
    </div>
    <div v-if="started" class="controls">
      <button ref="toggle" type="button" :aria-label="playing ? 'Pausar vídeo' : 'Reproduzir vídeo'" @click="playing ? video.pause() : play()">
        <component :is="playing ? Pause : Play" :size="20" aria-hidden="true" />
      </button>
      <input type="range" min="0" :max="duration" step="0.1" :value="position" aria-label="Posição no vídeo"
        :aria-valuetext="clock(position) + ' de ' + clock(duration)" @input="video.currentTime = Number($event.target.value)" />
      <span class="time">{{ clock(position) }} / {{ clock(duration) }}</span>
      <button type="button" :aria-label="muted ? 'Ativar som' : 'Silenciar vídeo'" @click="video.muted = !video.muted">
        <component :is="muted ? VolumeX : Volume2" :size="20" aria-hidden="true" />
      </button>
      <button v-if="canExpand" type="button" aria-label="Alternar tela cheia" @click="expand"><Maximize :size="18" aria-hidden="true" /></button>
    </div>
    <p v-if="error" role="alert">{{ error }}</p>
  </div>
</template>

<style scoped>
.vsl {
  margin: clamp(28px, 4vw, 44px) auto 0;
  width: min(100%, 820px, 104svh);
  overflow: hidden;
  border: 1px solid #52657b;
  border-radius: clamp(10px, 2vw, 18px);
  background: #070d15;
  box-shadow: 0 18px 55px #0006;
}
.sound-prompt { position: absolute; z-index: 1; top: 8px; right: 8px; display: flex; align-items: center; gap: 7px; min-height: 44px; padding: 7px 12px; border: 1px solid #ffcf42; border-radius: 24px; background: #102238; color: #fff; font-weight: 700; }
@media (prefers-reduced-motion: no-preference) {
  @keyframes sound-hint { 50% { box-shadow: 0 0 0 4px #ffcf4266; } }
  .sound-prompt { animation: sound-hint 1.8s ease-in-out 3; }
}
.screen { position: relative; aspect-ratio: 16/9; background: black; }
video { display: block; width: 100%; height: 100%; object-fit: contain; }
.cover { position: absolute; inset: 0; width: 100%; border: 0; padding: 0; color: white; text-align: left; background: #0a1727; }
.cover img { position: absolute; inset: 0 0 0 auto; width: 63%; height: 100%; object-fit: cover; object-position: center 35%; }
.cover::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, #0b192a 15%, #0b192af5 32%, #0b192a9c 48%, transparent 72%); }
.cover-copy { position: relative; z-index: 1; display: grid; justify-items: start; gap: clamp(5px, 1.3vw, 15px); padding-inline: 7%; }
.cover-title { font: 800 clamp(1.45rem, 4.6vw, 3.65rem)/1.05 var(--cnh-heading); letter-spacing: -.05em; }
.cover-title em { color: #ffcf42; font-style: normal; }
.cover-play { display: inline-flex; align-items: center; gap: 7px; min-height: 42px; padding: 6px 14px; border-radius: 30px; background: #ffcf42; color: #102238; font-weight: 800; font-size: clamp(.875rem, 2vw, 1rem); }
.runtime, .time { font-size: .875rem; color: #d2dfed; font-variant-numeric: tabular-nums; }
.controls { display: flex; gap: 4px; align-items: center; padding: 0 6px; background: #101b2a; }
.controls button { display: grid; place-items: center; flex: 0 0 44px; height: 44px; border: 0; color: white; background: transparent; }
.controls input { flex: 1; min-width: 0; height: 36px; accent-color: #ffcf42; }
.vsl :is(button,input):focus-visible { outline: 2px solid #ffcf42; outline-offset: -3px; }
.controls button:hover { color: #ffcf42; }
.vsl p { margin: 0; padding: 10px; }
.vsl:fullscreen { width: 100%; height: 100%; display: flex; flex-direction: column; justify-content: center; border: 0; border-radius: 0; background: black; }
.vsl:fullscreen .screen { flex: 1; min-height: 0; }
@media (prefers-reduced-motion: no-preference) {
  .cover-play { transition: transform .2s, box-shadow .2s; }
  .cover:hover .cover-play { transform: scale(1.04); box-shadow: 0 0 24px #ffcf4233; }
}
</style>
