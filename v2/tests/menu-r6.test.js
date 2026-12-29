import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>readFileSync(new URL('../'+p,import.meta.url));
test('R6 menu uses the exact approved six-frame artwork and retains native hit targets',()=>{
 const hash=b=>createHash('sha256').update(b).digest('hex');
 const source=read('src/art/menu/menu-r6.png');
 assert.equal(hash(source),hash(read('design/drafts/I4.1c/menu-r6-proposal.png')));
 assert.equal(source.readUInt32BE(16),1672);
 assert.equal(source.readUInt32BE(20),941);
 const html=read('index.html').toString();
 const targets=[...html.matchAll(/<button class="menu-hit" data-menu="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(targets,['continue','new','heroes','map','settings','guide']);
 assert.match(read('src/main-menu.js').toString(),/import menuArt from '\.\/art\/menu\/menu-r6\.png'/);
 assert.doesNotMatch(read('src/main-menu.css').toString(),/\.menu-extra/);
});
