import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

var root = document.documentElement;
root.classList.add("motion-ready");

function $(selector, scope) {
  return (scope || document).querySelector(selector);
}

function initSmoothScroll() {
  var lenis = new Lenis({
    lerp: 0.09,
    smoothWheel: true,
    wheelMultiplier: 0.9,
  });

  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(function (time) {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

function initNetworkCanvas() {
  var canvas = $("#hero-canvas");
  if (!canvas) return;

  var context = canvas.getContext("2d");
  if (!context) return;

  var width = 0;
  var height = 0;
  var pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  var clock = 0;
  var particles = [];
  var resizeTimer;
  var isVisible = true;
  var accentRgb = getComputedStyle(root).getPropertyValue("--accent-rgb").trim();

  new MutationObserver(function () {
    accentRgb = getComputedStyle(root).getPropertyValue("--accent-rgb").trim();
  }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });

  function resize() {
    var bounds = canvas.parentElement.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    particles = Array.from({ length: 34 }, function () {
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        phase: Math.random() * Math.PI * 2,
        speed: 0.25 + Math.random() * 0.6,
      };
    });
  }

  function draw() {
    if (!isVisible) return;
    clock += 0.008;
    context.clearRect(0, 0, width, height);

    var points = particles.map(function (particle) {
      return {
        x: particle.x + Math.sin(clock * particle.speed + particle.phase) * 9,
        y: particle.y + Math.cos(clock * particle.speed + particle.phase) * 7,
      };
    });

    for (var i = 0; i < points.length; i += 1) {
      for (var j = i + 1; j < points.length; j += 1) {
        var dx = points[i].x - points[j].x;
        var dy = points[i].y - points[j].y;
        var distance = Math.sqrt(dx * dx + dy * dy);
        if (distance > 128) continue;

        context.beginPath();
        context.moveTo(points[i].x, points[i].y);
        context.lineTo(points[j].x, points[j].y);
        context.strokeStyle = "rgba(" + accentRgb + ", " + (1 - distance / 128) * 0.1 + ")";
        context.lineWidth = 1;
        context.stroke();
      }

      context.beginPath();
      context.arc(points[i].x, points[i].y, 1.4, 0, Math.PI * 2);
      context.fillStyle = "rgba(" + accentRgb + ", 0.34)";
      context.fill();
    }
  }

  resize();
  gsap.ticker.add(draw);
  if ("IntersectionObserver" in window) {
    var visibilityObserver = new IntersectionObserver(function (entries) {
      isVisible = entries[0].isIntersecting;
    });
    visibilityObserver.observe(canvas);
  }
  window.addEventListener(
    "resize",
    function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 150);
    },
    { passive: true }
  );
}

function initCursorAndMagnetics() {
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (!finePointer) return;

  var cursor = $("#custom-cursor");
  if (cursor) {
    document.body.classList.add("has-custom-cursor");
    gsap.set(cursor, { xPercent: -50, yPercent: -50, autoAlpha: 0 });

    var moveX = gsap.quickTo(cursor, "x", { duration: 0.22, ease: "power3" });
    var moveY = gsap.quickTo(cursor, "y", { duration: 0.22, ease: "power3" });

    document.addEventListener(
      "pointermove",
      function (event) {
        moveX(event.clientX);
        moveY(event.clientY);
        gsap.to(cursor, { autoAlpha: 1, duration: 0.2, overwrite: "auto" });
      },
      { passive: true }
    );

    document.addEventListener("pointerover", function (event) {
      var target = event.target;
      if (target instanceof Element && target.closest("a, button, [data-magnetic]")) {
        cursor.classList.add("is-hover");
      }
    });
    document.addEventListener("pointerout", function (event) {
      var target = event.target;
      if (target instanceof Element && target.closest("a, button, [data-magnetic]")) {
        cursor.classList.remove("is-hover");
      }
    });
    window.addEventListener("blur", function () {
      gsap.to(cursor, { autoAlpha: 0, duration: 0.2 });
    });
  }

  gsap.utils.toArray(".btn, .brand__mark").forEach(function (element) {
    var moveX = gsap.quickTo(element, "x", { duration: 0.35, ease: "power3.out" });
    var moveY = gsap.quickTo(element, "y", { duration: 0.35, ease: "power3.out" });

    element.addEventListener("pointermove", function (event) {
      var bounds = element.getBoundingClientRect();
      moveX((event.clientX - bounds.left - bounds.width / 2) * 0.14);
      moveY((event.clientY - bounds.top - bounds.height / 2) * 0.14);
    });
    element.addEventListener("pointerleave", function () {
      moveX(0);
      moveY(0);
    });
  });
}

