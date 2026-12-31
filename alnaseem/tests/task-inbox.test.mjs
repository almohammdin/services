import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {route} from '../assistant-routes.js';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const window={};
for(const file of ['task-writer.js','task-chat.js'])runInNewContext(read(file),{window});
const {inboxItems}=window.NaseemTaskChat;
const note=Object.freeze({id:'n1',text:'مراجعة موقع الري',author:'المشرف',attachments:[{name:'file.jpg'}],iso:'2027-01-02T07:00:00Z'});
const task=Object.freeze({id:'t1',kind:'teamTask',work:note.text,owner:'مسؤول',updated:'2027-01-01T03:00:00Z',due:'2027-01-02',state:'open'});
test('notes without assignments stay out of overdue work even if their text matches a task',()=>{
 const inbox=inboxItems([task],[note]);
 assert.equal(inbox.length,2);
 assert.equal(inbox[0].state,'note');
 assert.equal(inbox[0].source,note);
 assert.equal(inbox[0].owner,undefined);
 assert.equal(inbox[1],task);
 const w=window.NaseemTaskWriter;
 assert.equal(w.digest(inbox,'2027-01-04'),w.digest([task],'2027-01-04'));
});
test('a linked task replaces the note row, keeping its original id and history',()=>{
 const assigned={...task,kind:'developmentTask',id:'t2',note:note.id,work:'جدولة الإصلاح',updated:'2027-01-03T00:00:00Z',messages:[{text:'بدأ الإصلاح'}]};
 const inbox=inboxItems([assigned,task],[note]);
 assert.equal(inbox.length,2);
 assert.equal(inbox[0],assigned);
 assert.equal(inbox[0].messages.length,1);
 assert.equal(note.attachments[0].name,'file.jpg');
 assert.equal(inboxItems([assigned],[])[0],assigned);
});
test('the shared dashboard entry leads to both actions and preserves review access',()=>{
 const app=read('app.js'),header=app.slice(app.indexOf('function installAccount('),app.indexOf('function guideReferences('));
 assert.match(header,/id="tasksBtn"/);
 assert.doesNotMatch(header,/id="feedbackBtn"/);
 assert.match(app,/id="reviewFeedback"/);
 for(const entry of ['tasks','feedback'])assert.equal(route(entry).steps[0].selector,'#tasksBtn');
 assert.equal(route('feedback').steps[1].selector,'#feedbackBtn');
 assert.match(read('task-chat.js'),/id="feedbackBtn" data-act="note"/);
});
test('a removed assignment leaves the standalone note visible and never appears in a digest',()=>{
 const removed={kind:'deletedTask',id:'t1',rev:4,note:note.id,updated:'2027-01-04T00:00:00Z'};
 const display=inboxItems([removed],[note]);
 assert.equal(display.length,1);
 assert.equal(display[0].source,note);
 assert.equal(display[0].state,'note');
 assert.equal(window.NaseemTaskWriter.digest(display,'2027-01-04'),window.NaseemTaskWriter.digest([],'2027-01-04'));
});
