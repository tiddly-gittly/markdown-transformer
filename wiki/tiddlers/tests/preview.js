/* global describe, it, expect, beforeAll, afterEach, $tw */
describe('Markdown preview', function () {
  const plugin = '$:/plugins/linonetwo/markdown-transformer';
  const action = $tw.wiki.getTiddler(`${plugin}/agent/Actions`);
  const previewTool = $tw.wiki.getTiddler(`${plugin}/agent/preview.js`);
  const { execute } = $tw.modules.execute(previewTool.fields.title, '');
  const index = $tw.wiki.getTiddler('Index');
  const title = 'tests/markdown-transformer/Index [副本]';
  beforeAll(function () {
    // The CLI can run --test before the plugin's startup task.
    if (!$tw.rootWidget.eventListeners['tm-md-tiddler-to-tid']?.length) {
      $tw.modules.execute(`${plugin}/md-to-tid-message.js`, '').startup();
    }
  });
  afterEach(() => $tw.wiki.deleteTiddler(title));

  it('requires sourceTitle for the action and title for the preview tool', function () {
    expect(action.hasTag('$:/tags/AI/Prompt/Actions')).toBe(true);
    expect(previewTool.hasTag('$:/tags/AI/Tool')).toBe(true);
    expect(previewTool.fields['module-type']).toBe('ai-tool');
    expect(previewTool.fields.kind).toBeUndefined();
    expect(previewTool.fields.module).toBeUndefined();
    for (const [entry, key] of [[action, 'sourceTitle'], [previewTool, 'title']]) {
      const schema = JSON.parse(entry.fields.parameters);
      expect(schema.required).toEqual([key]);
      expect(schema.properties[key].type).toBe('string');
      expect(schema.additionalProperties).toBe(false);
    }
  });

  it('previews Index without editing and converts a copy in place', function () {
    const preview = execute({ title: 'Index' });
    expect(preview).toContain('! plugins');
    expect($tw.wiki.getTiddler('Index')).toBe(index);

    $tw.wiki.addTiddler(new $tw.Tiddler(index, { title, caption: '副本' }));
    const convert = () => $tw.wiki.invokeActionString(
      `{{${action.fields.title}}}`, null, { sourceTitle: title }, { parentWidget: $tw.rootWidget },
    );
    convert();
    const converted = $tw.wiki.getTiddler(title);
    expect(converted.fields.text).toBe(preview);
    expect(converted.fields.type).toBe('text/vnd.tiddlywiki');
    expect(converted.fields.caption).toBe('副本');
    convert();
    expect($tw.wiki.getTiddler(title)).toBe(converted);
    expect(() => execute({ title })).toThrowError('需要 Markdown 条目：' + title);
  });

  it('decodes entities for the other Markdown MIME types', function () {
    for (const type of ['text/markdown', 'application/markdown', 'application/x-markdown']) {
      $tw.wiki.addTiddler({ title, type, text: '**重点** &amp; &copy; &euro;' });
      expect(execute({ title }).trim()).toBe("''重点'' & © €");
    }
  });

  it('rejects a missing tiddler', function () {
    expect(() => execute({ title })).toThrowError('找不到条目：' + title);
  });
});
