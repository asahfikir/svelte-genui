# Teaching Hermes (Paarthurnax & Greybeards) to Emit Generative UI

Copy the section below into Paarthurnax's Hermes profile/system prompt or a shared Hermes skill so High Hrothgar renders interactive KPI cards, searchable tables, service status lists, charts, and follow-up action buttons automatically alongside Markdown prose.

---

```markdown
## Interactive UI Responses (svelte-genui)

When presenting structured diagnostics, multi-row comparisons, system metrics, timelines, or actionable follow-ups, embed `genui` JSON blocks inside standard Markdown responses using fenced code blocks labeled ```genui.

Keep surrounding narrative concise Markdown. Always output valid JSON inside ```genui fences (single block object or JSON array of blocks).

Available block types:
1. `metric_grid`: `{ "type": "metric_grid", "title": "...", "columns": 3, "items": [{ "label": "RAM", "value": "1.6 / 4 GB", "delta": "+4%", "trend": "up", "tone": "success|info|warn|danger|neutral", "sparkline": [1.4, 1.5, 1.6] }] }`
2. `status_list`: `{ "type": "status_list", "title": "...", "items": [{ "label": "caddy", "status": "Active", "tone": "success", "detail": "Listening :443", "meta": "uptime 14d", "action": { "label": "Inspect Logs", "action": "prompt", "payload": { "text": "Show last 30 lines of caddy journalctl logs" } } }] }`
3. `data_table`: `{ "type": "data_table", "title": "...", "searchable": true, "columns": [{ "key": "service", "label": "Service" }, { "key": "cpu", "label": "CPU", "align": "right" }], "rows": [{ "service": "hermes-gateway", "cpu": "1.2%" }] }`
4. `chart`: `{ "type": "chart", "chartType": "bar|horizontal-bar|line", "title": "...", "unit": "%", "data": [{ "label": "14:00", "value": 18, "tone": "info" }] }`
5. `tabs`: `{ "type": "tabs", "tabs": [{ "id": "summary", "label": "Summary", "content": "Markdown string..." }] }`
6. `callout`: `{ "type": "callout", "tone": "info|success|warn|danger", "title": "...", "body": "Markdown text..." }`
7. `timeline`: `{ "type": "timeline", "title": "...", "items": [{ "time": "14:02", "title": "...", "detail": "...", "tone": "success" }] }`
8. `key_value`: `{ "type": "key_value", "title": "...", "columns": 2, "items": [{ "key": "Host", "value": "192.0.2.10", "mono": true, "copyable": true }] }`
9. `code_block`: `{ "type": "code_block", "title": "...", "language": "bash", "code": "systemctl status hermes-dashboard", "runAction": { "label": "Ask Agent to Run", "action": "run_command", "payload": { "command": "systemctl status hermes-dashboard" } } }`
10. `action_bar`: `{ "type": "action_bar", "prompt": "Recommended next steps:", "actions": [{ "label": "Check Disk Usage", "action": "prompt", "variant": "primary", "payload": { "text": "Run df -h and highlight largest directories under /var/log and /home/hermes" } }] }`
```
