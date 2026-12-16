/**
 * Deterministic NLE keyboard shortcut & voice-editing macro engine for
 * OpenAI Skydive, Freefall (walidboulanouar/freefall) & Opensky (saadkamal/opensky).
 * Zero external dependencies. Keyboard macros eliminate visual pixel-click misses
 * on dense video editor timelines.
 */

export const SUPPORTED_NLES = {
  premiere: { id: 'premiere', name: 'Adobe Premiere Pro', oses: ['macos', 'windows'] },
  resolve: { id: 'resolve', name: 'DaVinci Resolve', oses: ['macos', 'windows'] },
  capcut: { id: 'capcut', name: 'CapCut Desktop', oses: ['macos', 'windows'] },
  fcpx: { id: 'fcpx', name: 'Final Cut Pro', oses: ['macos'] },
};

// Canonical editing actions mapped cleanly to macOS & Windows default NLE shortcuts
export const NLE_ACTIONS = [
  {
    id: 'play_pause',
    category: 'rough-cut',
    risk: 'low',
    label: 'Play / Pause timeline',
    triggers: ['play', 'pause', 'stop playback', 'resume', '播放', '暂停'],
    keys: {
      premiere: { macos: ['space'], windows: ['space'] },
      resolve: { macos: ['space'], windows: ['space'] },
      capcut: { macos: ['space'], windows: ['space'] },
      fcpx: { macos: ['space'] },
    },
  },
  {
    id: 'split_at_playhead',
    category: 'rough-cut',
    risk: 'low',
    label: 'Split / Razor clip at playhead',
    triggers: ['split', 'cut here', 'razor', 'blade', 'slice', '切一刀', '分割'],
    keys: {
      premiere: { macos: ['cmd+k'], windows: ['ctrl+k'] },
      resolve: { macos: ['cmd+b'], windows: ['ctrl+b'] },
      capcut: { macos: ['cmd+b'], windows: ['ctrl+b'] },
      fcpx: { macos: ['cmd+b'] },
    },
  },
  {
    id: 'ripple_trim_start',
    category: 'rough-cut',
    risk: 'medium',
    label: 'Ripple trim start of clip to playhead (cut dead intro)',
    triggers: ['trim start', 'cut left', 'cut before', 'ripple trim start', 'trim intro', 'q key', '删前面'],
    keys: {
      premiere: { macos: ['q'], windows: ['q'] },
      resolve: { macos: ['cmd+shift+['], windows: ['ctrl+shift+['] },
      capcut: { macos: ['q'], windows: ['q'] },
      fcpx: { macos: ['opt+['] },
    },
  },
  {
    id: 'ripple_trim_end',
    category: 'rough-cut',
    risk: 'medium',
    label: 'Ripple trim end of clip to playhead (cut trailing pause)',
    triggers: ['trim end', 'cut right', 'cut after', 'ripple trim end', 'trim outro', 'w key', '删后面'],
    keys: {
      premiere: { macos: ['w'], windows: ['w'] },
      resolve: { macos: ['cmd+shift+]'], windows: ['ctrl+shift+]'] },
      capcut: { macos: ['w'], windows: ['w'] },
      fcpx: { macos: ['opt+]'] },
    },
  },
  {
    id: 'ripple_delete',
    category: 'rough-cut',
    risk: 'high',
    label: 'Ripple delete selected clip and close gap',
    triggers: ['ripple delete', 'delete clip', 'remove segment', 'close gap', '波纹删除', '删掉这段'],
    keys: {
      premiere: { macos: ['shift+delete'], windows: ['shift+delete'] },
      resolve: { macos: ['shift+backspace'], windows: ['shift+backspace'] },
      capcut: { macos: ['backspace'], windows: ['delete'] },
      fcpx: { macos: ['backspace'] },
    },
  },
  {
    id: 'add_marker',
    category: 'markers',
    risk: 'low',
    label: 'Add timeline marker at playhead (hook / B-roll / review cue)',
    triggers: ['marker', 'mark here', 'chapter', 'bookmark', 'flag', '打标', '标记'],
    keys: {
      premiere: { macos: ['m'], windows: ['m'] },
      resolve: { macos: ['m'], windows: ['m'] },
      capcut: { macos: ['m'], windows: ['m'] },
      fcpx: { macos: ['m'] },
    },
  },
  {
    id: 'zoom_in_timeline',
    category: 'rough-cut',
    risk: 'low',
    label: 'Zoom in on timeline',
    triggers: ['zoom in', 'closer timeline', '放大时间线', '放大'],
    keys: {
      premiere: { macos: ['='], windows: ['='] },
      resolve: { macos: ['cmd+='], windows: ['ctrl+='] },
      capcut: { macos: ['cmd+='], windows: ['ctrl+='] },
      fcpx: { macos: ['cmd+='] },
    },
  },
  {
    id: 'zoom_out_timeline',
    category: 'rough-cut',
    risk: 'low',
    label: 'Zoom out on timeline',
    triggers: ['zoom out', 'wider timeline', 'fit timeline', '缩小时间线', '缩小'],
    keys: {
      premiere: { macos: ['-'], windows: ['-'] },
      resolve: { macos: ['cmd+-'], windows: ['ctrl+-'] },
      capcut: { macos: ['cmd+-'], windows: ['ctrl+-'] },
      fcpx: { macos: ['cmd+-'] },
    },
  },
  {
    id: 'undo_action',
    category: 'rough-cut',
    risk: 'low',
    label: 'Undo last edit immediately',
    triggers: ['undo', 'revert', 'go back', '撤销', '退回'],
    keys: {
      premiere: { macos: ['cmd+z'], windows: ['ctrl+z'] },
      resolve: { macos: ['cmd+z'], windows: ['ctrl+z'] },
      capcut: { macos: ['cmd+z'], windows: ['ctrl+z'] },
      fcpx: { macos: ['cmd+z'] },
    },
  },
  {
    id: 'save_project',
    category: 'export',
    risk: 'low',
    label: 'Save project checkpoint before risky edits',
    triggers: ['save', 'checkpoint', '保存'],
    keys: {
      premiere: { macos: ['cmd+s'], windows: ['ctrl+s'] },
      resolve: { macos: ['cmd+s'], windows: ['ctrl+s'] },
      capcut: { macos: ['cmd+s'], windows: ['ctrl+s'] },
      fcpx: { macos: ['cmd+s'] },
    },
  },
  {
    id: 'open_export_dialog',
    category: 'export',
    risk: 'medium',
    label: 'Open Export / Render Media panel',
    triggers: ['export', 'render', 'output video', '导出', '渲染'],
    keys: {
      premiere: { macos: ['cmd+m'], windows: ['ctrl+m'] },
      resolve: { macos: ['shift+8'], windows: ['shift+8'] },
      capcut: { macos: ['cmd+e'], windows: ['ctrl+e'] },
      fcpx: { macos: ['cmd+e'] },
    },
  },
  {
    id: 'audio_gain_panel',
    category: 'audio-mix',
    risk: 'low',
    label: 'Open Audio Gain / Loudness normalization control',
    triggers: ['audio gain', 'louder', 'volume', 'lufs', 'normalize audio', '音量', '响度'],
    keys: {
      premiere: { macos: ['g'], windows: ['g'] },
      resolve: { macos: ['shift+7'], windows: ['shift+7'] },
      capcut: { macos: ['cmd+shift+a'], windows: ['ctrl+shift+a'] },
      fcpx: { macos: ['ctrl+='] },
    },
  },
  {
    id: 'step_forward_5_frames',
    category: 'rough-cut',
    risk: 'low',
    label: 'Jump forward ~5 frames (fine edit nudge)',
    triggers: ['forward 5', 'nudge right', 'skip ahead', '前进几帧'],
    keys: {
      premiere: { macos: ['shift+right'], windows: ['shift+right'] },
      resolve: { macos: ['shift+right'], windows: ['shift+right'] },
      capcut: { macos: ['shift+right'], windows: ['shift+right'] },
      fcpx: { macos: ['shift+right'] },
    },
  },
  {
    id: 'step_back_5_frames',
    category: 'rough-cut',
    risk: 'low',
    label: 'Jump back ~5 frames (fine edit nudge)',
    triggers: ['back 5', 'nudge left', 'rewind a bit', '后退几帧'],
    keys: {
      premiere: { macos: ['shift+left'], windows: ['shift+left'] },
      resolve: { macos: ['shift+left'], windows: ['shift+left'] },
      capcut: { macos: ['shift+left'], windows: ['shift+left'] },
      fcpx: { macos: ['shift+left'] },
    },
  },
];

