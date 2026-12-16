---
name: voice-nle-macros-mcp
description: Deterministic voice-to-shortcut NLE macros and safety guardrails for OpenAI Skydive, Freefall, and Opensky across Adobe Premiere Pro, DaVinci Resolve, CapCut, and Final Cut Pro.
---

# Voice NLE Macros MCP Skill

Use this skill when editing video timelines hands-free via **OpenAI Skydive**, **Freefall**, or **Opensky** so your agent presses deterministic keyboard shortcuts instead of pixel-clicking tiny timeline icons.

## Workflow

1. **Check task size first** with `recommend_voice_vs_edl_handoff`:
   - 1–5 interactive timeline nudges → proceed with voice desktop shortcuts.
   - 6+ cuts, loudness mastering (`-14/-16 LUFS`), or 9:16 safe-zone validation → hand off to `video-edl-nle-mcp` + `video-qc-mcp`.
2. **Translate spoken requests** with `translate_voice_edit_command` (supports `premiere`, `resolve`, `capcut`, `fcpx` on `macos` and `windows`).
3. **Audit before destructive actions** with `audit_voice_edit_safety` and always save a project checkpoint (`Cmd+S` / `Ctrl+S`) first.
4. **Lock focus in single-app / Private mode** when using Freefall or Opensky so keystrokes never leak into another window.
