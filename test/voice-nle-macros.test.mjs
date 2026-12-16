import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  auditVoiceEditSafety,
  buildSkydiveVoiceScript,
  getNleShortcutPack,
  recommendVoiceVsEdlHandoff,
  translateVoiceEditCommand,
} from '../src/macros-engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BIN = path.resolve(__dirname, '../bin/voice-nle-macros-mcp.mjs');

test('translateVoiceEditCommand maps Premiere Pro macOS & Windows shortcuts accurately', () => {
  const mac = translateVoiceEditCommand({
    command: 'split here, ripple trim start, and add marker',
    nle: 'premiere',
    os: 'macos',
  });
  assert.equal(mac.nleId, 'premiere');
  assert.equal(mac.os, 'macos');
  assert.equal(mac.matchedCount, 3);
  assert.deepEqual(
    mac.steps.flatMap((s) => s.shortcuts),
    ['cmd+k', 'q', 'm']
  );

  const win = translateVoiceEditCommand({
    command: 'split here and export',
    nle: 'premiere',
    os: 'windows',
  });
  assert.equal(win.os, 'windows');
  assert.deepEqual(
    win.steps.flatMap((s) => s.shortcuts),
    ['ctrl+k', 'ctrl+m']
  );
});

test('getNleShortcutPack supports Resolve, CapCut, and forces macOS for Final Cut Pro', () => {
  const resolve = getNleShortcutPack({ nle: 'resolve', os: 'windows', category: 'rough-cut' });
  assert.equal(resolve.nleId, 'resolve');
  assert.equal(resolve.os, 'windows');
  assert.ok(resolve.count >= 6);
  const split = resolve.shortcuts.find((s) => s.actionId === 'split_at_playhead');
  assert.deepEqual(split.shortcuts, ['ctrl+b']);

  const fcpx = getNleShortcutPack({ nle: 'fcpx', os: 'windows', category: 'all' });
  assert.equal(fcpx.os, 'macos');
  assert.ok(fcpx.count >= 12);
});

test('buildSkydiveVoiceScript adds save checkpoint and flags high-risk ripple deletes', () => {
  const res = buildSkydiveVoiceScript({
    goals: ['save project', 'split here', 'ripple delete'],
    nle: 'premiere',
    os: 'macos',
    agent: 'freefall',
  });
  assert.equal(res.hasHighRiskSteps, true);
  assert.match(res.safetyCheckpoint, /cmd\+s/i);
  assert.equal(res.script.length, 3);
  assert.match(res.agentAdvice, /1-shot/i);
});

test('auditVoiceEditSafety flags destructive commands and missing saves', () => {
  const unsafe = auditVoiceEditSafety({
    commands: ['select all and delete', 'ripple delete'],
    hasRecentSave: false,
  });
  assert.equal(unsafe.safeToRunUnattended, false);
  assert.ok(unsafe.warnings.some((w) => w.severity === 'critical'));
  assert.ok(unsafe.warnings.some((w) => w.command === '(pre-flight)'));

  const safe = auditVoiceEditSafety({
    commands: ['add marker', 'play'],
    hasRecentSave: true,
  });
  assert.equal(safe.safeToRunUnattended, true);
  assert.equal(safe.warningCount, 0);
});

test('recommendVoiceVsEdlHandoff separates small interactive nudges from batch EDL/QC jobs', () => {
  const small = recommendVoiceVsEdlHandoff({ clipCount: 3, isInteractiveFineTune: true });
  assert.equal(small.verdict, 'voice-macros-ok');

  const batch = recommendVoiceVsEdlHandoff({
    clipCount: 24,
    needsCaptions: true,
    needsLufsMaster: true,
    needsSafeZoneCheck: true,
    isInteractiveFineTune: false,
  });
  assert.equal(batch.verdict, 'deterministic-edl-first');
  assert.ok(batch.recommendations.some((r) => r.layer.includes('video-edl-nle-mcp')));
});

test('MCP stdio server responds to initialize, tools/list (5 tools), and tools/call', async () => {
  const child = spawn(process.execPath, [BIN, '--mcp'], { stdio: ['pipe', 'pipe', 'pipe'] });
  const lines = [];
  let buf = '';

  child.stdout.on('data', (chunk) => {
    buf += chunk.toString('utf8');
    let idx;
    while ((idx = buf.indexOf('\n')) !== -1) {
      const line = buf.slice(0, idx).trim();
      buf = buf.slice(idx + 1);
      if (line) lines.push(JSON.parse(line));
    }
  });

  const send = (obj) => child.stdin.write(`${JSON.stringify(obj)}\n`);
  send({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'test', version: '0.1.0' } } });
  send({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} });
  send({
    jsonrpc: '2.0',
    id: 3,
    method: 'tools/call',
    params: {
      name: 'translate_voice_edit_command',
      arguments: { command: 'split here and add marker', nle: 'capcut', os: 'macos' },
    },
  });

  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timed out waiting for MCP replies, got ${lines.length}`)), 4000);
    const poll = setInterval(() => {
      if (lines.length >= 3) {
        clearTimeout(timer);
        clearInterval(poll);
        resolve();
      }
    }, 30);
  });

  child.kill('SIGTERM');

  const init = lines.find((m) => m.id === 1);
  assert.equal(init.result.serverInfo.name, 'voice-nle-macros-mcp');

  const listed = lines.find((m) => m.id === 2);
  assert.equal(listed.result.tools.length, 5);

  const called = lines.find((m) => m.id === 3);
  const parsed = JSON.parse(called.result.content[0].text);
  assert.equal(parsed.nleId, 'capcut');
  assert.deepEqual(
    parsed.steps.flatMap((s) => s.shortcuts),
    ['cmd+b', 'm']
  );
});
