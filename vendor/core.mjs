export function normalizeSnapshot(input) {
 if(!input||!Number.isSafeInteger(input.chainId)||input.chainId<=0||!Number.isSafeInteger(input.blockNumber)||input.blockNumber<0||!/^0x[0-9a-f]{64}$/i.test(input.blockHash??'')||!Array.isArray(input.edges))throw new TypeError('Invalid snapshot provenance');
 const addr=v=>{if(typeof v!=='string'||!/^0x[0-9a-f]{40}$/i.test(v))throw new TypeError('Invalid address');return v.toLowerCase()};
 const map=new Map();
 for(const raw of input.edges){
 if(!['call','delegatecall','proxy','reference'].includes(raw.kind)||!['observed','inferred'].includes(raw.confidence)||!Array.isArray(raw.evidence)||raw.evidence.some(x=>typeof x!=='string'||!x.trim())||(raw.confidence==='observed'&&!raw.evidence.length))throw new TypeError('Invalid dependency evidence');
 const e={from:addr(raw.from),to:addr(raw.to),kind:raw.kind,confidence:raw.confidence,evidence:[...new Set(raw.evidence)].sort()};
 const k=[e.from,e.to,e.kind,e.confidence].join(':');if(map.has(k))e.evidence=[...new Set([...map.get(k).evidence,...e.evidence])].sort();map.set(k,e);
 }
 return {chainId:input.chainId,blockNumber:input.blockNumber,blockHash:input.blockHash.toLowerCase(),edges:[...map.keys()].sort().map(k=>map.get(k))};
}

export function reverseImpact(input,target,{maxDepth=3,includeInferred=false}={}){
 const s=normalizeSnapshot(input);if(typeof target!=='string'||!/^0x[0-9a-f]{40}$/i.test(target))throw new TypeError('Invalid target');if(!Number.isInteger(maxDepth)||maxDepth<0||maxDepth>32||typeof includeInferred!=='boolean')throw new RangeError('Invalid traversal options');
 target=target.toLowerCase();const incoming=new Map();for(const e of s.edges){if(!includeInferred&&e.confidence==='inferred')continue;if(!incoming.has(e.to))incoming.set(e.to,[]);incoming.get(e.to).push(e.from)}
 const q=[{address:target,depth:0}],seen=new Set([target]);for(let i=0;i<q.length;i++){const v=q[i];if(v.depth>=maxDepth)continue;for(const a of incoming.get(v.address)??[]){if(seen.has(a))continue;seen.add(a);q.push({address:a,depth:v.depth+1})}}
 return {chainId:s.chainId,blockNumber:s.blockNumber,blockHash:s.blockHash,target,includeInferred,affected:q.slice(1),truncated:q.some(v=>v.depth===maxDepth&&(incoming.get(v.address)??[]).some(a=>!seen.has(a)))};
}

export function diffSnapshots(before,after){
 before=normalizeSnapshot(before);after=normalizeSnapshot(after);if(before.chainId!==after.chainId||before.blockNumber>after.blockNumber||(before.blockNumber===after.blockNumber&&before.blockHash!==after.blockHash))throw new RangeError('Incompatible snapshots');
 const key=e=>[e.from,e.to,e.kind,e.confidence].join(':');const a=new Map(before.edges.map(e=>[key(e),e])),b=new Map(after.edges.map(e=>[key(e),e]));
 return {chainId:before.chainId,before:{blockNumber:before.blockNumber,blockHash:before.blockHash},after:{blockNumber:after.blockNumber,blockHash:after.blockHash},added:after.edges.filter(e=>!a.has(key(e))),removed:before.edges.filter(e=>!b.has(key(e))),evidenceChanged:after.edges.filter(e=>a.has(key(e))&&JSON.stringify(e.evidence)!==JSON.stringify(a.get(key(e)).evidence)).map(e=>({before:a.get(key(e)),after:e}))};
}
