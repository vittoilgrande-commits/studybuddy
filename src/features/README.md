# StudyBuddy Feature Architecture

StudyBuddy now uses a feature-oriented architecture layered over the existing working services.

The goal is not to move files for its own sake. The goal is to make each product domain explicit while keeping current API routes stable.

## Domains

- `avatar`: emotional state, motion profiles, personality runtime contracts.
- `voice`: voice pipeline states, waveform/subtitle/avatar signals.
- `realtime`: server-side realtime study instructions and session contracts.
- `rag`: retrieval contracts for semantic study context.
- `study`: user-facing study modes and quick actions.
- `quiz`: adaptive quiz and exam feedback contracts.
- `analytics`: progress insight contracts.
- `gamification`: rewards and cosmetic unlock contracts.
- `shared`: cross-feature result helpers.

## Migration Strategy

1. Keep existing `src/services/*` imports working.
2. Move new domain logic into `src/features/*`.
3. Let services become thin server adapters around feature contracts.
4. Convert screenshot-backed premium screens into live feature components one screen at a time.

## Current Integration Point

`src/services/realtime.ts` now delegates prompt construction to `src/features/realtime/server.ts`.

