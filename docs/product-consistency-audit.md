# StudyBuddy Product Consistency Audit

Date: 2026-05-24

## Verdict

The product direction is correct: the app has moved from a dashboard-first layout to a warm, avatar-first shell with premium cream/lavender styling, mockup-matched reference assets, and an always-present assistant overlay.

The current implementation is buildable and visually closer to the requested mockups, but it is not yet a fully component-driven premium product. Several screens still rely on static reference imagery with clickable hotspots. That is acceptable as a temporary fidelity bridge, but it must be replaced progressively with reusable live components.

## What Matches The Vision

- Avatar-first home composition: the central scene dominates the dashboard, with tools secondary.
- Premium shell: sidebar, navbar, panels, shadows, and cream/lavender palette now match the mockup direction.
- Emotional companion presence: `AvatarStage` and `AvatarOverlayGate` keep the buddy visible and interactive.
- Design system foundation: tokens, premium buttons, inputs, panels, skeletons, voice pill, waveform, and floating dock exist.
- Core study functionality is preserved: auth, materials, RAG, chat, voice, quiz, oral exam, flashcards, and progression routes still compile.

## Product Risks

1. Static reference screens
   - `dashboard/study/live` and `dashboard/pdf-study` use screenshot-driven layouts.
   - Risk: they look close to the mockup, but interaction depth is limited.
   - Action: replace each reference layer with live premium components, starting from voice session and PDF assistant.

2. Avatar engine is still 2.5D, not a realtime emotional engine
   - `AvatarStage` uses cropped images and Framer Motion.
   - Risk: it feels alive enough for a first pass, but cannot support lip-sync, expression blending, or WebRTC state sync yet.
   - Action: create a domain-level avatar engine state model, then add React Three Fiber when assets and performance budget are ready.

3. Navigation active state is hard-coded
   - Sidebar marks Home active regardless of route.
   - Risk: polish regression across non-home screens.
   - Action: convert sidebar items to a client component using pathname-aware active state.

4. Design tokens are partly centralized, partly inline
   - New primitives use tokens, but older screens still have raw colors and radii.
   - Risk: inconsistent future work and slower polish.
   - Action: migrate high-traffic screens to `src/lib/design-system.ts` tokens and premium primitives.

5. Backend architecture exists but is service-flat
   - AI, RAG, voice, progression, and quiz services are in `src/services`.
   - Risk: as realtime/avatar systems grow, ownership boundaries blur.
   - Action: add feature-based folders that re-export or wrap existing stable services without breaking API routes.

## Step 2 Decision

Proceed to Core Architecture Setup without replacing working systems. The next step should create explicit product domains:

- `features/avatar`
- `features/voice`
- `features/rag`
- `features/study`
- `features/quiz`
- `features/analytics`
- `features/gamification`
- `features/realtime`

These folders should initially host typed contracts, state machines, prompt interfaces, and orchestration helpers. Existing API routes and services should continue working while new screens migrate to the domain structure.

