import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from '@studio-freight/lenis';
import * as THREE from 'three';
import { initParticles } from './particles.js';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

// ==========================================
// 1. Smooth Scrolling Setup (Lenis)
// ==========================================
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  direction: 'vertical',
  gestureDirection: 'vertical',
  smooth: true,
  mouseMultiplier: 1,
  smoothTouch: false,
});

function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

// Integrate Lenis with ScrollTrigger
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time)=>{
  lenis.raf(time * 1000)
});
gsap.ticker.lagSmoothing(0);

// ==========================================
// 2. Custom Cursor Logic
// ==========================================
const cursor = document.getElementById('custom-cursor');
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
const uMouseVec = new THREE.Vector2();

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  gsap.to(cursor, {
    x: mouseX,
    y: mouseY,
    duration: 0.1,
    ease: "power2.out"
  });

  // Normalize mouse for WebGL (-1 to +1 space)
  uMouseVec.x = (mouseX / window.innerWidth) * 2 - 1;
  uMouseVec.y = -(mouseY / window.innerHeight) * 2 + 1;
});

const interactables = document.querySelectorAll('a, button, .glass-card, input');
interactables.forEach(el => {
  el.addEventListener('mouseenter', () => document.body.classList.add('hover-active'));
  el.addEventListener('mouseleave', () => document.body.classList.remove('hover-active'));
});

// ==========================================
// 3. WebGL setup and Canvas
// ==========================================
const canvas = document.querySelector('#webgl-canvas');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.z = 5;

const renderer = new THREE.WebGLRenderer({
  canvas: canvas,
  alpha: true,
  antialias: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Init Particle System
const { particles, material } = initParticles(scene);

// Main Render Loop
const clock = new THREE.Clock();
function animate() {
  const elapsedTime = clock.getElapsedTime();
  
  // Update Uniforms
  material.uniforms.uTime.value = elapsedTime;
  // uMouse expects World coordinates loosely mapped, multiply by 10 to cover camera
  material.uniforms.uMouse.value.set(uMouseVec.x * 10, uMouseVec.y * 10);
  
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();

// ==========================================
// 4. GSAP HTML Animations & WebGL Morph Sync
// ==========================================

// Initial Preloader and Hero Reveal
const tl = gsap.timeline();
tl.to('.preloader-text', {
  opacity: 1,
  duration: 0.5,
  ease: "power2.inOut"
})
.to('.preloader-text', {
  clipPath: 'inset(0 0% 0 0)',
  duration: 1.8,
  ease: "power3.inOut"
})
.to('#preloader', {
  yPercent: -100,
  duration: 1.2,
  ease: "power4.inOut",
  delay: 0.5
})
.to('.hero-content', {
  opacity: 1,
  duration: 1.5,
  ease: "power2.out"
}, "-=0.5")
.to('.hero-gold-line', {
  width: 120, // breathing effect
  duration: 3,
  repeat: -1,
  yoyo: true,
  ease: "sine.inOut"
}, "-=1.5");

// Update Scroll Progress Bar
gsap.to('.scroll-progress-fill', {
  scaleY: 1,
  ease: "none",
  scrollTrigger: {
    trigger: document.body,
    start: "top top",
    end: "bottom bottom",
    scrub: 0.3
  }
});

// Convergence Sequence
const convTimeline = gsap.timeline({
  scrollTrigger: {
    trigger: "#section-convergence",
    start: "top top", // Pin when section reaches exact top of screen
    end: "+=150%", // Scroll for 1.5x the height of the section while pinned
    scrub: 1,
    pin: true
  }
});
convTimeline.to('.convergence-text-1', { autoAlpha: 1, duration: 1 })
            .to('.convergence-text-1', { autoAlpha: 0, duration: 1, delay: 0.5 })
            .to('.convergence-text-2', { autoAlpha: 1, duration: 1 })
            .to('.convergence-text-2', { autoAlpha: 0, duration: 1, delay: 0.5 });

// Architecture Text (Fluid Stagger on Scroll)
const stampTl = gsap.timeline({
  scrollTrigger: {
    trigger: ".stamp-container",
    start: "top 75%",
    toggleActions: "play reverse play reverse"
  }
});
stampTl.fromTo('.stamp-word', 
  { opacity: 0, y: 30 }, 
  { opacity: 1, y: 0, stagger: 0.4, duration: 1.5, ease: "power3.out" }
);

// Monolith Cards Spotlight Tracker
document.querySelectorAll('.monolith-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
  });
});

