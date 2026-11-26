import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const aboutIntro =
  "Hi, I'm Shubhanshu Aggarwal — a developer passionate about building modern digital experiences, creative interfaces, and interactive web applications. I love turning ideas into reality through code, design, and motion.";

function ScrollWrite({
  text,
  as: Tag = "p",
  className = "",
  writer = "DESIGN",
  start = "top 98%",
  end,
  scrub = 0.12,
}) {
  const blockRef = useRef(null);
  const charsRef = useRef([]);
  const cursorRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const characters = Array.from(text || "");

  useLayoutEffect(() => {
    const block = blockRef.current;
    const chars = charsRef.current.filter(Boolean);
    const cursor = cursorRef.current;
    if (reducedMotion || !block || !chars.length || !cursor) return undefined;

    let visibleCount = 0;
    let cursorIndex = -1;
    const state = { progress: 0 };

    const context = gsap.context(() => {
      gsap.set(chars, { autoAlpha: 0 });
      gsap.set(cursor, { autoAlpha: 0 });

      function updateWriting() {
        const nextCount = Math.max(
          0,
          Math.min(chars.length, Math.floor(state.progress * chars.length))
        );

        while (visibleCount < nextCount) {
          gsap.set(chars[visibleCount], { autoAlpha: 1 });
          visibleCount += 1;
        }
        while (visibleCount > nextCount) {
          visibleCount -= 1;
          gsap.set(chars[visibleCount], { autoAlpha: 0 });
        }

        const nextCursor = nextCount > 0 && nextCount < chars.length
          ? nextCount - 1
          : -1;
        if (cursorIndex >= 0 && cursorIndex !== nextCursor) {
          chars[cursorIndex].classList.remove("is-writing");
        }
        cursorIndex = nextCursor;

        if (cursorIndex < 0) {
          gsap.set(cursor, { autoAlpha: 0 });
          return;
        }

        const character = chars[cursorIndex];
        const rect = character.getBoundingClientRect();
        const cursorWidth = cursor.getBoundingClientRect().width || 94;
        let x = rect.right + 5;
        if (x + cursorWidth > window.innerWidth - 8) {
          x = Math.max(8, rect.left - cursorWidth - 5);
        }
        character.classList.add("is-writing");
        gsap.set(cursor, {
          x,
          y: rect.top + rect.height * 0.55,
          autoAlpha: 1,
        });
      }

      gsap.to(state, {
        progress: 1,
        duration: 1,
        ease: "none",
        onUpdate: updateWriting,
        scrollTrigger: {
          trigger: block,
          start,
          end: end || (() => `+=${Math.min(280, Math.max(70, characters.length * 0.9))}`),
          scrub,
          invalidateOnRefresh: true,
        },
      });
    }, block);

    return () => context.revert();
  }, [end, reducedMotion, scrub, start, text]);

  const cursor = (
    <span
      ref={cursorRef}
      className="write-cursor"
      data-writer={writer}
      aria-hidden="true"
    >
      <i className="write-cursor__beam" />
      <i className="write-cursor__flare" />
      <span>{writer}</span>
    </span>
  );

  return (
    <>
      <Tag ref={blockRef} className={`write-block ${className}`.trim()}>
        <span className="sr-only">{text}</span>
        <span className="write-visual" aria-hidden="true">
          {characters.map((character, index) => (
            <span
              className="write-char"
              key={`${index}-${character}`}
              ref={(element) => {
                charsRef.current[index] = element;
              }}
            >
              {character}
            </span>
          ))}
        </span>
      </Tag>
      {typeof document !== "undefined" ? createPortal(cursor, document.body) : null}
    </>
  );
}

function AmbientField({ reducedMotion }) {
  const fieldRef = useRef(null);

  useEffect(() => {
    const field = fieldRef.current;
    if (reducedMotion || !field || !window.matchMedia("(pointer: fine)").matches) {
      return undefined;
    }

    let frame = 0;
    let pointerX = window.innerWidth * 0.5;
    let pointerY = window.innerHeight * 0.4;
    function moveField(event) {
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        field.style.setProperty("--pointer-x", `${pointerX}px`);
        field.style.setProperty("--pointer-y", `${pointerY}px`);
        frame = 0;
      });
    }

    window.addEventListener("pointermove", moveField, { passive: true });
    return () => {
      window.removeEventListener("pointermove", moveField);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [reducedMotion]);

  return <div ref={fieldRef} className="ambient-field" aria-hidden="true" />;
}

