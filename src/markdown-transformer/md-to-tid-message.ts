/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { isMarkdown } from './isMarkdown';

exports.name = 'md-to-tid-message';
exports.platforms = ['browser', 'node'];
exports.after = ['startup'];
exports.synchronous = true;
exports.startup = function() {
  $tw.rootWidget.addEventListener('tm-md-tiddler-to-tid', function(event) {
    const title = event.param || event.tiddlerTitle;
    if (!title) return;
    const entry = $tw.wiki.getTiddler(title);
    if (!entry || !isMarkdown(entry)) return;
    const { md2tid } = $tw.modules.execute('$:/plugins/linonetwo/markdown-transformer/md-to-tid.js', '') as typeof import('md-to-tid');
    const text = md2tid(entry.getFieldString('text'));
    $tw.wiki.addTiddler(new $tw.Tiddler(entry, { text, type: 'text/vnd.tiddlywiki' }, $tw.wiki.getModificationFields()));
    return false;
  });
};