// Manifesto Marquee bound to scroll
gsap.to('.marquee-content', {
  xPercent: -40, // Slowed down by 60% relative to scroll speed
  ease: "none",
  scrollTrigger: {
    trigger: "#section-manifesto",
    start: "top bottom",
    end: "bottom top",
    scrub: 1
  }
});

// Philosophy Blocks Fade & Flow Line
gsap.to('.phil-flow-line-fill', {
  height: "100%",
  ease: "none",
  scrollTrigger: {
    trigger: ".phil-blocks-container",
    start: "top center",
    end: "bottom center",
    scrub: 1
  }
});

// GSAP Philosophy Sticky Headline
ScrollTrigger.create({
  trigger: ".sticky-headline",
  start: "top 25%", // Hits sticky when top reaches 25% of viewport
  end: () => `+=${document.querySelector('.phil-right').offsetHeight - document.querySelector('.sticky-headline').offsetHeight}`,
  pin: true,
  pinSpacing: false
});

gsap.utils.toArray('.phil-block').forEach((block) => {
  gsap.to(block, {
    opacity: 1,
    y: 0,
    duration: 1,
    scrollTrigger: {
      trigger: block,
      start: "top 80%",
    }
  });
});

// Dynamic Theme Colors based on section
const ivorySections = ['#section-architecture', '#section-manifesto', '#section-philosophy'];
ivorySections.forEach(selector => {
  ScrollTrigger.create({
    trigger: selector,
    start: "top 50%",
    end: "bottom 50%",
    onEnter: () => setIvoryTheme(),
    onLeave: () => setDarkTheme(),
    onEnterBack: () => setIvoryTheme(),
    onLeaveBack: () => setDarkTheme()
  });
});

function setIvoryTheme() {
  gsap.to(':root', { '--theme-bg': '#FFFFFF', '--theme-text': '#000000', duration: 1 });
  gsap.to('.nav-left', { color: '#000000', duration: 1 });
  gsap.to(material.uniforms.uColorTheme, { value: 1.0, duration: 1 });
}
function setDarkTheme() {
  gsap.to(':root', { '--theme-bg': '#000000', '--theme-text': '#FFFFFF', duration: 1 });
  gsap.to('.nav-left', { color: '#FFFFFF', duration: 1 });
  gsap.to(material.uniforms.uColorTheme, { value: 0.0, duration: 1 });
}

// CTA Sequence
const ctaTl = gsap.timeline({
  scrollTrigger: {
    trigger: "#section-cta",
    start: "top center",
  }
});
ctaTl.to('.fade-in-delayed', { autoAlpha: 1, duration: 1, delay: 2.5 })
     .to('.fade-in-delayed-2', { autoAlpha: 1, duration: 1, delay: 0.8 });

// ==========================================
// 5. Morph Particle Progress
// ==========================================
const sections = ['#section-hero', '#section-convergence', '#section-architecture', '#section-model', '#section-philosophy', '#section-investor', '#section-cta'];

sections.forEach((id, index) => {
  ScrollTrigger.create({
    trigger: id,
    start: "top 60%", 
    onEnter: () => gsap.to(material.uniforms.uProgress, { value: index, duration: 2.0, ease: "power3.inOut", overwrite: "auto" }),
    onEnterBack: () => gsap.to(material.uniforms.uProgress, { value: index, duration: 2.0, ease: "power3.inOut", overwrite: "auto" })
  });
});
// Refresh ScrollTrigger to recalculate everything
ScrollTrigger.refresh();
