import test from 'node:test';
import assert from 'node:assert/strict';
import {databaseOptions} from '../server/database.mjs';
test('provider SSL parameters cannot disable certificate verification',()=>{const config=databaseOptions('postgresql://test:password@ep-test.neon.tech/neondb?sslmode=require&channel_binding=require');assert.equal(config.ssl.rejectUnauthorized,true);assert.equal(new URL(config.connectionString).searchParams.has('sslmode'),false);assert.equal(new URL(config.connectionString).searchParams.get('channel_binding'),'require')});
test('TLS cannot be disabled for a hosted database',()=>{assert.throws(()=>databaseOptions('postgresql://test:password@ep-test.neon.tech/neondb',{local:true}));assert.equal(databaseOptions('postgresql://test:password@localhost/localtest',{local:true}).ssl,false)});
