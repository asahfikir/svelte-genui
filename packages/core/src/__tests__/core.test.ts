import { describe, expect, test } from 'bun:test';
import {
	buildSystemPrompt,
	isBuiltinBlock,
	parseGenUI,
	renderMarkdown,
	repairAndValidateBlock,
	stripMarkdown
} from '../index';

describe('parseGenUI', () => {
	test('parses hybrid Markdown + multiple fenced genui blocks cleanly', () => {
		const src = [
			'## Diagnostic Summary',
			'',
			'All systems are nominal.',
			'',
			'```genui',
			'{',
			'  "type": "metric_grid",',
			'  "columns": 2,',
			'  "items": [',
			'    { "label": "CPU", "value": "14%", "tone": "healthy", "sparkline": [10, 12, 14] },',
			'    { "label": "RAM", "value": "1.6 GB", "tone": "info" }',
			'  ]',
			'}',
			'```',
			'',
			'Next step:',
			'',
			'```genui',
			'{ "type": "action_bar", "actions": [{ "label": "Check Disk", "action": "prompt", "variant": "primary" }] }',
			'```'
		].join('\n');

		const segments = parseGenUI(src);
		expect(segments.length).toBe(4);
		expect(segments[0]).toEqual({
			kind: 'markdown',
			content: '## Diagnostic Summary\n\nAll systems are nominal.'
		});
		expect(segments[1].kind).toBe('block');
		if (segments[1].kind === 'block' && isBuiltinBlock(segments[1].block, 'metric_grid')) {
			expect(segments[1].block.items[0].tone).toBe('success');
			expect(segments[1].block.items[0].sparkline).toEqual([10, 12, 14]);
		}
		expect(segments[2]).toEqual({ kind: 'markdown', content: 'Next step:' });
		expect(segments[3].kind).toBe('block');
	});

	test('accepts direct JSON array input and stringified JSON payloads', () => {
		const arrayInput = [
			{ type: 'callout', tone: 'warning', title: 'Heads up', body: 'Disk at 75%.' },
			{
				type: 'data_table',
				rows: [{ id: 'PQ-1', owner: 'Warden' }]
			}
		];
		const fromArray = parseGenUI(arrayInput);
		expect(fromArray.length).toBe(2);
		expect(fromArray[0].kind).toBe('block');
		expect(fromArray[1].kind).toBe('block');
		if (fromArray[1].kind === 'block' && isBuiltinBlock(fromArray[1].block, 'data_table')) {
			expect(fromArray[1].block.columns.map((c) => c.key)).toEqual(['id', 'owner']);
		}

		const fromString = parseGenUI(JSON.stringify(arrayInput));
		expect(fromString.length).toBe(2);
		expect(fromString.every((s) => s.kind === 'block')).toBe(true);
	});

	test('emits streaming segment with type hint for unclosed genui fence', () => {
		const partial = [
			'Gathering metrics...',
			'',
			'```genui',
			'{"type": "data_table", "title": "Pending'
		].join('\n');

		const segments = parseGenUI(partial);
		expect(segments.length).toBe(2);
		expect(segments[0].kind).toBe('markdown');
		expect(segments[1]).toEqual({
			kind: 'streaming',
			blockTypeHint: 'data_table',
			raw: '{"type": "data_table", "title": "Pending'
		});
	});

	test('repairs trailing commas, type aliases, numeric strings, and falls back gracefully on bad JSON', () => {
		const messy = [
			'```genui',
			'{',
			'  "type": "line_chart",',
			'  "title": "Latency",',
			'  "data": [',
			'    { "label": "10:00", "value": "120ms", },',
			'    { "label": "10:05", "value": 95, },',
			'  ],',
			'}',
			'```',
			'',
			'```genui',
			'{ not valid json at all',
			'```'
		].join('\n');

		const segments = parseGenUI(messy);
		expect(segments.length).toBe(2);
		expect(segments[0].kind).toBe('block');
		if (segments[0].kind === 'block' && isBuiltinBlock(segments[0].block, 'chart')) {
			expect(segments[0].block.chartType).toBe('line');
			expect(segments[0].block.data[1].value).toBe(95);
		}
		expect(segments[1].kind).toBe('fallback');
	});

	test('validates recursive tabs blocks via repairAndValidateBlock', () => {
		const res = repairAndValidateBlock({
			type: 'tabs',
			tabs: [
				{
					label: 'KPIs',
					blocks: [{ type: 'kpi_grid', items: [{ label: 'Open', value: '13' }] }]
				}
			]
		});
		expect(res.ok).toBe(true);
		if (res.ok && isBuiltinBlock(res.block, 'tabs')) {
			expect(res.block.tabs[0].id).toBe('tab_0');
			expect(res.block.tabs[0].blocks?.[0].type).toBe('metric_grid');
		}
	});
});

describe('markdown & prompt', () => {
	test('renderMarkdown escapes scripts, rejects unsafe link/image URLs without stray parens or !, and renders https images', () => {
		const html = renderMarkdown(
			'<script>alert(1)</script> [bad](javascript:alert(1)) [Wiki](https://en.wikipedia.org/wiki/Skyrim_(video_game))'
		);
		expect(html).not.toContain('<script>');
		expect(html).not.toContain('javascript:');
		expect(html).toContain('href="https://en.wikipedia.org/wiki/Skyrim_(video_game)"');

		expect(renderMarkdown('[x](javascript:alert(1))')).toBe('<p>x</p>');
		expect(renderMarkdown('![Bad](javascript:alert(1))')).toBe('<p>Bad</p>');
		expect(renderMarkdown('![Diagram](https://example.com/chart_v2.png)')).toBe(
			'<p><img src="https://example.com/chart_v2.png" alt="Diagram" loading="lazy" class="genui-md-img" /></p>'
		);
	});

	test('stripMarkdown cleans genui fences, images, and unsafe links', () => {
		expect(stripMarkdown('## Title\n```genui\n{"type":"chart"}\n```')).toBe('Title [interactive widget]');
		expect(stripMarkdown('![Logo](https://example.com/a.png) and [x](javascript:alert(1))')).toBe(
			'Logo and x'
		);
	});

	test('buildSystemPrompt includes only requested blocks', () => {
		const prompt = buildSystemPrompt({ blocks: ['metric_grid', 'action_bar'] });
		expect(prompt).toContain('`metric_grid`');
		expect(prompt).toContain('`action_bar`');
		expect(prompt).not.toContain('`timeline`');
	});
});
