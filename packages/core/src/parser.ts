import { repairAndValidateBlock, tryParseJsonWithRepair } from './repair';
import type { GenUIBlockInput, GenUISegment } from './types';

function pushNormalizedPayload(
	value: unknown,
	rawText: string,
	out: GenUISegment[],
	options: { allowCustom?: boolean }
): void {
	const list = Array.isArray(value)
		? value
		: value &&
			  typeof value === 'object' &&
			  Array.isArray((value as { blocks?: unknown[] }).blocks) &&
			  !(value as { type?: unknown }).type
			? (value as { blocks: unknown[] }).blocks
			: [value];

	for (const item of list) {
		const res = repairAndValidateBlock(item, options);
		if (res.ok) {
			out.push({ kind: 'block', block: res.block });
		} else {
			out.push({
				kind: 'fallback',
				raw: typeof item === 'object' ? JSON.stringify(item, null, 2) : rawText,
				reason: res.reason
			});
		}
	}
}

function looksLikeDirectJson(trimmed: string): boolean {
	if (trimmed.startsWith('{')) return true;
	if (!trimmed.startsWith('[')) return false;
	// Distinguish Markdown link `[label](url)` from JSON array `[{"type":...}]`
	return /^\[\s*(?:\{|\[|\]|$)/.test(trimmed);
}

const GENUI_FENCE_START = /^\s*```(?:genui|json:genui)\s*$/i;
const GENUI_FENCE_END = /^\s*```\s*$/;

export function parseGenUI(
	input: string | GenUIBlockInput | GenUIBlockInput[],
	options: { allowCustom?: boolean } = {}
): GenUISegment[] {
	if (typeof input !== 'string') {
		const out: GenUISegment[] = [];
		pushNormalizedPayload(input, JSON.stringify(input, null, 2), out, options);
		return out;
	}

	const normalized = input.replace(/\r\n?/g, '\n');
	const trimmed = normalized.trim();
	if (!trimmed) return [];

	// Fast path: direct JSON array or JSON block payload
	if (looksLikeDirectJson(trimmed)) {
		const parsed = tryParseJsonWithRepair(trimmed);
		if (parsed.ok) {
			const candidate: GenUISegment[] = [];
			pushNormalizedPayload(parsed.value, trimmed, candidate, options);
			if (candidate.some((seg) => seg.kind === 'block')) {
				return candidate;
			}
		}
	}

	const lines = normalized.split('\n');
	const segments: GenUISegment[] = [];
	let mdLines: string[] = [];
	let i = 0;

	const flushMarkdown = () => {
		const text = mdLines.join('\n').trim();
		mdLines = [];
		if (text) {
			segments.push({ kind: 'markdown', content: text });
		}
	};

	while (i < lines.length) {
		const line = lines[i];
		if (GENUI_FENCE_START.test(line)) {
			flushMarkdown();
			i++;
			const bodyLines: string[] = [];
			let closed = false;
			while (i < lines.length) {
				if (GENUI_FENCE_END.test(lines[i])) {
					closed = true;
					i++;
					break;
				}
				bodyLines.push(lines[i]);
				i++;
			}

			const rawBody = bodyLines.join('\n');
			if (!closed) {
				const hintMatch = rawBody.match(/"type"\s*:\s*"([a-zA-Z0-9_-]+)"/);
				segments.push({
					kind: 'streaming',
					blockTypeHint: hintMatch?.[1],
					raw: rawBody
				});
				break;
			}

			const parsed = tryParseJsonWithRepair(rawBody);
			if (!parsed.ok) {
				segments.push({
					kind: 'fallback',
					raw: rawBody.trim(),
					reason: parsed.error
				});
			} else {
				pushNormalizedPayload(parsed.value, rawBody.trim(), segments, options);
			}
			continue;
		}

		mdLines.push(line);
		i++;
	}

	flushMarkdown();
	return segments;
}
