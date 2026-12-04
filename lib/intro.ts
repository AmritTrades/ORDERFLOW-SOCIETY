"use client";

import { useEffect, useState } from "react";

/*
 * Intro signals.
 *  - slide start: the intro panel begins sliding up (the hero globe starts here)
 *  - done:        the slide-up has finished and the panel is gone (hero text, ticker,
 *                 loops and the carousel's WebGL start here)
 * The splash fires both. If the intro is skipped (reduced motion) they fire at once,
 * and a failsafe fires them anyway after FAILSAFE_MS so nothing can wait forever.
 */
const FAILSAFE_MS = 3000;

let slid = false;
let done = false;
const slideSubs = new Set<() => void>();
const doneSubs = new Set<() => void>();
let failsafe = 0;

function skipped(): boolean {
  return typeof document !== "undefined" && document.documentElement.dataset.splash === "skip";
}

function armFailsafe() {
  if (failsafe || typeof window === "undefined") return;
  failsafe = window.setTimeout(markIntroDone, FAILSAFE_MS);
}

export function markIntroSlideStart(): void {
  if (slid) return;
  slid = true;
  slideSubs.forEach((f) => f());
  slideSubs.clear();
}

export function markIntroDone(): void {
  markIntroSlideStart();
  if (done) return;
  done = true;
  doneSubs.forEach((f) => f());
  doneSubs.clear();
}

function subscribe(set: Set<() => void>, ready: () => boolean, cb: () => void): () => void {
  if (skipped()) markIntroDone();
  if (ready()) {
    cb();
    return () => {};
  }
  set.add(cb);
  armFailsafe();
  return () => {
    set.delete(cb);
  };
}

/** Runs cb when the intro starts sliding up (immediately if it already has, or was skipped). */
export function onIntroSlideStart(cb: () => void): () => void {
  return subscribe(slideSubs, () => slid, cb);
}

/** Runs cb once the intro is over (immediately if it already is, or was skipped). */
export function onIntroDone(cb: () => void): () => void {
  return subscribe(doneSubs, () => done, cb);
}

/** false during the intro, true once it has finished (or was skipped). */
export function useIntroDone(): boolean {
  const [isDone, setDone] = useState(false);
  useEffect(() => onIntroDone(() => setDone(true)), []);
  return isDone;
}
