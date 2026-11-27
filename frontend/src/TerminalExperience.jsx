import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { gsap } from "gsap";

const commandList = [
  "help",
  "whoami",
  "role",
  "about",
  "skills",
  "projects",
  "experience",
  "education",
  "certifications",
  "github",
  "contact",
  "clear",
];

function projectLines(projects = []) {
  if (!projects.length) return ["No projects are published in the portfolio data yet."];

  return projects.flatMap((project, index) => [
    `${String(index + 1).padStart(2, "0")}. ${project.title || project.name || "Untitled project"}`,
    project.status ? `   status: ${project.status}` : null,
    project.stack?.length ? `   stack: ${project.stack.join(", ")}` : null,
    ...(project.points || []).map((point) => `   ${point}`),
    ...(project.links || []).map((link) => ({
      text: `   ${link.label}: ${link.url}`,
      href: link.url,
    })),
  ].filter(Boolean));
}

function commandOutput(rawCommand, data) {
  const command = rawCommand.trim().toLowerCase();
  const github = data.links?.find((link) => link.label.toLowerCase() === "github");

  if (command === "clear") return { clear: true, lines: [] };
  if (command === "help") {
    return {
      lines: [
        "available commands:",
        "  whoami  role  about  skills  projects",
        "  experience  education  certifications",
        "  github  contact  clear",
        "shortcuts: Ctrl+L clears the terminal, ↑ recalls the previous command",
      ],
    };
  }
  if (command === "whoami") return { lines: [data.profile.name] };
  if (command === "role") return { lines: [data.profile.role] };
  if (command === "about" || command === "cat about.txt") {
    return { lines: [data.profile.headline, ...(data.about?.paragraphs || [])] };
  }
  if (command === "skills") {
    return {
      lines: (data.skills || []).flatMap((group) => [
        `${group.group}:`,
        `  ${(group.items || []).join(" · ")}`,
      ]),
    };
  }
  if (command === "projects" || command === "ls projects/") {
    return { lines: projectLines(data.projects || []) };
  }
  if (command === "experience") {
    return {
      lines: (data.experience || []).flatMap((item) => [
        `${item.role} — ${item.org}`,
        `  ${item.when}${item.length ? ` · ${item.length}` : ""}`,
        ...(item.points || []).map((point) => `  ${point}`),
      ]),
    };
  }
  if (command === "education") {
    return {
      lines: (data.education || []).flatMap((item) => [
        `${item.title} — ${item.school}`,
        `  ${item.years} · ${item.score}`,
      ]),
    };
  }
  if (command === "certifications") {
    return {
      lines: (data.certifications || []).flatMap((group) => [
        `${group.issuer}${group.note ? ` / ${group.note}` : ""}`,
        ...(group.items || []).map((item) => `  ${item.name} — ${item.detail}`),
      ]),
    };
  }
  if (command === "github") {
    return {
      lines: github
        ? [{ text: github.url, href: github.url }]
        : ["No GitHub profile is configured."],
    };
  }
  if (command === "contact") {
    const socialLinks = (data.links || []).map((link) => ({
      text: `${link.label}: ${link.url}`,
      href: link.url,
    }));
    return {
      lines: [
        { text: `email: ${data.profile.email}`, href: `mailto:${data.profile.email}` },
        { text: `phone: ${data.profile.phone}`, href: `tel:${data.profile.phone_link}` },
        ...socialLinks,
      ],
    };
  }
  if (command === "ls" || command === "pwd") {
    return { lines: ["about.txt  skills/  experience/  education/  certifications/  projects/"] };
  }
  return { lines: [`command not found: ${rawCommand}. Run "help" to see available commands.`] };
}

