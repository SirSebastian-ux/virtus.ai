"use client";

import { useEffect, useState } from "react";

const experiences = [
  ["Explore ideas", "I have an idea I want to explore. Help me examine its possibilities, assumptions, and alternatives.", "start", 24],
  ["Build a new habit", "Help me build one sustainable habit. Start by asking about my goal, routine, and biggest obstacles.", "end", 74],
  ["Grow your team", "Help me choose one skill my team could practice and plan a short exercise for it.", "end", 22],
  ["Practice a skill", "Help me rehearse a skill in a realistic scenario and give me feedback.", "start", 78],
  ["Talk it through", "I'd like to talk something through. Listen first, then help me think it through.", "center", 44],
  ["Make a decision", "Help me think through a decision and compare my options.", "end", 46],
  ["Find your next step", "Help me choose one practical next step. Ask what I'm working toward first.", "center", 78],
  ["Prepare for feedback", "Help me practice giving difficult feedback clearly and respectfully.", "center", 23],
  ["Handle a challenge", "I'm facing a challenge. Help me reflect on my response and identify practical next steps.", "start", 49],
  ["Grow your business", "Help me identify one area of my business where a small change could make a difference.", "end", 68],
];

const SHOW_MS = 2000;
const FADE_MS = 180;

export default function LuxuryWelcome({ onSelectPrompt, disabled = false, composing = false }) {
  const [index, setIndex] = useState(0);
  const [fading, setFading] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [canAnimate, setCanAnimate] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setCanAnimate(!preference.matches);
    const updateVisibility = () => setPageVisible(document.visibilityState === "visible");
    updatePreference();
    updateVisibility();
    preference.addEventListener("change", updatePreference);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      preference.removeEventListener("change", updatePreference);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  const rotating = canAnimate && pageVisible && !paused && !hovered && !focused && !disabled && !composing;
  useEffect(() => {
    if (!rotating) return;
    const fade = window.setTimeout(() => setFading(true), SHOW_MS);
    const next = window.setTimeout(() => {
      setFading(false);
      setIndex((previous) => (previous + 1) % experiences.length);
    }, SHOW_MS + FADE_MS);
    return () => {
      window.clearTimeout(fade);
      window.clearTimeout(next);
    };
  }, [index, rotating]);

  function showNext() {
    setFading(false);
    setIndex((previous) => (previous + 1) % experiences.length);
  }

  const [title, prompt, position, top] = experiences[index];
  return (
    <section className="virtus-luxury-hero" aria-labelledby="virtus-luxury-welcome-title">
      <p className="virtus-luxury-eyebrow">Your personal development space</p>
      <div className="virtus-luxury-divider" aria-hidden="true"><span>✦</span></div>
      <h1 id="virtus-luxury-welcome-title" className="virtus-luxury-heading">
        What would you like to explore <span>today?</span>
      </h1>
      <p className="virtus-luxury-description">Pick a suggestion or ask Virtus anything.</p>
      <div
        className="virtus-suggestion-stage"
        onFocusCapture={() => { setFading(false); setFocused(true); }}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
        }}
      >
        {!composing && !disabled && (
          <>
            <div key={index} className="virtus-suggestion-position" data-position={position} style={{ top: `${top}%` }}>
              <button
                type="button"
                className="virtus-suggestion-plate"
                data-fading={rotating && fading}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") { setFading(false); setHovered(true); }
                }}
                onPointerLeave={() => setHovered(false)}
                onClick={() => onSelectPrompt?.(prompt)}
              >
                <small><span aria-hidden="true">◇</span> Virtus AI says</small>
                <span>{title}</span>
              </button>
            </div>
            <div className="virtus-suggestion-controls" aria-label="Suggestion controls">
              {canAnimate && <button type="button" onClick={() => { setFading(false); setPaused((value) => !value); }}>{paused ? "Resume" : "Pause"}</button>}
              <button type="button" onClick={() => { setHovered(false); showNext(); }}>Next suggestion</button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
