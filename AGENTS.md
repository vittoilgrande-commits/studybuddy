# StudyBuddy Multi-Agent System

StudyBuddy is an avatar-first AI study companion. Every implementation must preserve emotional UX, premium visual quality, component reuse, and architectural consistency.

## Execution Order

1. Design System Agent
2. Product Consistency Agent audit
3. Core Architecture Setup
4. Avatar Engine Agent
5. Voice AI Agent
6. RAG & Memory Agent
7. PDF Experience Agent
8. Study Experience Agent
9. Performance & Scaling Agent
10. Final Product Consistency Audit

## Global Product Rules

- Avatar-first, companion-first, emotion-first.
- Never create generic SaaS dashboards or enterprise layouts.
- Reuse existing components before adding new ones.
- Preserve working systems and evolve incrementally.
- Every screen must feel premium, warm, calm, animated, and immersive.

## Visual Direction

- Warm cream backgrounds.
- Pastel purple accents.
- Glassmorphism surfaces.
- Soft shadows and large radii.
- Framer Motion interactions.
- Pixar-like semi-realistic 3D avatar style.

## Current Implementation State

- Next.js App Router with Supabase auth/storage/database.
- Premium visual components live in `src/components/premium`.
- Avatar system lives in `src/components/avatar` and `src/lib/avatar-catalog.ts`.
- Design-system reference route is `/design-system`.
