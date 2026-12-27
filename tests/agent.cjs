// pnpm exec tiddlywiki-plugin-dev build --output dist && node tests/agent.cjs
const assert = require('node:assert/strict');
const tw = require('tiddlywiki').TiddlyWiki();
const plugin = require('../dist/$__plugins_linonetwo_markdown-transformer.json');
tw.preloadTiddler(plugin);
tw.boot.argv = [require('node:path').join(__dirname, 'empty'), '--version'];
tw.boot.boot(() => {
  const { wiki } = tw;
  const find = role => {
    const entries = wiki.filterTiddlers(`[all[tiddlers+shadows]tag[$:/tags/AI/${role}]!is[draft]]`);
    assert.equal(entries.length, 1);
    assert.equal(wiki.getShadowSource(entries[0]), plugin.title);
    const { fields } = wiki.getTiddler(entries[0]);
    assert.equal(fields.language, 'zh-Hans');
    return fields;
  };
  assert.match(find('Prompt/Describe').text, /Markdown.*WikiText/);
  const action = find('Prompt/Actions');
  const tool = find('Tool');
  assert.equal(tool.kind, 'module');
  assert.equal(tool.module, tool.title);
  assert.equal(tool.name, 'markdown_preview_wikitext');
  assert.deepEqual(JSON.parse(tool.parameters).required, ['title']);
  assert.equal(tw.modules.titles[tool.title].moduleType, 'tidgi-ai-tool');
  assert.equal(tw.modules.titles[tool.title].definition, tool.text);
  const { execute } = tw.modules.execute(tool.title, '');
  const convert = sourceTitle => wiki.invokeActionString(`{{${action.title}}}`, null, { sourceTitle }, { parentWidget: tw.rootWidget });
  for (const type of ['text/markdown', 'text/x-markdown', 'application/markdown', 'application/x-markdown']) {
    const title = `笔记 [${type}]`;
    wiki.addTiddler({ title, type, text: '# 计划\n\n**重点** &amp; &copy; &euro;', caption: '明天' });
    const original = wiki.getTiddler(title);
    assert.match(wiki.renderTiddler('text/plain', action.title), /sourceTitle/);
    const preview = execute({ title });
    assert.equal(preview.trim(), "! 计划\n\n''重点'' & © €");
    assert.equal(wiki.getTiddler(title), original);
    convert(title);
    const converted = wiki.getTiddler(title);
    assert.equal(converted.fields.text, preview);
    assert.equal(converted.fields.type, 'text/vnd.tiddlywiki');
    assert.equal(converted.fields.caption, '明天');
    convert(title);
    assert.equal(wiki.getTiddler(title), converted);
    assert.throws(() => execute({ title }), /需要 Markdown/);
  }
  assert.throws(() => execute({ title: '未知' }), /找不到条目/);
  console.log('Markdown preview and native conversion agree for all four media types in Node');
});
