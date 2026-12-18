# Acceptance checks for Antigravity
Use fake clocks for repeatable checks and real microphone/playback for end-to-end evidence. Log only anonymized timings, event IDs and outcomes. Do not mark unrun cases as passed.
1. Show a question early and play its prompt for 8 seconds. At playback end the thinking clock reads zero. Re-rendering does not reset it.
2. For a quick choice at 15 s show silent help. At about 20 s offer help once if safe. At 60 s the unanswered item remains ungraded. No extra prompt.
3. At 10 s of a 35 s question ask for 30 s more. The new due point is 65 s. Old prompt never fires. A reminder requested 30 s from now instead falls at 40 s.
4. With only 12 s left on a fixed mock, request 2 minutes. The deadline stays fixed. No hints or premature answer reveal.
5. Speech starts just before the scheduled offer. No overlapping voice or delayed duplicate. A cough or uncertain fragment cannot score.
6. Two minutes spent typing a long response do not cause repeated prompts. Explicit quiet mode survives a new question until changed.
7. Pause, background, reconnect, resume. Overlapping holds release independently. Active time excludes holds, a real deadline advances, no old voice resumes.
8. Tap and speak together. Grade once. Change topic mid-animation. No old diagram returns. End a call before the callback fires and start a new one. No cross-call output.
9. Test “kitna time hua?”, “do minute aur”, “do minute mein khatam karo”, “ruk”, “hint mat dena”, “khud bolunga”, “jaldi” and “repeat”. Each has a distinct intended effect.
10. Wrong, wrong again, assisted success, fresh independent answer. Show the four different decisions and the resulting private learning record.
11. Replan 600 s using the example in SKILL.md. Confirm exactly 600 s allocated and no double charge after a minute passes.
12. Compare a second profile, flag off, Video and Together. Check layout with large text. Verify real mute, end and route behavior.
13. Verify an actual autonomous offer without student speech, an interruption, an extension, and a full quiet period on Android. Capture real timing and note the audio source. If unavailable label unverified.
14. Verify a passage, a fresh question outside the demo set, a learner clarification, a recap and next-session recall. Review every provider call and confirm no model polling on timer ticks.
Return a short evidence table, changed files, device and build details, missing checks and rollback instructions.
