#!/usr/bin/env node
import {
  auditVoiceEditSafety,
  buildSkydiveVoiceScript,
  getNleShortcutPack,
  recommendVoiceVsEdlHandoff,
  translateVoiceEditCommand,
} from '../src/macros-engine.mjs';
import { startMcpServer } from '../src/mcp-server.mjs';

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const t = argv[i];
    if (t.startsWith('--')) {
      const k = t.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        args[k] = true;
      } else {
        args[k] = next;
        i++;
      }
    } else {
      args._.push(t);
    }
  }
  return args;
}

function main() {
  const raw = process.argv.slice(2);
  if (raw.includes('--mcp') || raw.length === 0) {
    startMcpServer();
    return;
  }
  const args = parseArgs(raw);
  const cmd = args._[0] || 'help';

  if (cmd === 'translate') {
    const res = translateVoiceEditCommand({
      command: args.command || args._.slice(1).join(' '),
      nle: args.nle || 'premiere',
      os: args.os || 'macos',
    });
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  if (cmd === 'shortcuts') {
    const res = getNleShortcutPack({
      nle: args.nle || 'premiere',
      os: args.os || 'macos',
      category: args.category || 'all',
    });
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  if (cmd === 'script') {
    const goals = String(args.goals || '').split('|').map((s) => s.trim()).filter(Boolean);
    const res = buildSkydiveVoiceScript({
      goals,
      nle: args.nle || 'premiere',
      os: args.os || 'macos',
      agent: args.agent || 'skydive',
    });
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  if (cmd === 'audit') {
    const commands = String(args.commands || '').split('|').map((s) => s.trim()).filter(Boolean);
    const res = auditVoiceEditSafety({ commands, hasRecentSave: Boolean(args.saved) });
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  if (cmd === 'handoff') {
    const res = recommendVoiceVsEdlHandoff({
      clipCount: Number(args.clips || 1),
      needsCaptions: Boolean(args.captions),
      needsLufsMaster: Boolean(args.lufs),
      needsSafeZoneCheck: Boolean(args.safezone),
    });
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  console.log(`voice-nle-macros-mcp v0.1.0 — Deterministic Voice Video Editing Macros for Skydive, Freefall & Opensky

Usage:
  node ./bin/voice-nle-macros-mcp.mjs --mcp
  node ./bin/voice-nle-macros-mcp.mjs translate --nle premiere --os macos --command "split here and add marker"
  node ./bin/voice-nle-macros-mcp.mjs shortcuts --nle resolve --os windows --category rough-cut
  node ./bin/voice-nle-macros-mcp.mjs script --nle premiere --agent skydive --goals "save|split|ripple trim start|marker"
  node ./bin/voice-nle-macros-mcp.mjs audit --commands "ripple delete|export"
  node ./bin/voice-nle-macros-mcp.mjs handoff --clips 12 --captions --lufs
`);
}

try {
  main();
} catch (err) {
  console.error(`Error: ${err.message || err}`);
  process.exit(1);
}
