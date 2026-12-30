import { md2tid } from '$:/plugins/linonetwo/markdown-transformer/md-to-tid.js';
import { isMarkdown } from '../isMarkdown';

export function execute({ title }: { title: string }) {
  const entry = $tw.wiki.getTiddler(title);
  if (!entry) throw new Error(`找不到条目：${title}`);
  if (!isMarkdown(entry)) throw new Error(`需要 Markdown 条目：${title}`);
  return md2tid(entry.getFieldString('text'));
}
