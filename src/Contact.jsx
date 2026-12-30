import { useEffect, useRef, useState } from "react";
import { EMAIL, GITHUB, KAGGLE, LINKEDIN, newTab } from "./content";
import { createWords } from "./words";

const CV = `${import.meta.env.BASE_URL}Nguyen-Viet-Anh-CV.pdf`;
const HELLO = "Let’s talk";
const MAIL_WORD = "Say hello";
const links = [
  ["CV", CV, "My CV"],
  ["LinkedIn", LINKEDIN, "LinkedIn"],
  ["GitHub", GITHUB, "GitHub"],
  ["Kaggle", KAGGLE, "Kaggle"],
];

// A link that has the dots spell its word while it is pointed at or focused.
function WordLink({ word, onWord, children, ...link }) {
  return (
    <a
      {...link}
      onPointerEnter={(event) => event.pointerType !== "touch" && onWord(word)}
      onPointerLeave={() => onWord(HELLO)}
      onFocus={() => onWord(word)}
      onBlur={() => onWord(HELLO)}
    >
      {children}
    </a>
  );
}

export default function Contact() {
  const canvas = useRef(null);
  const words = useRef(null);
  const [drawn, setDrawn] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let live = true;
    const dots = createWords(canvas.current);
    words.current = dots;
    // The letters are read from the web font, so it has to be there first.
    document.fonts
      .load('720 100px "Archivo Variable"')
      .catch(() => {})
      .then(() => {
        if (!live) return;
        if (!dots) return setDrawn(false);
        dots.write(HELLO);
        return dots.prepare([MAIL_WORD, ...links.map(([, , word]) => word)]);
      });
    return () => {
      live = false;
      dots?.stop();
    };
  }, []);

  const write = (word) => words.current?.write(word);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <footer id="contact" className="contact">
      <h2 className={drawn ? "unseen" : undefined}>{HELLO}</h2>
      <div className="contact-word" aria-hidden="true" hidden={!drawn}>
        <canvas ref={canvas} />
      </div>
      <div className="contact-row">
        <div>
          <p>Hiring a data engineer? Write to me.</p>
          <p className="contact-mail">
            <WordLink
              className="button"
              href={`mailto:${EMAIL}`}
              word={MAIL_WORD}
              onWord={write}
            >
              {EMAIL}
            </WordLink>
            <button type="button" onClick={copy} aria-live="polite">
              {copied ? "Copied" : "Copy"}
            </button>
          </p>
        </div>
        <ul>
          {links.map(([name, href, word]) => (
            <li key={name}>
              <WordLink {...newTab} href={href} word={word} onWord={write}>
                {name}
              </WordLink>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