export function normalizeNle(nle = 'premiere') {
  const k = String(nle || 'premiere').toLowerCase().trim();
  if (k.includes('resolve') || k.includes('davinci')) return 'resolve';
  if (k.includes('capcut')) return 'capcut';
  if (k.includes('fcp') || k.includes('final')) return 'fcpx';
  return 'premiere';
}

export function normalizeOs(osInput = 'macos', nleId = 'premiere') {
  if (nleId === 'fcpx') return 'macos';
  const k = String(osInput || 'macos').toLowerCase().trim();
  if (k === 'win' || k === 'win32' || k === 'windows') return 'windows';
  return 'macos';
}

export function translateVoiceEditCommand({ command, nle = 'premiere', os = 'macos' }) {
  if (!command || !String(command).trim()) {
    throw new Error('command is required');
  }
  const nleId = normalizeNle(nle);
  const normOs = normalizeOs(os, nleId);
  const lower = String(command).toLowerCase();

  const matched = [];
  for (const act of NLE_ACTIONS) {
    if (act.triggers.some((t) => lower.includes(t))) {
      const seq = act.keys[nleId]?.[normOs] || [];
      matched.push({
        actionId: act.id,
        label: act.label,
        category: act.category,
        risk: act.risk,
        shortcuts: seq,
        freefallLines: seq.map((k) => `press ${k}`),
      });
    }
  }

  const requiresConfirmation = matched.some((m) => m.risk === 'high');
  const saveKey = NLE_ACTIONS.find((a) => a.id === 'save_project').keys[nleId][normOs][0];

  return {
    nle: SUPPORTED_NLES[nleId].name,
    nleId,
    os: normOs,
    inputCommand: command,
    matchedCount: matched.length,
    requiresConfirmation,
    recommendedPreStep: requiresConfirmation ? `press ${saveKey} (save project checkpoint before destructive edit)` : null,
    steps: matched,
    freefallPrompt:
      matched.length > 0
        ? `Keep focus in ${SUPPORTED_NLES[nleId].name} timeline. Prefer keyboard shortcuts instead of pixel-clicking tiny icons: ${matched
            .flatMap((m) => m.freefallLines)
            .join(' -> ')}.`
        : `No exact built-in macro matched "${command}". Use a deterministic EDL/FFmpeg tool (video-edl-nle-mcp or video-qc-mcp) for multi-step batch edits, or break the request into atomic actions like split, trim start, marker, undo, or export.`,
  };
}

