import test from 'node:test';
import assert from 'node:assert/strict';
import {createProtocol} from '../src/protocol.mjs';
import * as analysis from '../vendor/core.mjs';
import {readFileSync} from 'node:fs';
const snapshot=JSON.parse(readFileSync(new URL('../examples/snapshot.json',import.meta.url),'utf8'));
test('initializes and lists tools',()=>{const h=createProtocol(analysis);assert.equal(h({jsonrpc:'2.0',id:1,method:'initialize'}).result.protocolVersion,'2025-03-26');assert.equal(h({jsonrpc:'2.0',id:2,method:'tools/list'}).result.tools.length,3);assert.equal(h({jsonrpc:'2.0',method:'notifications/initialized'}),null)});
test('normalizes fixture',()=>{const h=createProtocol(analysis);h({jsonrpc:'2.0',id:1,method:'initialize'});const r=h({jsonrpc:'2.0',id:2,method:'tools/call',params:{name:'inspect_snapshot',arguments:{snapshot}}});assert.equal(JSON.parse(r.result.content[0].text).edges.length,1)});