function initTypingEffects() {
  var groups = gsap.utils.toArray("[data-scroll-write], [data-reveal], .prose");
  var pointerLayer = $("#typing-cursors");
  var prototypeLayer = $("#builder-cursors");
  var pointerPrototypes = prototypeLayer
    ? gsap.utils.toArray(".builder-cursor", prototypeLayer)
    : [];
  var agents = [
    { className: "builder-cursor--design", label: "UI / DESIGN" },
    { className: "builder-cursor--frontend", label: "FRONTEND" },
    { className: "builder-cursor--data", label: "API / DATA" },
    { className: "builder-cursor--backend", label: "BACKEND" },
    { className: "builder-cursor--cloud", label: "CLOUD" },
  ];
  var agentIndex = 0;
  var activeCursorCount = 0;
  var textSelector =
    "p, h3, dt, dd, a.link, .skill, .skills__group, .timeline__years, .cert__name, .cert__detail, .contact__label, .job__points li, .tags li";

  function createTypingCursor() {
    if (!pointerLayer || !pointerPrototypes.length) return null;

    var agent = agents[agentIndex % agents.length];
    var cursor = pointerPrototypes[agentIndex % pointerPrototypes.length].cloneNode(true);
    agentIndex += 1;
    cursor.removeAttribute("style");
    cursor.classList.remove(
      "builder-cursor--design",
      "builder-cursor--frontend",
      "builder-cursor--data",
      "builder-cursor--backend",
      "builder-cursor--cloud",
      "is-clicking",
      "is-building"
    );
    cursor.classList.add(agent.className, "typing-cursor");
    cursor.setAttribute("aria-hidden", "true");
    var label = $(".builder-cursor__label", cursor);
    if (label) label.textContent = agent.label;

    pointerLayer.hidden = false;
    pointerLayer.appendChild(cursor);
    gsap.set(cursor, { autoAlpha: 0 });
    return cursor;
  }

  function setCursorActive(cursor, active) {
    if (!cursor) return;
    var wasActive = cursor.classList.contains("is-visible");
    if (wasActive === active) return;

    cursor.classList.toggle("is-visible", active);
    if (active) {
      activeCursorCount += 1;
      pointerLayer.hidden = false;
      gsap.set(cursor, { autoAlpha: 1 });
    } else {
      activeCursorCount = Math.max(0, activeCursorCount - 1);
      gsap.set(cursor, { autoAlpha: 0 });
      if (!activeCursorCount) pointerLayer.hidden = true;
    }
  }

  function moveTypingCursor(cursor, character) {
    var rect = character.getBoundingClientRect();
    var cursorWidth = cursor.getBoundingClientRect().width || 112;
    var x = rect.right + 4;
    if (x + cursorWidth > window.innerWidth - 4) {
      x = Math.max(4, rect.left - cursorWidth - 4);
    }

    gsap.set(cursor, {
      x: x,
      y: Math.min(Math.max(rect.top, 6), window.innerHeight - 30),
      autoAlpha: 1,
    });
  }

  groups.forEach(function (group) {
    if (group.matches(".form")) return;

    var lines = gsap.utils.toArray(textSelector, group);
    var records = [];

    lines.forEach(function (element) {
      if (element.closest(".form")) return;
      if (group.matches("[data-reveal]") && element.closest("[data-reveal]") !== group) return;
      if (element.querySelector(textSelector)) return;
      if (element.matches(".hero__eyebrow")) return;

      var text = element.textContent;
      if (!text.trim()) return;

      var accessibleText = document.createElement("span");
      accessibleText.className = "typing-sr-only";
      accessibleText.textContent = text;

      var fragment = document.createDocumentFragment();
      var characters = [];
      fragment.appendChild(accessibleText);
      Array.from(text).forEach(function (character) {
        var span = document.createElement("span");
        span.className = "typing-char";
        span.setAttribute("aria-hidden", "true");
        span.textContent = character;
        characters.push(span);
        fragment.appendChild(span);
      });

      element.replaceChildren(fragment);
      gsap.set(characters, { autoAlpha: 0 });
      records.push(characters);
    });

    if (!records.length) return;
    var characters = [];
    records.forEach(function (line) {
      Array.prototype.push.apply(characters, line);
    });

    var isHero = group.matches('[data-scroll-write="hero"]');
    var state = { progress: 0 };
    var visibleCount = 0;
    var cursorIndex = -1;
    var typingCursor = null;

    function renderTyping() {
      var nextCount = Math.floor(state.progress * characters.length);
      while (visibleCount < nextCount) {
        gsap.set(characters[visibleCount], { autoAlpha: 1 });
        visibleCount += 1;
      }
      while (visibleCount > nextCount) {
        visibleCount -= 1;
        gsap.set(characters[visibleCount], { autoAlpha: 0 });
      }

      var nextCursorIndex =
        nextCount > 0 && nextCount < characters.length ? nextCount - 1 : -1;
      if (cursorIndex >= 0 && cursorIndex !== nextCursorIndex) {
        characters[cursorIndex].classList.remove("is-cursor");
      }
      cursorIndex = nextCursorIndex;

      if (cursorIndex >= 0) {
        characters[cursorIndex].classList.add("is-cursor");
        if (!typingCursor) typingCursor = createTypingCursor();
        setCursorActive(typingCursor, true);
        moveTypingCursor(typingCursor, characters[cursorIndex]);
      } else {
        if (typingCursor) setCursorActive(typingCursor, false);
      }
    }

    gsap.to(state, {
      progress: 1,
      ease: "none",
      onUpdate: renderTyping,
      scrollTrigger: {
        trigger: group,
        start: isHero ? "top top" : "top 88%",
        end: isHero ? "bottom top" : "bottom 15%",
        scrub: 1.35,
        invalidateOnRefresh: true,
      },
    });
  });
}

