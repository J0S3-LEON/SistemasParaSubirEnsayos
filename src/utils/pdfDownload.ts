import { Essay, EssaySection } from '../types';

/**
 * Parses plain text content into structured essay sections for the inline reader.
 */
export function parseEssaySections(content: string | undefined, fallbackAbstract: string): EssaySection[] {
  const raw = (content || '').trim();
  if (!raw) {
    return [{ heading: 'Texto del ensayo', text: fallbackAbstract }];
  }

  const blocks = raw
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  if (blocks.length === 1) {
    return [{ heading: 'Texto del ensayo', text: blocks[0] }];
  }

  const sections: EssaySection[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length >= 2 && lines[0].length <= 100) {
      sections.push({
        heading: lines[0].replace(/^#+\s*/, ''),
        text: lines.slice(1).join(' '),
      });
    } else if (/^(\d+\.|#{1,3}\s)/.test(block) && block.length <= 100 && i + 1 < blocks.length) {
      sections.push({
        heading: block.replace(/^#+\s*/, ''),
        text: blocks[i + 1],
      });
      i++;
    } else {
      sections.push({
        heading: sections.length === 0 ? '1. Desarrollo' : `${sections.length + 1}. Sección`,
        text: block,
      });
    }
  }

  return sections.length > 0 ? sections : [{ heading: 'Texto del ensayo', text: raw }];
}

function sanitizePdfText(str: string): string {
  // Normalize Latin characters to WinAnsi-friendly ASCII equivalents for minimal PDF 1.4 compatibility
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapLines(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if ((current + ' ' + word).trim().length <= maxChars) {
      current = (current + ' ' + word).trim();
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Generates and downloads a valid, readable PDF file directly in the browser.
 */
export function downloadEssayAsPdf(essay: Essay): void {
  const lines: { text: string; size: number; gap: number }[] = [];

  lines.push({ text: 'ARCHIVO ACADEMICO ESTUDIANTIL', size: 10, gap: 18 });
  for (const titleLine of wrapLines(essay.title, 62)) {
    lines.push({ text: titleLine, size: 16, gap: 20 });
  }
  lines.push({
    text: `Autor: ${essay.authorName} | Categoria: ${essay.category} | ${essay.date}`,
    size: 10,
    gap: 22,
  });
  lines.push({ text: 'RESUMEN ACADEMICO', size: 11, gap: 16 });
  for (const absLine of wrapLines(essay.abstract, 84)) {
    lines.push({ text: absLine, size: 10, gap: 14 });
  }
  lines.push({ text: '', size: 10, gap: 12 });

  for (const sec of essay.sections) {
    lines.push({ text: sec.heading, size: 12, gap: 18 });
    for (const bodyLine of wrapLines(sec.text, 84)) {
      lines.push({ text: bodyLine, size: 10, gap: 14 });
    }
    lines.push({ text: '', size: 10, gap: 10 });
  }

  // Paginate lines across PDF pages
  const pageContents: string[] = [];
  let currentStream = 'BT\n';
  let y = 760;

  for (const item of lines) {
    if (y < 60) {
      currentStream += 'ET';
      pageContents.push(currentStream);
      currentStream = 'BT\n';
      y = 760;
    }
    if (item.text) {
      const font = item.size >= 12 ? '/F2' : '/F1';
      currentStream += `${font} ${item.size} Tf 1 0 0 1 54 ${y} Tm (${sanitizePdfText(item.text)}) Tj\n`;
    }
    y -= item.gap;
  }
  currentStream += 'ET';
  pageContents.push(currentStream);

  const objects: string[] = [];
  const pageIds: number[] = [];
  const nextId = (idx: number) => idx + 1;

  // 1: Catalog, 2: Pages, 3: F1 Regular, 4: F2 Bold
  objects.push('<< /Type /Catalog /Pages 2 0 R >>');
  objects.push(''); // placeholder for Pages
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');

  for (const stream of pageContents) {
    const contentObjId = nextId(objects.length);
    objects.push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    const pageObjId = nextId(objects.length);
    pageIds.push(pageObjId);
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjId} 0 R >>`
    );
  }

  objects[1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = essay.fileName.endsWith('.pdf') ? essay.fileName : `${essay.fileName}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
