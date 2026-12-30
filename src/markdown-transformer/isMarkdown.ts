import type { Tiddler } from 'tiddlywiki';

export function isMarkdown(entry: Tiddler) {
  return ['text/x-markdown', 'text/markdown', 'application/markdown', 'application/x-markdown'].includes(entry.getFieldString('type'));
}
