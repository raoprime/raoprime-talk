---
name: ekta-classroom
description: Build or refine Ekta Ma’am’s adaptive live English classroom within the existing voice call app. Use for Ekta’s visual board, spoken lessons, caption timing, learner practice, feedback, revision, or app integration.
---

# Implement Ekta Ma’am’s live classroom

## First priority
The founder observed a stale board. Ekta was asking about “She said, ‘I will help you.’” while the board still displayed an unrelated Monika example. Fix the ownership of the current turn first. Every spoken teaching action and its visible example must refer to the same current content. An interrupted or superseded turn may never write to the active board.

## Read in this order
Read references/TEACHER.md and DESIGN.md, inspect assets/A through D, then read ENGINE.md, decisions.mjs, turns.json, REVIEW.md and RESEARCH.md. Interpret assets as visual directions. Written constraints and the actual shared app controls take precedence over incidental details in the mockups. Never send this entire development bundle to a learner-facing model.

## Discover the real project before editing
1. Read repository instructions, current changes, app manifests and package locks. Identify the actual client framework, backend, shared components, audio output queue, mic and route controls, live provider/model, tool events, transcripts, persistence and tests. Avoid reading or printing secret values.
2. Trace one utterance from capture to final transcript, model response, audio playback and UI update. Locate the current fixed lesson, demo fallbacks and independent timers. Identify the immutable Ekta profile ID from trusted configuration and the actual capability switch. Never select by display name, voice, roster order, subject, or model family. If binding is unavailable, keep the feature disabled and provide the precise configuration gap.
3. Give the founder a short plan with actual file paths, capability gaps, first vertical slice and verification. Proceed with reversible work. Respect existing uncommitted changes. Reuse the current stack and services. Do not replace providers based on the name of the coding tool. No new billing, public deployment, production data changes or broad refactors.
4. If a service is missing, implement its narrow interface and supported fallback. Make simulated events available only in a clearly identified development fixture. Be explicit about what ran against real audio.

## Scope
Enable only when the Ekta profile ID matches AND the scoped feature flag is enabled in the existing audio teaching surface. Reuse the existing tab strip, status/timer, system navigation, call control icons and real mute, route, end, accessibility and back behavior. Preserve the current route label and icon dynamically. Keep Video, Together and all other profiles on their existing paths. Remove the large DP only in the scoped teaching area. Leave normal conversation uncluttered when there is nothing useful to draw. A small Ekta Ma’am speaker label suffices.

## Delivery order
1. Wire real turn identity and interruption to captions and one dynamic sentence. Use a fresh learner-provided sentence. Prove that an old event cannot overwrite it. Support start, pause, repeat, change example and end.
2. Add the renderer with measured text anchors, live strokes and meaningful illustrated assets. Implement A, B, C and D as layouts within the same board. Include tap and spoken answers. Provide keyboard/text alternatives where appropriate. Use dynamic content from the current plan, never a hard-coded carousel.
3. Add question state, hint ladder, adaptive routing, later recall, time-aware revision, user-controlled history and resume. A test result must change what appears next. Avoid new persistent infrastructure when scoped local storage suffices.
4. Add notes/photo grounding, read-along evidence marking and a compact session recap where the host supports them. Prefer a good offline fallback for the current board. Optional integrations are conditional on available capabilities. Do not block core teaching while an illustration or reference loads.
5. Run relevant project checks and review scenarios. Supply changed paths, before/after screenshots, a short real interaction recording if available, tested devices, actual timing observations, any mocked pieces, unresolved gaps and flag-off rollback. Do not claim a working live integration on the basis of screenshots.

## Definition of done
An unfamiliar prompt leads to a new matching explanation, a learner action and a response-specific follow-up. The same question answered correctly, incorrectly, ambiguously or with an interruption takes four different paths. A second agent's UI and audio behavior remain unchanged. No captured personal content in the evidence.
