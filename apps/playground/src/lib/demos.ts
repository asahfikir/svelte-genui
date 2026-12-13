import type { GenUIBlockInput } from 'svelte-genui';

export interface PlaygroundDemo {
	id: string;
	label: string;
	recommendedTheme: 'parchment' | 'glass-slate' | 'neutral';
	description: string;
	content: string | GenUIBlockInput[];
}

export const PLAYGROUND_DEMOS: PlaygroundDemo[] = [
	{
		id: 'editorial',
		label: 'Editorial · Weekly Triage',
		recommendedTheme: 'parchment',
		description: 'Warm parchment weekly triage agenda with interactive table, chart & decision bar.',
		content: `## Weekly Inquiry Triage Agenda
*Compiled by **Research Lead** & **Triage Warden** across \`#product-inquiries\`*

\`\`\`genui
{
  "type": "metric_grid",
  "title": "Agenda Snapshot",
  "columns": 4,
  "items": [
    { "label": "Total Rows", "value": "213", "delta": "+58 new", "trend": "up", "tone": "info", "sparkline": [140, 155, 182, 213] },
    { "label": "Fixed", "value": "45", "delta": "21%", "tone": "success" },
    { "label": "Feedback", "value": "128", "delta": "60%", "tone": "warn" },
    { "label": "Open", "value": "13", "delta": "6%", "tone": "danger" }
  ]
}
\`\`\`

\`\`\`genui
{
  "type": "chart",
  "chartType": "horizontal-bar",
  "title": "Queue Distribution",
  "subtitle": "213 active inquiries (155 carry-overs + 58 new)",
  "data": [
    { "label": "Feedback Pending", "value": 128, "tone": "warn" },
    { "label": "Fixed", "value": 45, "tone": "success" },
    { "label": "In Progress", "value": 27, "tone": "info" },
    { "label": "Open / Triage", "value": 13, "tone": "danger" }
  ]
}
\`\`\`

\`\`\`genui
{
  "type": "data_table",
  "title": "Highlighted Escalations (INQ-104 — INQ-131)",
  "searchable": true,
  "rowAction": "inspect_inquiry",
  "columns": [
    { "key": "id", "label": "Ticket" },
    { "key": "topic", "label": "Topic" },
    { "key": "stage", "label": "Stage" },
    { "key": "ageDays", "label": "Age (d)", "align": "right" }
  ],
  "rows": [
    { "id": "INQ-104", "topic": "Webhook retry backoff documentation", "stage": "Fixed", "ageDays": 12 },
    { "id": "INQ-118", "topic": "Template approval queue latency", "stage": "Feedback", "ageDays": 7 },
    { "id": "INQ-124", "topic": "Routing Allocation API timeout edge case", "stage": "In Progress", "ageDays": 4 },
    { "id": "INQ-131", "topic": "Realtime SDK WebSocket reconnect", "stage": "Open", "ageDays": 1 }
  ]
}
\`\`\`

\`\`\`genui
{
  "type": "action_bar",
  "prompt": "Ready to archive this weekly meeting agenda?",
  "actions": [
    { "label": "Bind to archive", "action": "bind_archive", "variant": "primary", "payload": { "path": "/meetings/inquiries/active" } },
    { "label": "Send back for revision", "action": "send_back", "variant": "secondary" }
  ]
}
\`\`\``
	},
	{
		id: 'hrothgar',
		label: 'High Hrothgar · VPS Health',
		recommendedTheme: 'glass-slate',
		description: 'Paarthurnax diagnostic report styled for dark frosted glass with live status pills, tabs, and executable commands.',
		content: `## VPS System Health Diagnostic
*Delivered by **Paarthurnax** · Host \`192.0.2.10\` (3 vCPU / 4 GB RAM)*

\`\`\`genui
{
  "type": "metric_grid",
  "columns": 3,
  "items": [
    { "label": "CPU Utilization", "value": "12%", "delta": "-4%", "trend": "down", "tone": "success", "sparkline": [24, 19, 15, 12] },
    { "label": "RAM Usage", "value": "1.6 / 3.8 GB", "delta": "42%", "tone": "info", "sparkline": [1.4, 1.5, 1.6, 1.6] },
    { "label": "Disk Used", "value": "16 / 60 GB", "delta": "27%", "tone": "success" }
  ]
}
\`\`\`

\`\`\`genui
{
  "type": "tabs",
  "title": "Diagnostic Breakdown",
  "tabs": [
    {
      "id": "services",
      "label": "Services",
      "badge": "4 OK",
      "blocks": [
        {
          "type": "status_list",
          "items": [
            { "label": "hermes-dashboard.service", "status": "Active", "tone": "success", "detail": "Listening 127.0.0.1:9119 · gateway_running=true", "meta": "uptime 12h" },
            { "label": "hermes-hq-relay.service", "status": "Active", "tone": "success", "detail": "Tailnet beacon relay (:9120)", "meta": "2 nodes" },
            { "label": "hermes-hq-broker.service", "status": "Active", "tone": "success", "detail": "Interactive console tunnel (:9121)" },
            { "label": "caddy.service", "status": "Active", "tone": "success", "detail": "Serving /hq/* & Tailnet TLS" }
          ]
        }
      ]
    },
    {
      "id": "trend",
      "label": "Memory Trend",
      "blocks": [
        {
          "type": "chart",
          "chartType": "line",
          "title": "RAM Usage (Last 6 Hours)",
          "unit": " GB",
          "data": [
            { "label": "08:00", "value": 1.35, "tone": "info" },
            { "label": "09:00", "value": 1.48, "tone": "info" },
            { "label": "10:00", "value": 1.72, "tone": "warn" },
            { "label": "11:00", "value": 1.55, "tone": "info" },
            { "label": "12:00", "value": 1.58, "tone": "info" },
            { "label": "13:00", "value": 1.60, "tone": "success" }
          ]
        }
      ]
    },
    {
      "id": "cmd",
      "label": "Quick Command",
      "content": "Run this check anytime to inspect top memory consumers:",
      "blocks": [
        {
          "type": "code_block",
          "title": "Top Memory Processes",
          "language": "bash",
          "code": "ps -eo pid,comm,%mem,rss --sort=-%mem | head -n 10",
          "runAction": {
            "label": "Ask Paarthurnax to Run",
            "action": "run_command",
            "payload": { "command": "ps -eo pid,comm,%mem,rss --sort=-%mem | head -n 10" }
          }
        }
      ]
    }
  ]
}
\`\`\`

\`\`\`genui
{
  "type": "action_bar",
  "prompt": "Follow-up actions",
  "actions": [
    { "label": "Inspect Disk Growth", "action": "prompt", "variant": "primary", "payload": { "text": "Analyze disk growth under /var and /home/hermes" } },
    { "label": "Check Caddy Logs", "action": "prompt", "variant": "secondary", "payload": { "text": "Summarize last 20 warning/error lines in Caddy logs" } }
  ]
}
\`\`\``
	},
	{
		id: 'all-blocks',
		label: 'Catalog · All 10 Blocks',
		recommendedTheme: 'neutral',
		description: 'Exercises timeline, key_value, callout, bar chart, and LLM trailing-comma propRepair.',
		content: `### Full Block Catalog Verification

\`\`\`genui
{
  "type": "callout",
  "tone": "info",
  "title": "Zero Lock-In Token Architecture",
  "body": "Switch themes at the top left to see how **every block** adapts cleanly via \`@layer genui\` CSS variables without modifying component code."
}
\`\`\`

\`\`\`genui
{
  "type": "key_value",
  "title": "Runtime Environment",
  "columns": 2,
  "items": [
    { "key": "Framework", "value": "Svelte 5 (Runes)", "copyable": true },
    { "key": "Chart Engine", "value": "Zero-dep Inline SVG" },
    { "key": "Icon Set", "value": "Heroicons (MIT)", "mono": true },
    { "key": "Staging Endpoint", "value": "staging.example.internal/hq/", "mono": true, "copyable": true }
  ]
}
\`\`\`

\`\`\`genui
{
  "type": "chart",
  "chartType": "bar",
  "title": "API Cost by Agent (USD)",
  "unit": "$",
  "data": [
    { "label": "Paarthurnax", "value": 0.42, "tone": "warn" },
    { "label": "Arngeir", "value": 0.28, "tone": "info" },
    { "label": "Borri", "value": 0.31, "tone": "info" },
    { "label": "Wulfgar", "value": 0.14, "tone": "success" },
    { "label": "Einarth", "value": 0.22, "tone": "success" }
  ]
}
\`\`\`

\`\`\`genui
{
  "type": "timeline",
  "title": "Execution Sequence (with propRepair)",
  "items": [
    { "time": "14:01", "title": "Instruction received", "detail": "Paarthurnax parsed diagnostic request", "tone": "info", "tag": "delegated", },
    { "time": "14:02", "title": "Vitals sampled", "detail": "Wulfgar verified systemd services", "tone": "success", "tag": "ok", },
    { "time": "14:03", "title": "Report compiled", "detail": "Rendered as interactive GenUI blocks", "tone": "success", },
  ],
}
\`\`\``
	},
	{
		id: 'json-array',
		label: 'Direct JSON Array Input',
		recommendedTheme: 'parchment',
		description: 'Passes a raw structured JSON array directly without Markdown fences — ideal for backend APIs and tool calls.',
		content: [
			{
				type: 'callout',
				tone: 'success',
				title: 'Structured JSON Array Mode',
				body: 'Your backend or API can pass plain JSON objects directly to `<GenUIRenderer content={blocks} />`.'
			},
			{
				type: 'metric_grid',
				columns: 2,
				items: [
					{ label: 'Response SLA', value: '99.4%', delta: '+0.6%', trend: 'up', tone: 'success' },
					{ label: 'Avg First Reply', value: '1m 42s', delta: '-18s', trend: 'down', tone: 'info' }
				]
			},
			{
				type: 'action_bar',
				actions: [
					{ label: 'Export CSV', action: 'export_csv', variant: 'primary' },
					{ label: 'Open SLA Audit', action: 'open_audit', variant: 'secondary' }
				]
			}
		]
	}
];
