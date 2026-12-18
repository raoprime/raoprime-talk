# Seven product references and design decisions
Public descriptions and documentation, reviewed 17 December 2026. No private implementation or paid product trials. The suggested behaviors are original proposals, not claims that these products implement the timer system.

| Product and official source | Publicly described feature | Application to Ekta |
|---|---|---|
| [Khanmigo](https://khanmigo.ai/learners) | Guided problem solving | Offer a targeted cue before revealing a solution. |
| [Duolingo](https://blog.duolingo.com/ai-and-video-call/) | Conversation design and Lily’s memory | Reopen a relevant unfinished task using one familiar detail. |
| [Speak](https://help.speak.com/en/articles/5358417-what-s-the-difference-between-premium-and-premium-plus) | Lessons informed by goals and mistakes | Convert a repeated error into a short personalized drill. |
| [ELSA Speak](https://blog.elsaspeak.com/en/discover-the-new-elsa-speak-experience/) | Roleplay and feedback | Give feedback after a learner finishes their turn. |
| [StudyPrime](https://studyprime.ai/tools/ai-live-tutor) | Whiteboard, drawing and questions | Stop at a useful point in the diagram and invite a response. |
| [ChatGPT Voice](https://help.openai.com/en/articles/20001274-chatgpt-voice) | Interruptions can arise from noise or pauses | Avoid grading an incomplete answer. Support explicit pause and resume. |
| [Gemini Live](https://ai.google.dev/gemini-api/docs/live-guide) | Realtime audio and session behavior varies by model and protocol | Bind to actual playback and interruption events. Verify the available adapter. |

[Android SystemClock](https://developer.android.com/reference/android/os/SystemClock) supports interval measurement. Handle background holds explicitly. [IES practice guide](https://ies.ed.gov/ncee/wwc/PracticeGuide/1) informs worked examples, retrieval and delayed review. No particular reminder duration is validated here.
