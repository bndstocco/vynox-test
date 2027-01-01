/* Configuração central das cenas. A velocidade de rolagem é a do navegador. */
window.VX = {
  settings: {
    minPinWidth: 901,
    minPinHeight: 690,
    stepHeight: .63,       // distância por capítulo, em alturas da janela
    projectStep: .56,
    serviceStep: .49,
    entryThreshold: .095,
    maxParticles: 88,
    dprLimit: 1.65,
    pointerGain: .085,
    swipeDistance: 48
  },
  $: (s, root = document) => root.querySelector(s),
  all: (s, root = document) => Array.from(root.querySelectorAll(s)),
  pad: n => String(n).padStart(2, '0'),
  clamp: (n, min=0, max=1) => Math.max(min, Math.min(max,n)),
  
};