function initScrollEffects() {
  initTypingEffects();

  var headings = gsap.utils.toArray("[data-scramble]");
  headings.forEach(function (element) {
    var finalText = Array.from(element.textContent.trim());
    var state = { progress: 0 };

    gsap.to(state, {
      progress: 1,
      ease: "none",
      onUpdate: function () {
        var visibleCount = Math.floor(state.progress * finalText.length);
        element.textContent = finalText
          .map(function (character, index) {
            return index < visibleCount ? character : " ";
          })
          .join("");
      },
      scrollTrigger: {
        trigger: element,
        start: "top 88%",
        end: "top 38%",
        scrub: 1.35,
      },
    });
  });

  var hero = $(".hero");
  var canvas = $("#hero-canvas");
  if (hero && canvas) {
    gsap.to(canvas, {
      y: 72,
      ease: "none",
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: "bottom top",
        scrub: 0.6,
      },
    });
  }

  var marquee = $(".marquee__track");
  if (marquee) {
    var loop = gsap.to(marquee, {
      xPercent: -50,
      duration: 28,
      ease: "none",
      repeat: -1,
    });

    ScrollTrigger.create({
      trigger: marquee.parentElement,
      start: "top bottom",
      end: "bottom top",
      onUpdate: function (trigger) {
        var boost = Math.min(Math.abs(trigger.getVelocity()) / 1400, 1.4);
        gsap.to(loop, { timeScale: 1 + boost, duration: 0.3, overwrite: true });
      },
      onLeave: function () {
        gsap.to(loop, { timeScale: 1, duration: 0.4, overwrite: true });
      },
      onLeaveBack: function () {
        gsap.to(loop, { timeScale: 1, duration: 0.4, overwrite: true });
      },
    });
  }
}

