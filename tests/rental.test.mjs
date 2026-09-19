import test from 'node:test';
import assert from 'node:assert/strict';
import {quote} from '../lib/rental.ts';
test('specified package pricing stays in paise',()=>{assert.equal(quote('ktm',0,6*3600000).amount,40000);assert.equal(quote('scooty',0,24*3600000).amount,70000);assert.equal(quote('elantra',0,24*3600000).amount,250000);});
test('invalid vehicle and durations rejected',()=>{for(const [v,h] of [['missing',6],['ktm',5],['ktm',7],['elantra',6],['ktm',721]])assert.throws(()=>quote(v,0,h*3600000));});
test('provisional multi-day pricing does not charge above full-day package',()=>{assert.equal(quote('ktm',0,12*3600000).amount,70000);assert.equal(quote('ktm',0,30*3600000).amount,110000);});
