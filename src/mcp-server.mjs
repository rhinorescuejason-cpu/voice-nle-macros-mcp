import readline from 'node:readline';
import {
  auditVoiceEditSafety,
  buildSkydiveVoiceScript,
  getNleShortcutPack,
  recommendVoiceVsEdlHandoff,
  translateVoiceEditCommand,
} from './macros-engine.mjs';

export const SERVER_INFO = {
  name: 'voice-nle-macros-mcp',
  version: '0.1.0',
};

export const TOOLS = [
  {
    name: 'translate_voice_edit_command',
    description:
      'Translate a natural-language voice video editing request (for OpenAI Skydive, Freefall, or Opensky) into deterministic Adobe Premiere Pro, DaVinci Resolve, CapCut, or Final Cut Pro keyboard shortcuts and safe Freefall commands.',
    inputSchema: {
      type: 'object',
      properties: {
        command: { type: 'string', description: 'Spoken editing intent, e.g. "split here, ripple trim start, and add marker".' },
        nle: { type: 'string', enum: ['premiere', 'resolve', 'capcut', 'fcpx'], description: 'Target video editor (default: premiere).' },
        os: { type: 'string', enum: ['macos', 'windows'], description: 'Operating system (default: macos).' },
      },
      required: ['command'],
    },
  },
  {
    name: 'get_nle_shortcut_pack',
    description:
      'Return a deterministic keyboard shortcut reference pack for Adobe Premiere Pro, DaVinci Resolve, CapCut, or Final Cut Pro so voice desktop agents press exact keys instead of pixel-clicking dense timeline icons.',
    inputSchema: {
      type: 'object',
      properties: {
        nle: { type: 'string', enum: ['premiere', 'resolve', 'capcut', 'fcpx'], description: 'Target NLE (default: premiere).' },
        os: { type: 'string', enum: ['macos', 'windows'], description: 'Operating system (default: macos).' },
        category: { type: 'string', enum: ['all', 'rough-cut', 'markers', 'audio-mix', 'export'], description: 'Filter by editing stage (default: all).' },
      },
    },
  },
  {
    name: 'build_skydive_voice_script',
    description:
      'Compile a list of voice editing goals into a step-by-step, checkpoint-safe voice macro script tailored for OpenAI Skydive, Freefall, or Opensky.',
    inputSchema: {
      type: 'object',
      properties: {
        goals: { type: 'array', items: { type: 'string' }, description: 'Ordered list of spoken editing actions.' },
        nle: { type: 'string', enum: ['premiere', 'resolve', 'capcut', 'fcpx'], description: 'Target NLE (default: premiere).' },
        os: { type: 'string', enum: ['macos', 'windows'], description: 'Operating system (default: macos).' },
        agent: { type: 'string', enum: ['skydive', 'freefall', 'opensky'], description: 'Desktop voice agent (default: skydive).' },
      },
      required: ['goals'],
    },
  },
  {
    name: 'audit_voice_edit_safety',
    description:
      'Audit a sequence of voice or desktop-agent NLE commands for destructive timeline risks (select-all delete, ripple sync drift, missing project save, or master overwrite) before executing.',
    inputSchema: {
      type: 'object',
      properties: {
        commands: { type: 'array', items: { type: 'string' }, description: 'List of planned commands or shortcuts.' },
        hasRecentSave: { type: 'boolean', description: 'Whether Cmd+S / Ctrl+S was recently executed (default: false).' },
      },
      required: ['commands'],
    },
  },
  {
    name: 'recommend_voice_vs_edl_handoff',
    description:
      'Decide whether a video editing job should run via real-time voice desktop control (Skydive/Freefall/Opensky) or hand off to deterministic EDL/FFmpeg pipelines (video-edl-nle-mcp + video-qc-mcp).',
    inputSchema: {
      type: 'object',
      properties: {
        clipCount: { type: 'number', description: 'Estimated number of cuts/clips in the edit (default: 1).' },
        needsCaptions: { type: 'boolean', description: 'Whether animated social captions are required.' },
        needsLufsMaster: { type: 'boolean', description: 'Whether -14/-16 LUFS loudness normalization is required.' },
        needsSafeZoneCheck: { type: 'boolean', description: 'Whether 9:16 Shorts/TikTok/Reels safe-zone validation is required.' },
        isInteractiveFineTune: { type: 'boolean', description: 'Whether the user is interactively reviewing playback (default: true).' },
      },
    },
  },
];

export async function handleToolCall(name, args = {}) {
  switch (name) {
    case 'translate_voice_edit_command':
      return translateVoiceEditCommand(args);
    case 'get_nle_shortcut_pack':
      return getNleShortcutPack(args);
    case 'build_skydive_voice_script':
      return buildSkydiveVoiceScript(args);
    case 'audit_voice_edit_safety':
      return auditVoiceEditSafety(args);
    case 'recommend_voice_vs_edl_handoff':
      return recommendVoiceVsEdlHandoff(args);
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

function send(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

export function startMcpServer() {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on('line', async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let req;
    try {
      req = JSON.parse(trimmed);
    } catch {
      return;
    }
    const { id, method, params } = req;
    try {
      if (method === 'initialize') {
        send({
          jsonrpc: '2.0',
          id,
          result: {
            protocolVersion: '2024-11-05',
            capabilities: { tools: {} },
            serverInfo: SERVER_INFO,
          },
        });
      } else if (method === 'notifications/initialized') {
        // no reply
      } else if (method === 'ping') {
        send({ jsonrpc: '2.0', id, result: {} });
      } else if (method === 'tools/list') {
        send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
      } else if (method === 'tools/call') {
        const result = await handleToolCall(params?.name, params?.arguments || {});
        send({
          jsonrpc: '2.0',
          id,
          result: {
            content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
          },
        });
      } else if (id !== undefined) {
        send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
      }
    } catch (err) {
      if (id !== undefined) {
        send({
          jsonrpc: '2.0',
          id,
          result: { isError: true, content: [{ type: 'text', text: `Error: ${err.message || err}` }] },
        });
      }
    }
  });
}