function animateIntroCursors(intro, onComplete) {
  var word = $(".intro__word", intro);
  var layer = $("#builder-cursors");
  if (!word || !layer) {
    if (onComplete) onComplete();
    return;
  }

  var letters = Array.from(word.textContent.trim()).map(function (character) {
    var letter = document.createElement("span");
    letter.className = "intro__letter";
    letter.textContent = character;
    return letter;
  });
  word.replaceChildren.apply(word, letters);
  gsap.set(word, { autoAlpha: 1 });
  gsap.set(letters, { autoAlpha: 0, y: 18 });

  var cursors = gsap.utils.toArray(".builder-cursor", layer);
  var tasks = [
    {
      cursor: cursors[0],
      fromX: -36,
      fromY: window.innerHeight * 0.2,
      indices: [0, 1],
    },
    {
      cursor: cursors[1],
      fromX: window.innerWidth + 36,
      fromY: window.innerHeight * 0.32,
      indices: [2, 3],
    },
    {
      cursor: cursors[2],
      fromX: -36,
      fromY: window.innerHeight * 0.74,
      indices: [4, 5],
    },
    {
      cursor: cursors[3],
      fromX: window.innerWidth + 36,
      fromY: window.innerHeight * 0.62,
      indices: [6, 7],
    },
    {
      cursor: cursors[4],
      fromX: window.innerWidth * 0.5,
      fromY: window.innerHeight + 36,
      indices: [8],
    },
  ];

  layer.hidden = false;
  var activeTasks = tasks.filter(function (task) {
    return task.cursor && task.indices.length;
  });
  var remaining = activeTasks.length;
  if (!remaining) {
    layer.hidden = true;
    if (onComplete) onComplete();
    return;
  }

  function finishCursor() {
    remaining -= 1;
    if (remaining) return;

    gsap.to(intro, {
      autoAlpha: 0,
      duration: 0.48,
      delay: 0.12,
      ease: "power2.out",
      onComplete: function () {
        intro.hidden = true;
        layer.hidden = true;
        if (onComplete) onComplete();
      },
    });
  }

  activeTasks.forEach(function (task, taskIndex) {
    var timeline = gsap.timeline({
      delay: 0.55 + taskIndex * 0.06,
      onComplete: finishCursor,
    });

    timeline.set(task.cursor, {
      x: task.fromX,
      y: task.fromY,
      scale: 1,
      autoAlpha: 0,
    });

    task.indices.forEach(function (letterIndex, index) {
      var letter = letters[letterIndex];
      var rect = letter.getBoundingClientRect();
      timeline.to(task.cursor, {
        x: rect.left,
        y: rect.top,
        autoAlpha: 1,
        duration: index ? 0.5 : 0.72,
        ease: "power2.inOut",
      });
      timeline.call(function () {
        task.cursor.classList.add("is-clicking");
      });
      timeline.to(letter, { autoAlpha: 1, y: 0, duration: 0.24, ease: "power2.out" }, "-=0.12");
      timeline.call(function () {
        task.cursor.classList.remove("is-clicking");
      }, null, "+=0.08");
    });

    timeline.to(task.cursor, { autoAlpha: 0, duration: 0.26 }, "+=0.08");
  });
}

function animateHero() {
  var timeline = gsap.timeline({ defaults: { ease: "power3.out" } });

  timeline
    .fromTo(
      ".hero__name .ch",
      { autoAlpha: 0, yPercent: 120, rotateX: -45, filter: "blur(10px)" },
      {
        autoAlpha: 1,
        yPercent: 0,
        rotateX: 0,
        filter: "blur(0px)",
        duration: 0.85,
        stagger: { each: 0.035, from: "start" },
      }
    )
    .fromTo(
      [".hero__role", ".hero__headline", ".hero__actions"],
      { autoAlpha: 0, y: 18 },
      { autoAlpha: 1, y: 0, duration: 0.65, stagger: 0.12 },
      "-=0.45"
    )
    .fromTo(
      ".hero__signature",
      { autoAlpha: 0, y: 28, scale: 0.97 },
      { autoAlpha: 1, y: 0, scale: 1, duration: 0.9 },
      "-=0.55"
    )
    .fromTo(
      ".path__track",
      { scaleX: 0, transformOrigin: "left center" },
      { scaleX: 1, duration: 0.9 },
      "-=0.45"
    )
    .fromTo(
      ".stop",
      { autoAlpha: 0, y: 18 },
      { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.12 },
      "-=0.35"
    );

  gsap.fromTo(
    ".path__pulse",
    { xPercent: -100, autoAlpha: 0 },
    { xPercent: 0, autoAlpha: 1, duration: 2.8, delay: 2.6, repeat: -1, repeatDelay: 5, ease: "none" }
  );
  ScrollTrigger.refresh();
}

function playIntro(lenis) {
  var intro = $("#site-intro");
  if (!intro || window.location.hash && window.location.hash !== "#top") {
    if (intro) intro.hidden = true;
    animateHero();
    return;
  }

  intro.hidden = false;
  gsap.set(intro, { autoAlpha: 1 });
  if (lenis) lenis.stop();

  animateIntroCursors(intro, function () {
    if (lenis) lenis.start();
    animateHero();
  });
}

function init() {
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) {
    var intro = $("#site-intro");
    if (intro) intro.hidden = true;
    root.classList.add("is-ready");
    return;
  }

  var lenis = initSmoothScroll();
  initNetworkCanvas();
  initCursorAndMagnetics();
  initScrollEffects();

  var started = false;
  function start() {
    if (started) return;
    started = true;
    playIntro(lenis);
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(start);
    window.setTimeout(start, 1000);
  } else {
    start();
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
  init();
}
