"use client";

import { create } from "zustand";
import { reduceAvatarState } from "@/features/avatar/state-machine";
import type { AvatarRuntimeState } from "@/features/avatar/types";
import type { PersonaKey } from "@/lib/personas";

type AvatarEvent = Parameters<typeof reduceAvatarState>[1];

interface AvatarStore {
  state: AvatarRuntimeState;
  setPersona: (personaKey: PersonaKey) => void;
  send: (event: AvatarEvent) => void;
}

export const useAvatarStore = create<AvatarStore>((set) => ({
  state: {
    personaKey: "senpai-calm",
    emotion: "idle",
    isFullscreen: false,
    isVoiceConnected: false,
    lastInteractionAt: null,
  },
  setPersona: (personaKey) =>
    set((current) => ({
      state: {
        ...current.state,
        personaKey,
      },
    })),
  send: (event) =>
    set((current) => ({
      state: reduceAvatarState(current.state, event),
    })),
}));

