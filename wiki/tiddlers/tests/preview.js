/* global describe, it, expect, beforeAll, afterEach, $tw */
describe('Markdown preview', function () {
  const plugin = '$:/plugins/linonetwo/markdown-transformer';
  const action = $tw.wiki.getTiddler(`${plugin}/agent/Actions`);
  const previewTool = $tw.wiki.getTiddler(`${plugin}/agent/preview.js`);
  const { execute } = $tw.modules.execute(previewTool.fields.title, '');
  const title = 'tests/markdown-transformer/笔记 [计划]';
  const convert = () => $tw.wiki.invokeActionString(
    `{{${action.fields.title}}}`, null, { sourceTitle: title }, { parentWidget: $tw.rootWidget },
  );
  beforeAll(function () {
    // The CLI can run --test before the plugin's startup task.
    if (!$tw.rootWidget.eventListeners['tm-md-tiddler-to-tid']?.length) {
      $tw.modules.execute('$:/plugins/linonetwo/markdown-transformer/md-to-tid-message.js', '').startup();
    }
  });
  afterEach(() => $tw.wiki.deleteTiddler(title));

  it('distinguishes preview from in-place conversion in the directory', function () {
    expect(action.hasTag('$:/tags/AI/Prompt/Actions')).toBe(true);
    expect(action.fields.description).toContain('sourceTitle');
    expect($tw.wiki.renderTiddler('text/plain', action.fields.title).trim()).toBe('');
    expect(previewTool.hasTag('$:/tags/AI/Tool')).toBe(true);
    expect(JSON.parse(previewTool.fields.parameters).required).toEqual(['title']);
    expect(previewTool.fields.description).toContain('title');
  });

  for (const type of ['text/markdown', 'text/x-markdown', 'application/markdown', 'application/x-markdown']) {
    it('previews ' + type + ' without editing and matches in-place conversion', function () {
      $tw.wiki.addTiddler({ title, type, text: '# 计划\n\n**重点** &amp; &copy; &euro;', caption: '明天' });
      const original = $tw.wiki.getTiddler(title);
      const preview = execute({ title });
      expect(preview.trim()).toBe("! 计划\n\n''重点'' & © €");
      expect($tw.wiki.getTiddler(title)).toBe(original);

      convert();
      const converted = $tw.wiki.getTiddler(title);
      expect(converted.fields.text).toBe(preview);
      expect(converted.fields.type).toBe('text/vnd.tiddlywiki');
      expect(converted.fields.caption).toBe('明天');
      convert();
      expect($tw.wiki.getTiddler(title)).toBe(converted);
      expect(() => execute({ title })).toThrowError('需要 Markdown 条目：' + title);
    });
  }

  it('rejects a missing tiddler', function () {
    expect(() => execute({ title })).toThrowError('找不到条目：' + title);
  });
});
