"use client";

import { useEffect, useState } from "react";

/*
 * "Intro finished" signal. The splash calls markIntroDone() when its slide-up ends
 * (or right away when the inline head script decided to skip it). Heavy work —
 * the hero WebGL globe, the ticker, the hero text entrance, the carousel's WebGL —
 * waits for it, so nothing competes with the slide.
 */
let done = false;
const subs = new Set<() => void>();

function skipped(): boolean {
  return typeof document !== "undefined" && document.documentElement.dataset.splash === "skip";
}

export function markIntroDone(): void {
  if (done) return;
  done = true;
  subs.forEach((f) => f());
  subs.clear();
}

/** Runs cb once the intro is over (immediately if it already is). Returns an unsubscribe. */
export function onIntroDone(cb: () => void): () => void {
  if (done || skipped()) {
    done = true;
    cb();
    return () => {};
  }
  subs.add(cb);
  return () => {
    subs.delete(cb);
  };
}

/** false during the intro, true once it has finished (or was skipped). */
export function useIntroDone(): boolean {
  const [isDone, setDone] = useState(false);
  useEffect(() => onIntroDone(() => setDone(true)), []);
  return isDone;
}