function TerminalLine({ line }) {
  if (typeof line === "string") return <p className="terminal-line">{line}</p>;
  return (
    <p className="terminal-line">
      <a href={line.href} target={line.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
        {line.text}
      </a>
    </p>
  );
}

function HandIllustration({ keyboardHandRef, mouseHandRef }) {
  return (
    <svg
      className="terminal-hands"
      viewBox="0 0 700 180"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="hand-shade" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#777" stopOpacity=".34" />
          <stop offset="1" stopColor="#111" stopOpacity=".72" />
        </linearGradient>
      </defs>
      <g ref={keyboardHandRef} className="terminal-hand terminal-hand--keyboard">
        <path d="M56 180 65 152 85 129 97 103 97 69q1-12 10-11 9 1 8 13l-1 27 9-57q2-12 12-9 10 2 7 15l-7 54 15-61q4-12 13-8 9 4 5 17l-12 56 19-48q5-11 14-6 8 5 2 18l-17 53 20-31q7-10 15-3 7 7 0 17l-23 37 37 26 6 31Z" />
        <path d="m93 111 19 5m-8-13 20 5m-7-15 19 5m-6-15 17 5m-43 45q35 13 68 2" />
      </g>
      <g ref={mouseHandRef} className="terminal-hand terminal-hand--mouse">
        <path d="m433 180 7-26 20-24 13-27 2-38q1-11 10-10 9 1 8 13l-2 27 11-56q2-11 12-9 10 2 7 14l-9 54 16-48q5-11 13-7 8 5 3 17l-15 48 20-35q6-10 14-5 8 6 2 17l-21 41 22 17 9 37Z" />
        <path d="m472 130q30 13 58 2m-42-21 18 5m-7-15 19 5m-5-15 17 5" />
      </g>
    </svg>
  );
}

export default function TerminalExperience({ data }) {
  const reducedMotion = useReducedMotion() === true;
  const [history, setHistory] = useState([]);
  const [command, setCommand] = useState("");
  const [activeKey, setActiveKey] = useState("");
  const [autoTyping, setAutoTyping] = useState(true);
  const inputRef = useRef(null);
  const outputRef = useRef(null);
  const environmentRef = useRef(null);
  const keyboardHandRef = useRef(null);
  const mouseHandRef = useRef(null);
  const timersRef = useRef(new Set());
  const sequenceStartedRef = useRef(false);
  const previousCommandRef = useRef("");
  const releaseKeyTimerRef = useRef(null);
  const wheelTimerRef = useRef(null);

  function pause(milliseconds) {
    return new Promise((resolve) => {
      const timer = window.setTimeout(() => {
        timersRef.current.delete(timer);
        resolve();
      }, milliseconds);
      timersRef.current.add(timer);
    });
  }

  function flashKey(character) {
    const key = character === " "
      ? "SPACE"
      : /^[a-z0-9]$/i.test(character)
        ? character.toUpperCase()
        : "ENTER";
    setActiveKey(key);
    if (releaseKeyTimerRef.current) window.clearTimeout(releaseKeyTimerRef.current);
    releaseKeyTimerRef.current = window.setTimeout(() => setActiveKey(""), 110);
  }

  function execute(rawCommand) {
    const result = commandOutput(rawCommand, data);
    previousCommandRef.current = rawCommand;
    if (result.clear) {
      setHistory([]);
      return;
    }
    setHistory((previous) => [
      ...previous,
      { command: rawCommand, lines: result.lines, id: `${Date.now()}-${previous.length}` },
    ]);
  }

  useEffect(() => {
    if (sequenceStartedRef.current) return undefined;
    sequenceStartedRef.current = true;
    let cancelled = false;

    async function typeOpeningSequence() {
      const openingCommands = ["whoami", "role", "cat about.txt", "ls projects/"];
      await pause(reducedMotion ? 0 : 350);
      for (const openingCommand of openingCommands) {
        if (cancelled) return;
        for (const character of openingCommand) {
          setCommand((current) => current + character);
          flashKey(character);
          await pause(reducedMotion ? 0 : 28);
          if (cancelled) return;
        }
        await pause(reducedMotion ? 0 : 150);
        execute(openingCommand);
        setCommand("");
        await pause(reducedMotion ? 0 : 260);
      }
      if (!cancelled) {
        setAutoTyping(false);
        inputRef.current?.focus();
      }
    }

    typeOpeningSequence();
    return () => {
      cancelled = true;
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
      timersRef.current.clear();
      if (releaseKeyTimerRef.current) window.clearTimeout(releaseKeyTimerRef.current);
      if (wheelTimerRef.current) window.clearTimeout(wheelTimerRef.current);
    };
  }, [data, reducedMotion]);

  useEffect(() => {
    if (!outputRef.current) return;
    outputRef.current.scrollTo({
      top: outputRef.current.scrollHeight,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }, [history, reducedMotion]);

  useEffect(() => {
    if (reducedMotion || !environmentRef.current) return undefined;
    const context = gsap.context(() => {
      gsap.fromTo(
        [".terminal-context", ".terminal-session__meta", ".terminal-status"],
        { autoAlpha: 0, y: 8 },
        { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08, ease: "power2.out" }
      );
    }, environmentRef);
    return () => context.revert();
  }, [reducedMotion]);

  function submitCommand(event) {
    event.preventDefault();
    const submitted = command.trim();
    if (!submitted || autoTyping) return;
    execute(submitted);
    setCommand("");
    flashKey("ENTER");
    inputRef.current?.focus();
  }

  function handleKeyDown(event) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "l") {
      event.preventDefault();
      setHistory([]);
      setCommand("");
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setCommand(previousCommandRef.current);
      return;
    }
    if (event.key === "Escape") {
      setCommand("");
      return;
    }
    if (event.key === "Tab") {
      event.preventDefault();
      const match = commandList.find((item) => item.startsWith(command.toLowerCase()));
      if (match) setCommand(match);
    }
  }

  function moveMouseHand(event) {
    if (reducedMotion || !environmentRef.current || !mouseHandRef.current) return;
    const bounds = environmentRef.current.getBoundingClientRect();
    const horizontal = (event.clientX - bounds.left) / bounds.width;
    const vertical = (event.clientY - bounds.top) / bounds.height;
    const baseOffset = Math.min(300, Math.max(80, window.innerWidth * 0.18));
    mouseHandRef.current.style.transform =
      `translate(${baseOffset + (horizontal - 0.72) * 7}px, ${(vertical - 0.52) * 3}px)`;
    environmentRef.current.style.setProperty("--pointer-x", `${event.clientX}px`);
    environmentRef.current.style.setProperty("--pointer-y", `${event.clientY}px`);
  }

  function tiltWithScroll(event) {
    if (reducedMotion || !environmentRef.current) return;
    const tilt = Math.max(-0.7, Math.min(0.7, event.deltaY * 0.002));
    environmentRef.current.style.setProperty("--scroll-depth", `${tilt}deg`);
    if (wheelTimerRef.current) window.clearTimeout(wheelTimerRef.current);
    wheelTimerRef.current = window.setTimeout(() => {
      environmentRef.current?.style.setProperty("--scroll-depth", "0deg");
    }, 140);
  }

  const github = data.links?.find((link) => link.label.toLowerCase() === "github");
  const keyboardRows = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];

  return (
    <main
      className="terminal-environment"
      ref={environmentRef}
      onPointerMove={moveMouseHand}
      onWheel={tiltWithScroll}
      aria-label="Interactive developer terminal"
    >
      <header className="terminal-topline">
        <span>shubh@dev-machine:~</span>
        <span>LOCAL SESSION / {data.year}</span>
        {github ? (
          <a href={github.url} target="_blank" rel="noreferrer">GITHUB ↗</a>
        ) : <span>PORTFOLIO</span>}
      </header>

      <div className="terminal-desktop">
        <aside className="terminal-context terminal-context--left" aria-label="Profile metadata">
          <span className="terminal-dim">USER.PROFILE</span>
          <p>{data.profile.name}</p>
          <span className="terminal-dim">ROLE</span>
          <p>{data.profile.role}</p>
          <span className="terminal-dim">ENVIRONMENT</span>
          <p>PYTHON / WEB / CLOUD</p>
        </aside>

        <section className="terminal-window" aria-label="Terminal session">
          <div className="terminal-session">
            <div className="terminal-session__meta">
              <span>bash — interactive portfolio</span>
              <span>UTF-8 · 80×24</span>
            </div>
            <div className="terminal-output" ref={outputRef} aria-live="polite">
              {history.map((entry) => (
                <div className="terminal-entry" key={entry.id}>
                  <p className="terminal-command">
                    <span>shubh@dev-machine:~$</span> {entry.command}
                  </p>
                  {entry.lines.map((line, index) => (
                    <TerminalLine key={`${entry.id}-${index}`} line={line} />
                  ))}
                </div>
              ))}
            </div>
            <form className="terminal-prompt" onSubmit={submitCommand}>
              <label htmlFor="terminal-command-input">shubh@dev-machine:~$</label>
              <input
                autoComplete="off"
                autoCapitalize="off"
                spellCheck="false"
                id="terminal-command-input"
                ref={inputRef}
                value={command}
                onChange={(event) => {
                  const next = event.target.value;
                  if (next.length > command.length) flashKey(next.charAt(next.length - 1));
                  setCommand(next);
                }}
                onKeyDown={handleKeyDown}
                disabled={autoTyping}
                aria-label="Enter a portfolio terminal command"
              />
              <span className="terminal-caret" aria-hidden="true" />
            </form>
          </div>
        </section>

        <aside className="terminal-context terminal-context--right" aria-label="Live profile data">
          <span className="terminal-dim">const profile = {"{"}</span>
          <p><span>name:</span> "{data.profile.name}"</p>
          <p><span>role:</span> "{data.profile.role}"</p>
          <p><span>skills:</span> {(data.skills || []).length} groups</p>
          <p><span>projects:</span> {data.projects?.length || 0} published</p>
          <span className="terminal-dim">{"}"}</span>
        </aside>
      </div>

      <footer className="terminal-status">
        <span>{autoTyping ? "INPUT / AUTOMATED" : "INPUT / READY"}</span>
        <span>TYPE <kbd>help</kbd> FOR COMMANDS</span>
        <span>ESC / CLEAR · ↑ / HISTORY</span>
      </footer>

      <div
        className="terminal-hardware"
        data-typing={autoTyping || Boolean(activeKey)}
        aria-hidden="true"
      >
        <div className="terminal-keyboard">
          {keyboardRows.map((row, rowIndex) => (
            <div className={`terminal-keyboard__row terminal-keyboard__row--${rowIndex + 1}`} key={row}>
              {Array.from(row).map((key) => (
                <span
                  className="terminal-key"
                  data-active={activeKey === key}
                  key={key}
                >
                  {key}
                </span>
              ))}
            </div>
          ))}
          <div className="terminal-keyboard__row terminal-keyboard__row--bottom">
            <span className="terminal-key terminal-key--wide">CTRL</span>
            <span className="terminal-key terminal-key--wide">SHIFT</span>
            <span className="terminal-key terminal-key--space" data-active={activeKey === "SPACE"} />
            <span className="terminal-key terminal-key--wide" data-active={activeKey === "ENTER"}>ENTER</span>
          </div>
        </div>
        <div className="terminal-mouse">
          <span />
        </div>
        <HandIllustration
          keyboardHandRef={keyboardHandRef}
          mouseHandRef={mouseHandRef}
        />
      </div>
    </main>
  );
}
