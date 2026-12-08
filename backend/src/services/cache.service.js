const {getRedis}=require('../config/redis');
async function get(key){try{const r=getRedis();if(!r)return null;return await r.get(key);}catch{return null;}}
async function set(key,value,seconds=300){try{const r=getRedis();if(r)await r.set(key,value,'EX',seconds);}catch(err){console.warn('Cache write skipped:',err.message);}}
async function delPattern(pattern){try{const r=getRedis();if(!r)return;let cursor='0';do{const [next,keys]=await r.scan(cursor,'MATCH',pattern,'COUNT',100);cursor=next;if(keys.length)await r.del(...keys);}while(cursor!=='0');}catch(err){console.warn('Cache invalidation skipped:',err.message);}}
module.exports={get,set,delPattern};