function OpeningScene({ data, reducedMotion, onProgress }) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const framePathRef = useRef(null);
  const penRef = useRef(null);
  const hintRef = useRef(null);
  const subtitleRef = useRef(null);
  const roleRef = useRef(null);
  const titleRefs = useRef([]);
  const subtitleRefs = useRef([]);
  const roleRefs = useRef([]);
  const flagsRef = useRef({ started: false, navigation: false });
  const firstName = (data.profile.first_name || "").toUpperCase();
  const lastName = (data.profile.last_name || "").toUpperCase();
  const nameLetters = [...Array.from(firstName), ...Array.from(lastName)];
  const subtitle = Array.from("Developer Portfolio");
  const role = Array.from(data.profile.role || "");

  useLayoutEffect(() => {
    if (reducedMotion) {
      onProgress(true, true);
      return undefined;
    }

    const section = sectionRef.current;
    const stage = stageRef.current;
    const framePath = framePathRef.current;
    const pen = penRef.current;
    const titleLetters = titleRefs.current.filter(Boolean);
    const subtitleLetters = subtitleRefs.current.filter(Boolean);
    const roleLetters = roleRefs.current.filter(Boolean);
    if (!section || !stage || !framePath || !pen) return undefined;

    const context = gsap.context(() => {
      const pathLength = framePath.getTotalLength();
      const frameMotion = { progress: 0 };
      gsap.set(framePath, {
        strokeDasharray: pathLength,
        strokeDashoffset: pathLength,
      });
      gsap.set([...titleLetters, ...subtitleLetters, ...roleLetters], {
        autoAlpha: 0,
        y: 12,
        filter: "blur(7px)",
      });
      gsap.set(pen, { autoAlpha: 0, x: 0, y: 0 });
      gsap.set(hintRef.current, { autoAlpha: 0, y: 8 });

      function pointInStage(x, y) {
        const svgRect = framePath.ownerSVGElement.getBoundingClientRect();
        const stageRect = stage.getBoundingClientRect();
        return {
          x: svgRect.left - stageRect.left + (x / 1000) * svgRect.width,
          y: svgRect.top - stageRect.top + (y / 360) * svgRect.height,
        };
      }

      function pointAtElement(element) {
        const rect = element.getBoundingClientRect();
        const stageRect = stage.getBoundingClientRect();
        return {
          x: rect.right - stageRect.left + 3,
          y: rect.top + rect.height * 0.56 - stageRect.top,
        };
      }

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${Math.max(1150, window.innerHeight * 1.45)}`,
          pin: stage,
          scrub: 0.12,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (trigger) => {
            const started = trigger.progress > 0.004;
            const navigationVisible = trigger.progress > 0.9;
            if (
              flagsRef.current.started !== started ||
              flagsRef.current.navigation !== navigationVisible
            ) {
              flagsRef.current = { started, navigation: navigationVisible };
              onProgress(started, navigationVisible);
            }
          },
        },
      });

      timeline.to(".opening-atmosphere", { autoAlpha: 1, duration: 0.08 }, 0.01);
      timeline.to(pen, { autoAlpha: 1, duration: 0.02 }, 0.03);
      timeline.to(
        framePath,
        { strokeDashoffset: 0, duration: 0.72, ease: "none" },
        0.08
      );
      timeline.to(
        frameMotion,
        {
          progress: 1,
          duration: 0.72,
          ease: "none",
          onUpdate: () => {
            const point = framePath.getPointAtLength(frameMotion.progress * pathLength);
            const mapped = pointInStage(point.x, point.y);
            gsap.set(pen, { x: mapped.x, y: mapped.y });
          },
        },
        0.08
      );

      const titleStart = 0.92;
      titleLetters.forEach((letter, index) => {
        const at = titleStart + index * 0.06;
        timeline.to(
          pen,
          {
            x: () => pointAtElement(letter).x,
            y: () => pointAtElement(letter).y,
            duration: 0.06,
            ease: "none",
          },
          at
        );
        timeline.to(
          letter,
          { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.045 },
          at
        );
      });

      const subtitleStart = titleStart + titleLetters.length * 0.06 + 0.18;
      subtitleLetters.forEach((letter, index) => {
        const at = subtitleStart + index * 0.038;
        timeline.to(
          pen,
          {
            x: () => pointAtElement(letter).x,
            y: () => pointAtElement(letter).y,
            duration: 0.038,
            ease: "none",
          },
          at
        );
        timeline.to(
          letter,
          { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.032 },
          at
        );
      });

      const roleStart = subtitleStart + subtitleLetters.length * 0.038 + 0.16;
      roleLetters.forEach((letter, index) => {
        const at = roleStart + index * 0.028;
        timeline.to(
          pen,
          {
            x: () => pointAtElement(letter).x,
            y: () => pointAtElement(letter).y,
            duration: 0.028,
            ease: "none",
          },
          at
        );
        timeline.to(
          letter,
          { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.024 },
          at
        );
      });

      const endOfWriting = roleStart + roleLetters.length * 0.028;
      timeline.to(hintRef.current, { autoAlpha: 1, y: 0, duration: 0.12 }, endOfWriting);
      timeline.to(pen, { autoAlpha: 0, duration: 0.1 }, endOfWriting + 0.24);
    }, section);

    ScrollTrigger.refresh();
    return () => context.revert();
  }, [data.profile.role, onProgress, reducedMotion]);

  return (
    <section className="opening-section" ref={sectionRef} aria-label="Portfolio opening">
      <div className="opening-stage" ref={stageRef}>
        <div className="opening-atmosphere" aria-hidden="true">
          <span className="opening-grain" />
          <span className="opening-orbit opening-orbit--one" />
          <span className="opening-orbit opening-orbit--two" />
        </div>
        <div className="opening-center">
          <div className="opening-frame">
            <svg
              className="opening-outline"
              viewBox="0 0 1000 360"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="frame-material" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="var(--glacier)" />
                  <stop offset="46%" stopColor="var(--accent)" />
                  <stop offset="72%" stopColor="var(--ultramarine)" />
                  <stop offset="100%" stopColor="var(--chrome)" />
                </linearGradient>
              </defs>
              <path
                ref={framePathRef}
                d="M 28 20 H 840 L 972 74 V 286 L 922 340 H 78 L 28 286 Z"
                pathLength="100"
              />
            </svg>
            <h1 className="opening-name" aria-label={data.profile.name}>
              <span className="sr-only">{data.profile.name}</span>
              <span className="opening-name__line" aria-hidden="true">
                {Array.from(firstName).map((letter, index) => (
                  <span
                    className="opening-letter"
                    key={`first-${index}`}
                    ref={(element) => {
                      titleRefs.current[index] = element;
                    }}
                  >
                    {letter}
                  </span>
                ))}
              </span>
              <span className="opening-name__line opening-name__line--accent" aria-hidden="true">
                {Array.from(lastName).map((letter, index) => (
                  <span
                    className="opening-letter"
                    key={`last-${index}`}
                    ref={(element) => {
                      titleRefs.current[firstName.length + index] = element;
                    }}
                  >
                    {letter}
                  </span>
                ))}
              </span>
            </h1>
          </div>
          <p className="opening-subtitle" ref={subtitleRef} aria-label="Developer Portfolio">
            <span className="sr-only">Developer Portfolio</span>
            <span aria-hidden="true">
              {subtitle.map((letter, index) => (
                <span
                  className="opening-letter"
                  key={`subtitle-${index}`}
                  ref={(element) => {
                    subtitleRefs.current[index] = element;
                  }}
                >
                  {letter}
                </span>
              ))}
            </span>
          </p>
          <p className="opening-role" ref={roleRef} aria-label={data.profile.role}>
            <span className="sr-only">{data.profile.role}</span>
            <span aria-hidden="true">
              {role.map((letter, index) => (
                <span
                  className="opening-letter"
                  key={`role-${index}`}
                  ref={(element) => {
                    roleRefs.current[index] = element;
                  }}
                >
                  {letter}
                </span>
              ))}
            </span>
          </p>
          <p className="opening-hint" ref={hintRef} aria-hidden="true">
            SCROLL TO CONTINUE <span>↓</span>
          </p>
        </div>
        <div className="hero-pen" ref={penRef} aria-hidden="true">
          <span className="hero-pen__trail" />
          <span className="hero-pen__core" />
          <span className="hero-pen__spark hero-pen__spark--one" />
          <span className="hero-pen__spark hero-pen__spark--two" />
        </div>
        <div className="opening-index" aria-hidden="true">
          <span>SA / 01</span>
          <span>CREATIVE SYSTEMS</span>
        </div>
      </div>
    </section>
  );
}

function Navigation({ data, visible, onThemeToggle }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const navItems = [
    ["About", "#about"],
    ["Skills", "#skills"],
    ["Journey", "#journey"],
    ["Certifications", "#certifications"],
    ["Stack", "#stack"],
    ["Contact", "#contact"],
  ];

  return (
    <motion.header
      className="site-nav"
      initial={false}
      animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : -18 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      aria-hidden={!visible}
      inert={!visible}
      style={{ pointerEvents: visible ? "auto" : "none" }}
    >
      <div className="site-nav__inner">
        <a
          className="site-brand"
          href="#top"
          aria-label={`${data.profile.name}, back to top`}
          onClick={() => setMenuOpen(false)}
        >
          <span className="site-brand__mark">SA</span>
          <span className="site-brand__name">PORTFOLIO</span>
        </a>
        <nav className={`site-links ${menuOpen ? "is-open" : ""}`} aria-label="Primary">
          {navItems.map(([label, href]) => (
            <a href={href} key={href} onClick={() => setMenuOpen(false)}>
              {label}
            </a>
          ))}
        </nav>
        <div className="site-nav__actions">
          <button
            className="theme-toggle"
            type="button"
            onClick={onThemeToggle}
            aria-label="Switch color theme"
          >
            <span aria-hidden="true">◐</span>
          </button>
          <button
            className="menu-toggle"
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            <span />
            <span />
          </button>
        </div>
      </div>
      <motion.span className="site-nav__progress" style={{ scaleX: progress }} />
    </motion.header>
  );
}

function PointerCursor({ enabled }) {
  const pointerX = useMotionValue(-100);
  const pointerY = useMotionValue(-100);
  const x = useSpring(pointerX, { stiffness: 320, damping: 28, mass: 0.42 });
  const y = useSpring(pointerY, { stiffness: 320, damping: 28, mass: 0.42 });
  const trailX = useSpring(pointerX, { stiffness: 110, damping: 24, mass: 0.7 });
  const trailY = useSpring(pointerY, { stiffness: 110, damping: 24, mass: 0.7 });
  const [hovered, setHovered] = useState(false);
  const [finePointer, setFinePointer] = useState(false);
  const active = enabled && finePointer;

  useEffect(() => {
    setFinePointer(window.matchMedia("(pointer: fine)").matches);
  }, []);

  useEffect(() => {
    if (!active) {
      document.body.classList.remove("custom-pointer-on");
      return undefined;
    }
    document.body.classList.add("custom-pointer-on");

    function movePointer(event) {
      pointerX.set(event.clientX);
      pointerY.set(event.clientY);
    }
    function inspectTarget(event) {
      const target = event.target;
      setHovered(
        target instanceof Element &&
          Boolean(target.closest("a, button, input, textarea, [data-cursor='interactive']"))
      );
    }
    function leaveWindow() {
      pointerX.set(-100);
      pointerY.set(-100);
      setHovered(false);
    }

    window.addEventListener("pointermove", movePointer, { passive: true });
    window.addEventListener("pointerover", inspectTarget, { passive: true });
    window.addEventListener("pointerout", inspectTarget, { passive: true });
    window.addEventListener("blur", leaveWindow);
    return () => {
      document.body.classList.remove("custom-pointer-on");
      window.removeEventListener("pointermove", movePointer);
      window.removeEventListener("pointerover", inspectTarget);
      window.removeEventListener("pointerout", inspectTarget);
      window.removeEventListener("blur", leaveWindow);
    };
  }, [active, pointerX, pointerY]);

  return (
    <>
      <motion.span
        className="pointer-trail"
        style={{ x: trailX, y: trailY, opacity: active ? 0.34 : 0 }}
        aria-hidden="true"
      />
      <motion.span
        className={`pointer-core ${hovered ? "is-hovered" : ""}`}
        style={{ x, y, opacity: active ? 1 : 0 }}
        aria-hidden="true"
      >
        <i />
      </motion.span>
    </>
  );
}

function DrawnRule({ className = "" }) {
  const ruleRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useLayoutEffect(() => {
    if (reducedMotion || !ruleRef.current) return undefined;
    const context = gsap.context(() => {
      gsap.fromTo(
        ruleRef.current,
        { scaleX: 0, transformOrigin: "left center" },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: ruleRef.current,
            start: "top 92%",
            end: "top 68%",
            scrub: 0.12,
          },
        }
      );
    }, ruleRef);
    return () => context.revert();
  }, [reducedMotion]);

  return <span ref={ruleRef} className={`drawn-rule ${className}`} aria-hidden="true" />;
}

function Section({ id, number, title, eyebrow, children, className = "" }) {
  return (
    <section className={`story-section ${className}`.trim()} id={id}>
      <div className="story-section__inner">
        <div className="story-section__heading">
          <span className="story-section__number">{number} / 06</span>
          {eyebrow ? <p className="story-section__eyebrow">{eyebrow}</p> : null}
          <ScrollWrite
            as="h2"
            text={title}
            className="story-section__title"
            writer={title.split(" ")[0].slice(0, 8).toUpperCase()}
            end="top 68%"
            scrub={0.12}
          />
        </div>
        <DrawnRule className="story-section__rule" />
        <div className="story-section__content">{children}</div>
      </div>
    </section>
  );
}

function SignalBloom({ reducedMotion }) {
  const figureRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: figureRef,
    offset: ["start end", "end start"],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [18, -18]);
  const parallaxRotate = useTransform(scrollYProgress, [0, 1], [-2, 2]);
  const rotateX = useSpring(0, { stiffness: 140, damping: 22 });
  const rotateY = useSpring(0, { stiffness: 140, damping: 22 });

  return (
    <motion.figure
      ref={figureRef}
      className="signal-figure"
      style={{
        y: reducedMotion ? 0 : parallaxY,
        rotate: reducedMotion ? 0 : parallaxRotate,
        rotateX: reducedMotion ? 0 : rotateX,
        rotateY: reducedMotion ? 0 : rotateY,
        transformPerspective: 900,
      }}
      onPointerMove={(event) => {
        if (reducedMotion || event.pointerType !== "mouse" || !figureRef.current) return;
        const bounds = figureRef.current.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width;
        const y = (event.clientY - bounds.top) / bounds.height;
        rotateX.set((0.5 - y) * 8);
        rotateY.set((x - 0.5) * 8);
      }}
      onPointerLeave={() => {
        rotateX.set(0);
        rotateY.set(0);
      }}
    >
      <div className="signal-figure__stage">
        <span className="signal-figure__chrome" aria-hidden="true" />
        <span className="signal-figure__orbit signal-figure__orbit--outer" />
        <span className="signal-figure__orbit signal-figure__orbit--inner" />
        <span className="signal-figure__axis signal-figure__axis--horizontal" />
        <span className="signal-figure__axis signal-figure__axis--vertical" />
        <picture className="signal-figure__media">
          <source
            media="(prefers-reduced-motion: reduce)"
            srcSet="/static/img/signal-bloom.png?v=signal-bloom-3"
          />
          <img
            src="/static/img/signal-bloom.gif?v=signal-bloom-3"
            alt="A coral cursor tracing an orbital bloom around an SA monogram."
            loading="lazy"
            decoding="async"
          />
        </picture>
        <span className="signal-figure__readout signal-figure__readout--top">
          FIELD / 01
        </span>
        <span className="signal-figure__readout signal-figure__readout--side">
          S · A
        </span>
      </div>
      <figcaption className="signal-figure__caption">
        <span>GENERATIVE STUDY / 01</span>
        <span>SCROLL-LINKED MOTION</span>
      </figcaption>
    </motion.figure>
  );
}

function AboutSection({ data, reducedMotion }) {
  return (
    <Section id="about" number="01" title="ABOUT ME" eyebrow="A PERSON BEHIND THE PIXELS">
      <div className="about-grid">
        <div className="about-copy">
          <ScrollWrite
            text={aboutIntro}
            className="about-copy__lead"
            writer="ABOUT"
          />
          {data.about.paragraphs.map((paragraph, index) => (
            <ScrollWrite
              key={`about-${index}`}
              text={paragraph}
              className="about-copy__detail"
              writer={index === 0 ? "PROFILE" : "BUILD"}
            />
          ))}
        </div>
        <div className="signal-figure-host">
          <SignalBloom reducedMotion={reducedMotion} />
        </div>
      </div>
      <div className="about-facts">
        {data.about.facts.map(([label, value], index) => (
          <motion.article
            className="about-fact"
            key={label}
            initial={reducedMotion ? false : { opacity: 0, x: 18, rotateY: 7 }}
            whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
            viewport={{ once: false, amount: 0.55 }}
            transition={{ duration: 0.62, delay: index * 0.08 }}
            style={{ transformPerspective: 720 }}
          >
            <span className="about-fact__index">0{index + 1}</span>
            <ScrollWrite as="h3" text={label} className="about-fact__label" writer="INFO" />
            <ScrollWrite as="p" text={value} className="about-fact__value" writer="DATA" />
          </motion.article>
        ))}
      </div>
    </Section>
  );
}

function SkillsSection({ skills, reducedMotion }) {
  return (
    <Section id="skills" number="02" title="SKILL SET" eyebrow="TOOLS ARE ONLY THE BEGINNING">
      <div className="skills-stack">
        {skills.map((group, index) => (
          <motion.article
            className="skill-row"
            key={group.group}
            initial={reducedMotion ? false : { opacity: 0, x: 18 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, amount: 0.4 }}
            transition={{ duration: 0.72, delay: index * 0.06 }}
          >
            <span className="skill-row__index">0{index + 1}</span>
            <div className="skill-row__body">
              <ScrollWrite
                as="h3"
                text={group.group}
                className="skill-row__title"
                writer="STACK"
              />
              <div className="skill-tags">
                {group.items.map((skill, skillIndex) => (
                  <motion.span
                    className="skill-tag"
                    key={skill}
                    whileHover={reducedMotion ? undefined : { y: -3, scale: 1.025 }}
                    transition={{ type: "spring", stiffness: 260, damping: 18 }}
                  >
                    <ScrollWrite
                      as="span"
                      text={skill}
                      className="skill-tag__text"
                      writer={skillIndex % 2 ? "BUILD" : "CODE"}
                    />
                  </motion.span>
                ))}
              </div>
            </div>
            <DrawnRule className="skill-row__rule" />
          </motion.article>
        ))}
      </div>
    </Section>
  );
}

function JourneySection({ experience, education, reducedMotion }) {
  return (
    <Section id="journey" number="03" title="THE JOURNEY" eyebrow="PROGRESS, NOT A STRAIGHT LINE">
      <div className="journey-grid">
        <div className="journey-column">
          <ScrollWrite as="h3" text="Experience" className="journey-column__title" writer="WORK" />
          <div className="journey-list">
            {experience.map((item, index) => (
              <motion.article
                className="journey-entry"
                key={`${item.role}-${item.when}`}
                initial={reducedMotion ? false : { opacity: 0, x: -18 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false, amount: 0.35 }}
                transition={{ duration: 0.55, delay: index * 0.08 }}
              >
                <span className="journey-entry__node" aria-hidden="true" />
                <div className="journey-entry__meta">
                  <ScrollWrite as="span" text={item.when} className="journey-entry__date" writer="TIME" />
                  <span>{item.length}</span>
                </div>
                <div className="journey-entry__body">
                  <ScrollWrite as="h4" text={item.role} className="journey-entry__title" writer="ROLE" />
                  <ScrollWrite as="p" text={item.org} className="journey-entry__org" writer="TEAM" />
                  {item.points.map((point, pointIndex) => (
                    <ScrollWrite
                      as="p"
                      text={point}
                      className="journey-entry__detail"
                      writer="WORK"
                      key={`${index}-${pointIndex}`}
                    />
                  ))}
                  <div className="journey-entry__tools">
                    {item.tools.map((tool) => <span key={tool}>{tool}</span>)}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
        <div className="journey-column journey-column--education">
          <ScrollWrite as="h3" text="Education" className="journey-column__title" writer="LEARN" />
          <div className="education-list">
            {education.map((item, index) => (
              <motion.article
                className={`education-entry ${item.current ? "is-current" : ""}`}
                key={`${item.years}-${item.title}`}
                initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.35 }}
                transition={{ duration: 0.58, delay: index * 0.06 }}
              >
                <ScrollWrite as="span" text={item.years} className="education-entry__years" writer="TIME" />
                <ScrollWrite as="h4" text={item.title} className="education-entry__title" writer="STUDY" />
                <ScrollWrite as="p" text={item.school} className="education-entry__school" writer="PLACE" />
                <ScrollWrite as="p" text={item.score} className="education-entry__score" writer="RESULT" />
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}

function CertificationsSection({ certifications, reducedMotion }) {
  return (
    <Section id="certifications" number="04" title="CERTIFICATIONS" eyebrow="ALWAYS LEARNING">
      <div className="cert-grid">
        {certifications.map((group, groupIndex) => (
          <motion.article
            className="cert-group"
            key={group.issuer}
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.64, delay: (groupIndex % 3) * 0.06 }}
          >
            <span className="cert-group__index">0{groupIndex + 1}</span>
            <ScrollWrite as="h3" text={group.issuer} className="cert-group__issuer" writer="LEARN" />
            {group.note ? (
              <ScrollWrite as="p" text={group.note} className="cert-group__note" writer="TRACK" />
            ) : null}
            <ul className="cert-list">
              {group.items.map((item, itemIndex) => (
                <li className="cert-item" key={`${item.name}-${itemIndex}`}>
                  <ScrollWrite as="p" text={item.name} className="cert-item__name" writer="CERT" />
                  {item.detail ? (
                    <ScrollWrite as="p" text={item.detail} className="cert-item__detail" writer="DATE" />
                  ) : null}
                </li>
              ))}
            </ul>
          </motion.article>
        ))}
      </div>
    </Section>
  );
}

function ContactForm() {
  const [values, setValues] = useState({ name: "", email: "", message: "", website: "" });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  async function submitMessage(event) {
    event.preventDefault();
    setErrors({});
    setStatus("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = await response.json();
      if (!response.ok) {
        setErrors(result.errors || {});
        setStatus(result.error || "Please check the form and try again.");
        return;
      }
      setValues({ name: "", email: "", message: "", website: "" });
      setStatus("Message sent. Thank you for reaching out.");
    } catch (error) {
      console.error("Contact form request failed.", error);
      setStatus("The message could not be sent. Please use the email link instead.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="contact-form" onSubmit={submitMessage} noValidate>
      <div className="contact-form__top">
        <span>MESSAGE / DIRECT</span>
        <span className="contact-form__status-dot" aria-hidden="true" />
      </div>
      <label className="form-field">
        <span>Your name</span>
        <input
          type="text"
          name="name"
          value={values.name}
          onChange={updateField}
          autoComplete="name"
          maxLength="80"
          required
          aria-invalid={Boolean(errors.name)}
        />
        {errors.name ? <small>{errors.name}</small> : null}
      </label>
      <label className="form-field">
        <span>Your email</span>
        <input
          type="email"
          name="email"
          value={values.email}
          onChange={updateField}
          autoComplete="email"
          maxLength="120"
          required
          aria-invalid={Boolean(errors.email)}
        />
        {errors.email ? <small>{errors.email}</small> : null}
      </label>
      <label className="form-field">
        <span>Message</span>
        <textarea
          name="message"
          value={values.message}
          onChange={updateField}
          rows="4"
          maxLength="2000"
          required
          aria-invalid={Boolean(errors.message)}
        />
        {errors.message ? <small>{errors.message}</small> : null}
      </label>
      <label className="honeypot" aria-hidden="true">
        Leave this empty
        <input
          type="text"
          name="website"
          value={values.website}
          onChange={updateField}
          tabIndex="-1"
          autoComplete="off"
        />
      </label>
      <div className="contact-form__bottom">
        <button type="submit" disabled={submitting}>
          {submitting ? "Sending…" : "Send message"} <span aria-hidden="true">↗</span>
        </button>
        <p role="status" aria-live="polite">{status}</p>
      </div>
    </form>
  );
}

function ContactSection({ data }) {
  const [copyLabel, setCopyLabel] = useState("COPY");
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(data.profile.email);
      setCopyLabel("COPIED");
      window.setTimeout(() => setCopyLabel("COPY"), 1800);
    } catch (error) {
      console.error("Could not copy the email address.", error);
      setCopyLabel("COPY FAILED");
      window.setTimeout(() => setCopyLabel("COPY"), 2400);
    }
  }

  return (
    <Section
      id="contact"
      number="06"
      title="CONTACT"
      eyebrow="OPEN CHANNEL / AVAILABLE FOR WHAT'S NEXT"
      className="story-section--contact"
    >
      <div className="contact-layout">
        <div className="contact-copy">
          <ScrollWrite
            as="h3"
            text="LET'S BUILD SOMETHING."
            className="contact-copy__headline"
            writer="HELLO"
          />
          <ScrollWrite
            text={data.profile.seeking}
            className="contact-copy__note"
            writer="OPEN"
          />
          <div className="contact-email">
            <a href={`mailto:${data.profile.email}`} aria-label={`Email ${data.profile.email}`}>
              <ScrollWrite as="span" text={data.profile.email} className="contact-email__address" writer="MAIL" />
            </a>
            <button type="button" onClick={copyEmail} aria-live="polite">
              {copyLabel}
            </button>
          </div>
          <a className="contact-phone" href={`tel:${data.profile.phone_link}`}>
            {data.profile.phone}
          </a>
          <div className="social-links">
            {data.links.map((link) => (
              <motion.a
                href={link.url}
                key={link.label}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ x: 5 }}
                transition={{ type: "spring", stiffness: 250, damping: 20 }}
              >
                {link.label} <span aria-hidden="true">↗</span>
              </motion.a>
            ))}
          </div>
        </div>
        <ContactForm />
      </div>
    </Section>
  );
}

function Footer({ data }) {
  return (
    <footer className="site-footer">
      <span>© {data.year} {data.profile.name}</span>
      <span>BUILT WITH INTENTION / FLASK · REACT · GSAP</span>
      <a href="#top">BACK TO THE BEGINNING ↑</a>
    </footer>
  );
}

export default function App({ data, onReady }) {
  const reducedMotion = useReducedMotion() === true;
  const { scrollYProgress } = useScroll();
  const phaseAngle = useTransform(
    scrollYProgress,
    [0, 0.24, 0.52, 0.78, 1],
    ["0deg", "7deg", "19deg", "29deg", "36deg"]
  );
  const phaseOffset = useTransform(
    scrollYProgress,
    [0, 0.24, 0.52, 0.78, 1],
    ["0%", "18%", "56%", "84%", "100%"]
  );
  const [experienceStarted, setExperienceStarted] = useState(reducedMotion);
  const [navigationVisible, setNavigationVisible] = useState(reducedMotion);
  const onProgress = useCallback((started, navigation) => {
    setExperienceStarted((current) => current === started ? current : started);
    setNavigationVisible((current) => current === navigation ? current : navigation);
  }, []);
  const themeToggle = useCallback(() => {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.setAttribute("content", next === "dark" ? "#080A0B" : "#EEEEE7");
    try {
      localStorage.setItem("portfolio-theme-v4", next);
    } catch (error) {
      console.warn("Theme preference could not be saved.", error);
    }
  }, []);

  useEffect(() => {
    onReady();
  }, [onReady]);

  return (
    <motion.div
      className="portfolio-app"
      style={{
        "--phase-angle": reducedMotion ? "0deg" : phaseAngle,
        "--phase-offset": reducedMotion ? "0%" : phaseOffset,
      }}
    >
      <AmbientField reducedMotion={reducedMotion} />
      <OpeningScene
        data={data}
        reducedMotion={reducedMotion}
        onProgress={onProgress}
      />
      <Navigation
        data={data}
        visible={navigationVisible}
        onThemeToggle={themeToggle}
      />
      <main className="story-main">
        <AboutSection data={data} reducedMotion={reducedMotion} />
        <SkillsSection skills={data.skills} reducedMotion={reducedMotion} />
        <JourneySection
          experience={data.experience}
          education={data.education}
          reducedMotion={reducedMotion}
        />
        <CertificationsSection
          certifications={data.certifications}
          reducedMotion={reducedMotion}
        />
        <Section id="stack" number="05" title="STACK" eyebrow="FROM THE BROWSER TO THE CLOUD">
          <div className="stack-path">
            {data.stackPath.map((stop, index) => (
              <motion.article
                className="stack-stop"
                key={stop.layer}
                initial={reducedMotion ? false : { opacity: 0, x: 14, rotateY: 12 }}
                whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
                viewport={{ once: false, amount: 0.45 }}
                transition={{ duration: 0.52, delay: index * 0.1 }}
                style={{ transformPerspective: 640 }}
              >
                <span className="stack-stop__number">0{index + 1}</span>
                <ScrollWrite as="h3" text={stop.layer} className="stack-stop__title" writer="LAYER" />
                <ScrollWrite as="p" text={stop.tools} className="stack-stop__tools" writer="TOOLS" />
              </motion.article>
            ))}
          </div>
        </Section>
        <ContactSection data={data} />
      </main>
      <Footer data={data} />
      <PointerCursor enabled={experienceStarted && navigationVisible && !reducedMotion} />
    </motion.div>
  );
}
