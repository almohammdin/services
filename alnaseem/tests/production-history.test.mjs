import {test} from 'node:test';
import assert from 'node:assert/strict';
import {header,parseHistory,mergeHistory} from '../market/history.js';
import {forecast} from '../production-model.js';
import {area,areaUnit} from '../count/units.js';

const key = x=>JSON.stringify([x.name,x.pot,x.diameter,x.height]);
const canonical = x=>area(x) ? {name:x.name,pot:areaUnit,area:true,diameter:'',height:''} :
  {...x,pot:/^\d+$/.test(x.pot)?'مركن '+x.pot:x.pot};
const today='2026-12-31';
const sidr={name:'سدر',pot:'مركن 35',diameter:'1.5',height:'100'};
const large={...sidr,diameter:'2'};
const turf={name:'إنجيلة',pot:areaUnit};
const opts={today,key,area,canonical,catalog:[sidr,large,turf]};
const parse = (s,extras={})=>parseHistory(s,{...opts,...extras});
const sale = today+',سدر,35,1.5,100,50,3';

test('template and Arabic numbers produce deterministic movements, including returns and turf area',()=>{
  assert.equal(header,'التاريخ,الصنف,الوعاء,السمك,الطول,المباع,المرتجع');
  const raw='\ufeff'+header+'\r\n'+[
    '٢٠٢٦-١٢-٣١,"سدر",٣٥,١٫٥,١٠٠,۵۰,٣',
    '2026-12-30,سدر,مركن 35,1.5,100,0,1',
    '2026-12-30,إنجيلة,م²,,,٣٫٥٢٣٤,٠٫٢',
    '2026-12-31,سدر,35,2,100,20,'
  ].join('\r\n');
  const rows=parse(raw);
  assert.deepEqual(rows.map(x=>[x.type,x.qty]),[['sale',50],['return',3],['return',1],['sale',3.5234],['return',.2],['sale',20]]);
  assert.deepEqual(rows[0].item,sidr);
  assert.equal(rows[0].date,today);
  assert.equal(new Set(rows.map(x=>x.id)).size,rows.length);
  assert.deepEqual(parse(raw),rows);
  const results=forecast({...opts,moves:rows});
  assert.deepEqual(results.map(x=>x.target),[46,20,3.3234]);
});

test('spreadsheet paste, optional header, blank returns, quoted names and escaped quotes',()=>{
  const data='2026-12-31\tسدر\t35\t1.5\t100\t123\t';
  const [a]=parse(header.replaceAll(',','\t')+'\n'+data);
  assert.equal(a.qty,123);
  assert.deepEqual(parse(data.trimEnd()),[a]);
  const [b]=parse('2026-12-31,"سدر, ""بري""",35,1.5,100,55,',{catalog:[{...sidr,name:'سدر, "بري"'}]});
  assert.equal(b.item.name,'سدر, "بري"');
});

test('reject wrong headers, ambiguous dates, unknown SKUs, negatives and malformed quantities with the correct line',()=>{
  const bad=[
    '2027-01-01,سدر,35,1.5,100,50,3',
    '2026-02-29,سدر,35,1.5,100,50,3',
    '01/02/26,سدر,35,1.5,100,50,3',
    '2026-12-30,سدر,35,1.5,100,2.5,',
    '2026-12-30,سدر,35,1.5,100,5,-2',
    '2026-12-30,سدر,35,1.5,100,5e2,',
    '2026-12-30,سدر,35,1.5,100,-1,',
    '2026-12-30,سدر,35,1.5,100,10000000000,',
    '2026-12-30,سدر,35,1.5,100,=A5,',
    '2026-12-30,سدر,35,1.5,100,,4',
    '2026-12-30,سدر,35,1.5,90,12,',
    '2026-12-30,سدر,35,1.5,100,5,1,3',
    '2026-12-30,إنجيلة,م²,,,1.12345,',
    '2026-12-30,إنجيلة,م²,3,,1,',
    '2026-12-30,"سدر,35,1.5,100,1,',
    '2026-12-30,"سدر"x,35,1.5,100,1,',
    '2026-12-30,,35,1.5,100,12,',
    '2026-12-30,سدر,35',
    '2026-12-30,سرح,35,1.5,100,5,',
    '2026-12-31,سدر,مركن 35,1.5,100,27,'
  ];
  for(const row of bad) assert.throws(()=>parse([header,sale,'',row].join('\n')),/السطر 4/,row);
  assert.throws(()=>parse(header.replace('السمك','الموقع')+'\n'+sale),/السطر 1/);
  assert.throws(()=>parse(header),/السطر 1/);
  assert.throws(()=>parse(sale.replace('سدر','سرح'),{key:()=>0}),/السطر 1/);
});

test('maximum row count is enforced without counting the header',()=>{
  const rows=Array.from({length:3001},(_,i)=>new Date(Date.parse(today)-86400000*i).toISOString().slice(0,10)+sale.slice(10));
  assert.equal(parse([header,...rows.slice(0,3000)].join('\n')).length,6000);
  assert.throws(()=>parse([header,...rows].join('\n')),/السطر 3002/);
});

test('saved movements supersede both historical lines only for the same date and exact grade',()=>{
  const imported=parse([sale,sale.replace('1.5','2'),sale.replace('31','25')].join('\n'));
  const moves=[{item:sidr,type:'sale',qty:99,date:today,id:'a'},{item:sidr,type:'return',qty:1,date:today,id:'b'}];
  const result=mergeHistory(moves,imported,key);
  assert.equal(result.ignored,2);
  assert.equal(result.moves.length,6);
  assert.equal(moves.length,2);
  assert.equal(imported.length,6);
  assert.deepEqual(forecast({...opts,moves:result.moves}).map(x=>x.target),[145,47]);
  const repeated=mergeHistory(result.moves,imported,key);
  assert.equal(repeated.ignored,6);
  assert.deepEqual(repeated.moves,result.moves);
  assert.equal(mergeHistory([],imported.concat(imported),key).ignored,6);
});

test('pending, void, internal, trial and non-sales records do not override daily sales',()=>{
  const imported=parse(sale);
  for (const patch of [{pending:true},{trial:true},{void:true},{internal:true},{type:'transfer'},{type:'count'},{qty:0}]) {
    const actual={date:today,item:sidr,type:'sale',qty:17,...patch};
    const result=mergeHistory([actual],imported,key);
    assert.equal(result.ignored,0);
    assert.equal(forecast({...opts,moves:result.moves})[0].net,47);
  }
});
