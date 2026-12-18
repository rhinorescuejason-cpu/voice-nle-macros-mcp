# Voice NLE Macros MCP (`voice-nle-macros-mcp`)

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-rhinorescuejason-cpu-voice-nle-macros-mcp-32105918/badge.svg)](https://www.tensorblock.co/mcp/servers/github-rhinorescuejason-cpu-voice-nle-macros-mcp-32105918)

[![MIT License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/rhinorescuejason-cpu/voice-nle-macros-mcp?style=social)](https://github.com/rhinorescuejason-cpu/voice-nle-macros-mcp/stargazers)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](package.json)
[![Glama MCP Score](https://glama.ai/mcp/servers/rhinorescuejason-cpu/voice-nle-macros-mcp/badges/score.svg)](https://glama.ai/mcp/servers/rhinorescuejason-cpu/voice-nle-macros-mcp)

Deterministic **voice-to-keyboard-shortcut macros, timeline safety guardrails, and EDL handoff routing** for **Adobe Premiere Pro, DaVinci Resolve, CapCut Desktop, and Final Cut Pro** (macOS & Windows) — purpose-built for **OpenAI Skydive**, **Freefall** (`walidboulanouar/freefall`), and **Opensky** (`saadkamal/opensky`).

> **Why this exists:** OpenAI Skydive's viral Adobe Premiere Pro voice-editing demos proved that creators want hands-free voice editing—and open-source alternatives like Freefall (6.6k★) and Opensky (865★) exploded overnight. Yet in real-world desktop agent tests, **visual pixel-clicking tiny NLE timeline icons misses by 5–10px and burns 6–20s per click**. Mapping spoken intent to deterministic keyboard shortcuts (`Cmd+K`, `Q`, `W`, `M`, `Cmd+B`, `Cmd+S`) eliminates pixel drift and keeps complex batch cuts safely inside EDL/FFmpeg pipelines.

---

## 5 Built-In MCP Tools

| Tool | What it does |
| --- | --- |
| `translate_voice_edit_command` | Maps English or Chinese spoken editing intent (`"split here, ripple trim start, and add marker"`) into exact macOS/Windows NLE shortcuts + Freefall-ready `press <key>` sequences. |
| `get_nle_shortcut_pack` | Returns curated shortcut packs for **Premiere Pro**, **DaVinci Resolve**, **CapCut**, or **Final Cut Pro** (`rough-cut`, `markers`, `audio-mix`, `export`). |
| `build_skydive_voice_script` | Compiles an ordered list of voice editing goals into a checkpoint-safe macro script tailored for `skydive`, `freefall`, or `opensky`. |
| `audit_voice_edit_safety` | Flags destructive operations (`select all + delete`, `ripple delete`, overwriting masters, missing `Cmd+S`/`Ctrl+S` save checkpoint) before executing. |
| `recommend_voice_vs_edl_handoff` | Tells your agent honestly when to use real-time voice control (1–5 interactive nudges) vs when to hand off to deterministic EDL/FFmpeg MCP tools (`video-edl-nle-mcp` + `video-qc-mcp`). |

---

## Honest Reality Check: Skydive vs Freefall vs Opensky for Video Editing

- **OpenAI Skydive** streams live video + direct audio tokens natively into GPT-6 (17–26× faster than screenshot loops and interruptible mid-sentence), making live Premiere Pro voice nudges practical.
- **Freefall (macOS)** & **Opensky (macOS/Windows/Linux)** are awesome open-source alternatives, but rely on screenshot-and-act loops. Keep them fast by:
  1. Using a **fast Vision API** (not step-by-step chat-window MCP clicking).
  2. Sending **keyboard shortcut macros** from this MCP instead of asking the model to click tiny razor/timeline buttons.
  3. Offloading **6+ clip rough cuts, -14 LUFS loudness normalization, and 9:16 safe-zone QC** to deterministic local MCP tools instead of screen automation.

Full side-by-side benchmark & creator guide: **[OpenAI Skydive for Premiere Pro vs Freefall vs Opensky](https://shortscutai.com/compare/openai-skydive-premiere-pro-vs-freefall-opensky)**.

---

## Quick Start (Zero Dependencies, Node >= 18)

### 1. Run as an MCP Server (`stdio`)

```json
{
  "mcpServers": {
    "voice-nle-macros": {
      "command": "node",
      "args": ["/path/to/voice-nle-macros-mcp/bin/voice-nle-macros-mcp.mjs", "--mcp"]
    }
  }
}
```

### 2. Run Directly as a CLI

```bash
# Translate spoken Premiere Pro commands into exact macOS shortcuts
node ./bin/voice-nle-macros-mcp.mjs translate --nle premiere --os macos --command "split here, ripple trim start, and add marker"

# Get DaVinci Resolve rough-cut shortcuts for Windows
node ./bin/voice-nle-macros-mcp.mjs shortcuts --nle resolve --os windows --category rough-cut

# Compile a checkpoint-safe Freefall voice macro script
node ./bin/voice-nle-macros-mcp.mjs script --nle premiere --agent freefall --goals "save|split|ripple trim start|marker"

# Audit risky timeline macros before executing
node ./bin/voice-nle-macros-mcp.mjs audit --commands "ripple delete|export"

# Decide: voice desktop agent vs deterministic EDL/FFmpeg MCP pipeline
node ./bin/voice-nle-macros-mcp.mjs handoff --clips 15 --captions --lufs --safezone
```

---

## Companion Open-Source Video Creator MCP Suite (MIT)

- [`freefall-anywhere`](https://github.com/rhinorescuejason-cpu/freefall-anywhere) — macOS + Windows Freefall setup for 12 global/China VLMs (Kimi, Qwen-VL, GLM-4V, DeepSeek Hybrid, LM Studio) & 9 chat clients
- [`video-edl-nle-mcp`](https://github.com/rhinorescuejason-cpu/video-edl-nle-mcp) — Deterministic CMX 3600 `.edl`, FCPXML v1.10 & DaVinci Resolve marker exporter
- [`video-qc-mcp`](https://github.com/rhinorescuejason-cpu/video-qc-mcp) — Deterministic `-14/-16 LUFS` loudness, 9:16 Shorts/TikTok/Reels safe-zone & black-frame QC
- [`ai-video-agent-skills`](https://github.com/rhinorescuejason-cpu/ai-video-agent-skills) — 37 free MIT Agent Skills for Shorts, Reels, TikTok, Premiere, Resolve & desktop voice agents

---

## Glama MCP Server Listing

This server is listed on Glama for zero-config inspection and automated MCP quality scoring:

<a href="https://glama.ai/mcp/servers/rhinorescuejason-cpu/voice-nle-macros-mcp">
  <img width="380" height="200" src="https://glama.ai/mcp/servers/rhinorescuejason-cpu/voice-nle-macros-mcp/badge" alt="Voice NLE Macros MCP server" />
</a>

## Support

If `voice-nle-macros-mcp` saved you editing time, please consider giving it a ⭐ on [GitHub](https://github.com/rhinorescuejason-cpu/voice-nle-macros-mcp) — it helps others discover the project!

## License

MIT © [ShortsCutAI](https://shortscutai.com)
