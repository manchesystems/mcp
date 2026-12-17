import {createInterface} from 'node:readline';
import {createProtocol} from './protocol.mjs';
import * as analysis from '../vendor/core.mjs';
const handle=createProtocol(analysis);
for await (const line of createInterface({input:process.stdin,crlfDelay:Infinity})) { if(!line.trim())continue; let output; try { output=handle(JSON.parse(line)); } catch { output={jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}}; } if(output!==null)process.stdout.write(JSON.stringify(output)+'\n'); }
