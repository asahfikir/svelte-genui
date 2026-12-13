const SENTINEL_OPEN = '\uE000';
const SENTINEL_CLOSE = '\uE001';

export function escapeHtml(input: string): string {
	return input
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

const IMAGE_REGEX = /!\[([^\]]*)\]\(((?:[^()\s]|\([^()\s]*\))+)\)/g;
const LINK_REGEX = /\[([^\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)/g;

function formatInlineEmphasis(text: string): string {
	return text
		.replace(/\*\*([^\n*](?:[^\n]*?[^\n*])?)\*\*/g, '<strong>$1</strong>')
		.replace(/(?<!\w)__([^\n_](?:[^\n]*?[^\n_])?)__(?!\w)/g, '<strong>$1</strong>')
		.replace(/~~([^\n~]+)~~/g, '<del>$1</del>')
		.replace(/(?<!\*)\*([^\n*](?:[^\n]*?[^\n*])?)\*(?!\*)/g, '<em>$1</em>');
}

function renderInline(raw: string): string {
	const cleaned = raw.replace(/[\uE000\uE001]/g, '');
	const codeSpans: string[] = [];
	const tagTokens: string[] = [];

	const withCodeTokens = cleaned.replace(/`([^`\n]+)`/g, (_, code: string) => {
		const idx = codeSpans.length;
		codeSpans.push(`<code>${escapeHtml(code)}</code>`);
		return `${SENTINEL_OPEN}C${idx}${SENTINEL_CLOSE}`;
	});

	let html = escapeHtml(withCodeTokens);

	// Images first: ![alt](url) — allow only http:// and https://; strip unsafe cleanly without stray '!' or ')'
	html = html.replace(IMAGE_REGEX, (_, alt: string, rawUrl: string) => {
		const normalizedUrl = rawUrl.trim();
		if (/^https?:\/\//i.test(normalizedUrl)) {
			const idx = tagTokens.length;
			tagTokens.push(
				`<img src="${normalizedUrl}" alt="${alt}" loading="lazy" class="genui-md-img" />`
			);
			return `${SENTINEL_OPEN}T${idx}${SENTINEL_CLOSE}`;
		}
		return alt;
	});

	// Links next: [label](url) — allow only http:// and https://; strip unsafe cleanly without stray ')'
	html = html.replace(LINK_REGEX, (_, label: string, rawUrl: string) => {
		const normalizedUrl = rawUrl.trim();
		const formattedLabel = formatInlineEmphasis(label);
		if (/^https?:\/\//i.test(normalizedUrl)) {
			const idx = tagTokens.length;
			tagTokens.push(
				`<a href="${normalizedUrl}" target="_blank" rel="noopener noreferrer">${formattedLabel}</a>`
			);
			return `${SENTINEL_OPEN}T${idx}${SENTINEL_CLOSE}`;
		}
		return formattedLabel;
	});

	html = formatInlineEmphasis(html);

	html = html.replace(/\uE000T(\d+)\uE001/g, (_, idxStr: string) => {
		return tagTokens[Number(idxStr)] ?? '';
	});
	return html.replace(/\uE000C(\d+)\uE001/g, (_, idxStr: string) => {
		return codeSpans[Number(idxStr)] ?? '';
	});
}

function splitTableRow(line: string): string[] {
	let trimmed = line.trim();
	if (trimmed.startsWith('|')) trimmed = trimmed.slice(1);
	if (trimmed.endsWith('|')) trimmed = trimmed.slice(0, -1);
	return trimmed.split('|').map((cell) => cell.trim());
}

function isTableDelimiterRow(line: string): boolean {
	const trimmed = line.trim();
	if (!trimmed.includes('-')) return false;
	const cells = splitTableRow(trimmed);
	return cells.length >= 1 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

function parseTableAlignments(line: string): Array<'left' | 'center' | 'right'> {
	return splitTableRow(line).map((cell) => {
		const left = cell.startsWith(':');
		const right = cell.endsWith(':');
		if (left && right) return 'center';
		if (right) return 'right';
		return 'left';
	});
}

function isHeading(line: string): boolean {
	return /^#{1,4}\s+/.test(line);
}

function isHorizontalRule(line: string): boolean {
	return /^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line);
}

function isBlockquote(line: string): boolean {
	return /^\s*>/.test(line);
}

function isUnorderedItem(line: string): boolean {
	return /^\s*[-*•]\s+/.test(line);
}

function isOrderedItem(line: string): boolean {
	return /^\s*\d+\.\s+/.test(line);
}

function isFenceStart(line: string): RegExpMatchArray | null {
	return line.match(/^\s*```([a-zA-Z0-9_:+-]*)\s*$/);
}

