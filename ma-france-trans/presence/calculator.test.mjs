import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,parseAmount,calculate} from './calculator.mjs';

test('reference case measures the incremental margin, not the full return journey',()=>{
  assert.deepEqual(calculate(defaults),{valid:true,monthly:1500,margin:3000,breakEven:1,net:7500});
});
test('no loads still incurs the subscription and operating costs',()=>{
  assert.equal(calculate({...defaults,loads:0}).net,-1500);
});
test('break-even rounds upwards when a whole second load is needed',()=>{
  const result=calculate({...defaults,subscription:3001,operations:0});
  assert.equal(result.breakEven,2);
  assert.ok(calculate({...defaults,subscription:3001,operations:0,loads:1}).net<0);
  assert.ok(calculate({...defaults,subscription:3001,operations:0,loads:2}).net>=0);
});
test('zero or negative margin cannot cover positive fixed costs',()=>{
  for(const revenue of [5000,4000]){
    const result=calculate({...defaults,revenue});
    assert.equal(result.breakEven,null);
    assert.ok(result.net<0);
  }
});
test('no subscription cost has a zero-load break-even',()=>{
  assert.equal(calculate({...defaults,subscription:0,operations:0}).breakEven,0);
});
test('centime rounding avoids floating-point false break-even loads',()=>{
  const result=calculate({subscription:0.1,operations:0.2,revenue:0.3,incremental:0.2,loads:3});
  assert.equal(result.breakEven,3);
  assert.equal(result.net,0);
});
test('empty, non-numeric, negative, fractional loads and out-of-range values are rejected',()=>{
  for(const bad of [NaN,Infinity,-1,1e10])assert.equal(calculate({...defaults,revenue:bad}).valid,false);
  assert.equal(calculate({...defaults,loads:1.2}).valid,false);
  for(const raw of ['', 'hello', '-20'])assert.ok(Number.isNaN(parseAmount(raw)));
});
test('grouped English and Arabic digits parse without a locale-dependent result',()=>{
  assert.equal(parseAmount('1,500.25'),1500.25);
  assert.equal(parseAmount('١٬٥٠٠٫٢٥'),1500.25);
  assert.equal(parseAmount('1 500'),1500);
});