export function getNleShortcutPack({ nle = 'premiere', os = 'macos', category = 'all' } = {}) {
  const nleId = normalizeNle(nle);
  const normOs = normalizeOs(os, nleId);
  const cat = String(category || 'all').toLowerCase().trim();

  const items = NLE_ACTIONS.filter((a) => cat === 'all' || a.category === cat).map((a) => ({
    actionId: a.id,
    category: a.category,
    label: a.label,
    risk: a.risk,
    shortcuts: a.keys[nleId]?.[normOs] || [],
    freefallCommand: (a.keys[nleId]?.[normOs] || []).map((k) => `press ${k}`).join(' ; '),
  }));

  return {
    nle: SUPPORTED_NLES[nleId].name,
    nleId,
    os: normOs,
    category: cat,
    count: items.length,
    shortcuts: items,
    tip: 'Bind Freefall/Opensky in Private single-app mode so keyboard macros never leak into another window.',
  };
}

export function buildSkydiveVoiceScript({ goals = [], nle = 'premiere', os = 'macos', agent = 'skydive' } = {}) {
  const nleId = normalizeNle(nle);
  const normOs = normalizeOs(os, nleId);
  const goalList = Array.isArray(goals) ? goals.filter(Boolean) : [String(goals || '')].filter(Boolean);
  if (goalList.length === 0) {
    throw new Error('goals must be a non-empty array of editing requests');
  }

  const saveKey = NLE_ACTIONS.find((a) => a.id === 'save_project').keys[nleId][normOs][0];
  const translated = goalList.map((g, idx) => ({
    step: idx + 1,
    ...translateVoiceEditCommand({ command: g, nle: nleId, os: normOs }),
  }));

  const hasHighRisk = translated.some((t) => t.requiresConfirmation);
  return {
    agent,
    nle: SUPPORTED_NLES[nleId].name,
    os: normOs,
    safetyCheckpoint: `Save project first (${saveKey}) and keep Esc x2 ready to halt.`,
    hasHighRiskSteps: hasHighRisk,
    script: translated,
    agentAdvice:
      agent === 'skydive'
        ? 'OpenAI Skydive handles real-time spoken nudges smoothly, but speaking exact shortcut cues prevents accidental timeline drags.'
        : 'For Freefall/Opensky, send concise 1-shot tasks with a fast non-reasoning Vision API and prefer keyboard macros over dense UI pixel clicks.',
  };
}

