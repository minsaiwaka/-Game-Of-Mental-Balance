'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'dist/app.js'),'utf8');
const start=source.indexOf(" for(const[id,kind]of[['dossier-detail'");
const end=source.indexOf(" $('#checklist').onchange",start);
assert.ok(start>=0&&end>start,'Find the actual document click registrations');
class Element {
 constructor(tag,id='',parent=null){this.tagName=tag;this.id=id;this.parentElement=parent;this.listeners={};}
 addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}
 closest(selector){const options=selector.split(',');for(let n=this;n;n=n.parentElement)if(options.some(s=>s[0]==='#'?n.id===s.slice(1):n.tagName.toLowerCase()===s))return n;return null;}
 click(){const event={target:this};for(let n=this;n;n=n.parentElement){n.onclick?.(event);for(const fn of n.listeners.click||[])fn(event);}}
}
const dossier=new Element('ARTICLE','dossier'),paper=new Element('ARTICLE','prescription'),checklist=new Element('DIV','checklist',paper);
const nodes={'#dossier':dossier,'#prescription':paper,'#dossier-detail':new Element('BUTTON','dossier-detail',dossier),'#prescription-detail':new Element('BUTTON','prescription-detail',paper),'#patient-inquiry':new Element('BUTTON','patient-inquiry',dossier)};
let opened=[];vm.runInNewContext(source.slice(start,end),{$:s=>nodes[s],documentDetails:kind=>opened.push(kind),inquiry:()=>opened.push('inquiry')});
for(const id of ['identity','history','order']){
 const label=new Element('LABEL',id,checklist),input=new Element('INPUT','',label),text=new Element('SPAN','',label),nested=new Element('B','',text);
 for(const target of [input,text,nested,label])target.click();
}
checklist.click(); // Includes grid gaps and outer padding, the reported accidental zoom.
assert.deepEqual(opened,[],'Checklist clicks must never open the document');
for(const target of [
 new Element('DIV','signature',paper),new Element('DIV','scroll-body',paper),
 new Element('CANVAS','portrait',dossier),new Element('DD','patient-illness',dossier),
 new Element('H2','paper-heading',dossier),paper,dossier
])target.click();
assert.deepEqual(opened,[],'Paper, portrait, headings, contents and empty areas must not open a dialog');
nodes['#prescription-detail'].click();nodes['#dossier-detail'].click();nodes['#patient-inquiry'].click();
assert.deepEqual(opened,['prescription','dossier','inquiry'],'Only the top button actions open their respective dialogs once');
console.log('PASS actual document click handlers: inputs and paper remain inert for zoom; each top detail or inquiry button opens exactly once.');
