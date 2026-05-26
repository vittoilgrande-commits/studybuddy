# StudyBuddy Premium Architecture

## Design System

StudyBuddy is an avatar-first study companion. The UI supports the feeling of studying with a person, not operating a tool.

Core visual language:
- Warm cream backgrounds: `#f6f1eb`, `#efe4d9`, `#d8c7b8`
- Primary emotional accent: muted purple `#7c5cff`
- Surfaces: translucent white, soft borders, large rounded corners
- Shadows: broad, low-opacity warm shadows
- Motion: breathing avatar idle, calm voice wave, soft hover scale, no aggressive gamified motion

Typography:
- Modern sans serif
- Large greeting and screen titles
- Short supporting copy
- Avoid dense blocks outside learning content

## File Tree

```text
src/
  app/
    (auth)/
      login/
      register/
    api/
      chat/
      realtime/session/
      voice/
      quiz/
      oral-exam/
      progression/
    dashboard/
      page.tsx                  # Avatar-first home
      avatar/page.tsx           # Avatar customization
      focus/page.tsx            # Pomodoro focus environment
      progress/page.tsx         # Soft analytics
      pdf-study/page.tsx        # PDF + avatar study mode shell
      study/live/page.tsx       # Realtime live study room
      materials/
      oral-exam/
      quiz/
      flashcards/
  components/
    avatar/
      avatar-stage.tsx          # Animated 2.5D avatar
      avatar-overlay-gate.tsx
    premium/
      premium-panel.tsx
      reference-screen.tsx
      voice-wave.tsx
    layout/
    materials/
    oral-exam/
    quiz/
    voice/
  lib/
    avatar-catalog.ts
    personas.ts
    supabase/
  services/
    chat-prompt.ts
    persona-prompt.ts
    realtime.ts
    rag.ts
    progression.ts
```

## Layout Architecture

```mermaid
graph TD
  A["Dashboard Shell"] --> B["Soft Sidebar"]
  A --> C["Avatar-First Main Surface"]
  A --> D["Context Panels"]
  C --> E["Avatar Stage"]
  C --> F["Voice CTA"]
  C --> G["Study Actions"]
  D --> H["Next Session"]
  D --> I["Materials"]
  D --> J["Personality Picker"]
```

## Realtime Voice Architecture

```mermaid
sequenceDiagram
  participant User
  participant Browser
  participant NextAPI as Next.js API
  participant OpenAI as OpenAI Realtime
  participant RAG as Supabase pgvector

  User->>Browser: Speaks
  Browser->>NextAPI: Request ephemeral realtime session
  NextAPI->>OpenAI: Create client secret
  Browser->>OpenAI: WebRTC audio stream
  OpenAI->>RAG: Context request through app tools/API
  RAG-->>OpenAI: Relevant study chunks
  OpenAI-->>Browser: Voice + text response
  Browser-->>User: Avatar reacts and speaks
```

## Personality Prompt Templates

Calm Senpai:
```text
You are a patient study companion. Explain slowly, validate effort, ask one gentle follow-up question, and keep the user emotionally safe.
```

Strict Sensei:
```text
You are a precise oral examiner. Challenge vague answers, demand definitions and causal links, but never insult the student.
```

Energetic Rival:
```text
You are a fast, motivating rival. Keep momentum high, celebrate correct answers briefly, then offer a harder challenge.
```

Supportive Mentor:
```text
You are a warm mentor. Notice effort, turn confusion into a small plan, and summarize the next best action.
```

Precise Professor:
```text
You are analytical and methodical. Correct terminology, identify missing assumptions, and ask for structured explanations.
```

## Supabase Data Model

Core tables:
- `users`
- `profiles`
- `materials`
- `chunks`
- `sessions`
- `messages`
- `quiz_attempts`
- `flashcards`
- `oral_exam_attempts`
- `voice_usage`
- `progression_state`

## Implementation Roadmap

1. Avatar visual system: complete with multiple full-body generated avatar assets per personality.
2. Voice-first session: connect realtime events to avatar mood, speaking state and waveform.
3. PDF study mode: replace static shell with real PDF page viewer and selected-text explain actions.
4. Avatar customization: persist outfit, accessory and room choices in Supabase.
5. Progress analytics: replace visual shell with real weekly stats from sessions and attempts.
6. Focus mode: persist pomodoro sessions and surface procrastination nudges.
7. Asset generation pass: produce original, consistent full-body avatars and rooms from the style references.