export function auditVoiceEditSafety({ commands = [], hasRecentSave = false } = {}) {
  const list = Array.isArray(commands) ? commands.map(String) : [String(commands || '')];
  const warnings = [];
  const riskyPatterns = [
    { re: /select\s+all.*delete|cmd\+a.*delete|ctrl\+a.*delete/i, severity: 'critical', msg: 'Select-all + delete can wipe the entire timeline.' },
    { re: /ripple\s*delete|shift\+delete|shift\+backspace/i, severity: 'high', msg: 'Ripple delete shifts downstream clips and can break audio/caption sync.' },
    { re: /overwrite|replace\s+file|without\s+-n/i, severity: 'high', msg: 'Risk of overwriting original source footage; always export to a new filename.' },
    { re: /export|render|cmd\+m|ctrl\+m/i, severity: 'medium', msg: 'Verify -14 LUFS loudness and 9:16 safe zones before final social export.' },
  ];

  for (const cmd of list) {
    for (const p of riskyPatterns) {
      if (p.re.test(cmd)) {
        warnings.push({ command: cmd, severity: p.severity, issue: p.msg });
      }
    }
  }
  if (!hasRecentSave && warnings.some((w) => w.severity === 'critical' || w.severity === 'high')) {
    warnings.unshift({
      command: '(pre-flight)',
      severity: 'high',
      issue: 'No recent project save checkpoint declared. Run Cmd+S / Ctrl+S before destructive timeline edits.',
    });
  }

  return {
    safeToRunUnattended: warnings.every((w) => w.severity !== 'critical' && w.severity !== 'high'),
    warningCount: warnings.length,
    warnings,
    recommendedGuardrails: [
      'Save project checkpoint (Cmd+S / Ctrl+S) first.',
      'Keep Undo (Cmd+Z / Ctrl+Z) and Esc x2 kill switch ready.',
      'Offload bulk 20+ clip cuts or loudness mastering to deterministic EDL/FFmpeg tools.',
    ],
  };
}

export function recommendVoiceVsEdlHandoff({
  clipCount = 1,
  needsCaptions = false,
  needsLufsMaster = false,
  needsSafeZoneCheck = false,
  isInteractiveFineTune = true,
} = {}) {
  const useVoiceDesktop = Boolean(isInteractiveFineTune && clipCount <= 5);
  const useDeterministicMcp = clipCount > 5 || needsLufsMaster || needsSafeZoneCheck;
  const recommendations = [];

  if (useVoiceDesktop) {
    recommendations.push({
      layer: 'Voice Desktop Agent (OpenAI Skydive / Freefall / Opensky)',
      why: 'Great for 1–5 interactive timeline nudges, playing back, marking hooks, and hands-free accessibility editing using keyboard macros.',
    });
  }
  if (useDeterministicMcp) {
    recommendations.push({
      layer: 'Deterministic Local MCP Pipeline (video-edl-nle-mcp + video-qc-mcp)',
      why: 'Visual pixel clicking compounds errors over 6+ cuts. Generate exact CMX 3600 .edl / FCPXML v1.10 timelines and verify -14 LUFS + 9:16 safe zones deterministically.',
      links: [
        'https://github.com/rhinorescuejason-cpu/video-edl-nle-mcp',
        'https://github.com/rhinorescuejason-cpu/video-qc-mcp',
      ],
    });
  }
  if (needsCaptions) {
    recommendations.push({
      layer: 'Dedicated Captions & Shorts Repurposing',
      why: 'Desktop agents cannot efficiently animate word-by-word karaoke captions; use Submagic, Vizard.ai, or local safe-zone .ass captions.',
      links: ['https://shortscutai.com/compare/openai-skydive-premiere-pro-vs-freefall-opensky'],
    });
  }

  return {
    verdict: useDeterministicMcp && !useVoiceDesktop ? 'deterministic-edl-first' : useVoiceDesktop && useDeterministicMcp ? 'hybrid-voice-plus-edl' : 'voice-macros-ok',
    recommendations,
  };
}
