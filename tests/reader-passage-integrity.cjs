'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
const chapterSource=fs.readFileSync('reader/chapters.js','utf8'),prefaceSource=fs.readFileSync('reader/preface.js','utf8');
const dataDom=new JSDOM('',{runScripts:'outside-only'});dataDom.window.eval(chapterSource);dataDom.window.eval(prefaceSource);
const entries=[...dataDom.window.READER_DATA.chapters,dataDom.window.READER_PREFACE];
function textOf(html){const dom=new JSDOM('<div id="x">'+html+'</div>');const text=dom.window.document.getElementById('x').textContent;dom.window.close();return text.replace(/\s+/g,' ').trim();}
for(const entry of entries){
  const route=entry.number?`chapter-${entry.number}`:'preface';
  const file=`dist/reader/${route}/index.html`;
  assert(fs.existsSync(file),'static Reader route exists: '+route);
  const doc=new JSDOM(fs.readFileSync(file,'utf8')).window.document;
  const paragraphs=[...doc.querySelectorAll('#chapter-prose > p')];
  assert.equal(paragraphs.length,entry.paragraphs.length,route+' retains its complete prose');
  entry.paragraphs.forEach((source,index)=>{
    const rendered=paragraphs[index];
    assert.equal(rendered.id,'passage-'+(index+1),route+' passage anchor order');
    assert.equal(rendered.textContent.replace(/\s+/g,' ').trim(),textOf(source.html),route+' prose remains byte-faithful in visible text at paragraph '+(index+1));
    assert.equal(rendered.classList.contains('scene-break'),!!source.scene,route+' scene-break formatting unchanged');
    assert.equal(rendered.classList.contains('prose-poem'),!!source.poem,route+' poem formatting unchanged');
  });
  doc.defaultView.close();
}
dataDom.window.close();
console.log('PASS: every static Reader chapter and the preface preserve all source paragraphs, order and scene/poem formatting after passage anchors');