export function renderMarkdown(source: string): string {
	const text = (source ?? '').replace(/\r\n?/g, '\n').trim();
	if (!text) return '';

	const lines = text.split('\n');
	const blocks: string[] = [];
	let i = 0;

	while (i < lines.length) {
		const line = lines[i];

		if (!line.trim()) {
			i++;
			continue;
		}

		const fenceMatch = isFenceStart(line);
		if (fenceMatch) {
			const lang = fenceMatch[1] ?? '';
			const codeLines: string[] = [];
			i++;
			while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) {
				codeLines.push(lines[i]);
				i++;
			}
			if (i < lines.length && /^\s*```\s*$/.test(lines[i])) {
				i++;
			}
			const langBadge = lang
				? `<div class="genui-md-code-lang">${escapeHtml(lang)}</div>`
				: '';
			blocks.push(
				`<div class="genui-md-code">${langBadge}<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre></div>`
			);
			continue;
		}

		const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
		if (headingMatch) {
			const level = headingMatch[1].length;
			blocks.push(`<h${level}>${renderInline(headingMatch[2].trim())}</h${level}>`);
			i++;
			continue;
		}

		if (isHorizontalRule(line)) {
			blocks.push('<hr />');
			i++;
			continue;
		}

		if (line.includes('|') && i + 1 < lines.length && isTableDelimiterRow(lines[i + 1])) {
			const headers = splitTableRow(line);
			const alignments = parseTableAlignments(lines[i + 1]);
			i += 2;

			const bodyRows: string[][] = [];
			while (
				i < lines.length &&
				lines[i].trim() !== '' &&
				lines[i].includes('|') &&
				!isFenceStart(lines[i])
			) {
				bodyRows.push(splitTableRow(lines[i]));
				i++;
			}

			const thead = `<thead><tr>${headers
				.map((h, idx) => `<th style="text-align:${alignments[idx] ?? 'left'}">${renderInline(h)}</th>`)
				.join('')}</tr></thead>`;

			const tbody =
				bodyRows.length > 0
					? `<tbody>${bodyRows
							.map(
								(row) =>
									`<tr>${headers
										.map(
											(_, idx) =>
												`<td style="text-align:${alignments[idx] ?? 'left'}">${renderInline(row[idx] ?? '')}</td>`
										)
										.join('')}</tr>`
							)
							.join('')}</tbody>`
					: '';

			blocks.push(`<div class="genui-md-table-wrap"><table>${thead}${tbody}</table></div>`);
			continue;
		}

		if (isBlockquote(line)) {
			const quoteLines: string[] = [];
			while (i < lines.length && isBlockquote(lines[i])) {
				quoteLines.push(lines[i].replace(/^\s*>\s?/, ''));
				i++;
			}
			blocks.push(`<blockquote>${quoteLines.map((l) => renderInline(l)).join('<br />')}</blockquote>`);
			continue;
		}

		if (isUnorderedItem(line)) {
			const items: string[] = [];
			while (i < lines.length && isUnorderedItem(lines[i])) {
				items.push(lines[i].replace(/^\s*[-*•]\s+/, ''));
				i++;
			}
			blocks.push(`<ul>${items.map((item) => `<li>${renderInline(item)}</li>`).join('')}</ul>`);
			continue;
		}

		if (isOrderedItem(line)) {
			const items: string[] = [];
			while (i < lines.length && isOrderedItem(lines[i])) {
				items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
				i++;
			}
			blocks.push(`<ol>${items.map((item) => `<li>${renderInline(item)}</li>`).join('')}</ol>`);
			continue;
		}

		const paraLines: string[] = [];
		while (
			i < lines.length &&
			lines[i].trim() !== '' &&
			!isFenceStart(lines[i]) &&
			!isHeading(lines[i]) &&
			!isHorizontalRule(lines[i]) &&
			!isBlockquote(lines[i]) &&
			!isUnorderedItem(lines[i]) &&
			!isOrderedItem(lines[i]) &&
			!(lines[i].includes('|') && i + 1 < lines.length && isTableDelimiterRow(lines[i + 1]))
		) {
			paraLines.push(lines[i]);
			i++;
		}
		if (paraLines.length > 0) {
			blocks.push(`<p>${paraLines.map((l) => renderInline(l)).join('<br />')}</p>`);
		}
	}

	return blocks.join('\n');
}

export function stripMarkdown(source: string): string {
	if (!source) return '';
	return source
		.replace(/```(?:genui|json:genui)\s*[\s\S]*?```/gi, ' [interactive widget] ')
		.replace(/```[\s\S]*?```/g, ' [code] ')
		.replace(/`([^`]+)`/g, '$1')
		.replace(/!\[([^\]]*)\]\(((?:[^()\s]|\([^()\s]*\))+)\)/g, '$1')
		.replace(/\[([^\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)/g, '$1')
		.replace(/^#{1,6}\s+/gm, '')
		.replace(/^\s*>\s?/gm, '')
		.replace(/(\*\*|__|~~|\*)/g, '')
		.replace(/\|/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}
