export function createProtocol(analysis){
 let initialized=false;
 const tools=[{name:'inspect_snapshot',description:'Validate and normalize a caller-supplied dependency snapshot.',inputSchema:{type:'object',properties:{snapshot:{type:'object'}},required:['snapshot'],additionalProperties:false}},{name:'reverse_impact',description:'Analyze reverse dependencies in a local snapshot.',inputSchema:{type:'object',properties:{snapshot:{type:'object'},target:{type:'string'},maxDepth:{type:'integer',minimum:0,maximum:32}},required:['snapshot','target'],additionalProperties:false}},{name:'diff_snapshots',description:'Compare two caller-supplied snapshots.',inputSchema:{type:'object',properties:{before:{type:'object'},after:{type:'object'}},required:['before','after'],additionalProperties:false}}];
 return function handle(msg){
 const id=msg?.id??null, response=result=>({jsonrpc:'2.0',id,result}), error=(code,message)=>({jsonrpc:'2.0',id,error:{code,message}});
 if(!msg||msg.jsonrpc!=='2.0'||typeof msg.method!=='string')return error(-32600,'Invalid request');
 if(!Object.hasOwn(msg,'id'))return null;
 if(msg.method==='initialize'){initialized=true;return response({protocolVersion:'2025-03-26',capabilities:{tools:{}},serverInfo:{name:'manche-mcp',version:'0.1.0'}})}
 if(msg.method==='ping')return response({});
 if(!initialized)return error(-32002,'Initialize first');
 if(msg.method==='tools/list')return response({tools});
 if(msg.method!=='tools/call')return error(-32601,'Method not found');
 const name=msg.params?.name,args=msg.params?.arguments??{};if(!tools.some(t=>t.name===name))return error(-32602,'Unknown tool');
 try{const output=name==='inspect_snapshot'?analysis.normalizeSnapshot(args.snapshot):name==='reverse_impact'?analysis.reverseImpact(args.snapshot,args.target,{maxDepth:args.maxDepth??3}):analysis.diffSnapshots(args.before,args.after);return response({content:[{type:'text',text:JSON.stringify(output)}]})}catch(e){return response({isError:true,content:[{type:'text',text:String(e.message??e)}]})}
 };
}
