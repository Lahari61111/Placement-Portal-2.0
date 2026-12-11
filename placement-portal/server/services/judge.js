// Judge0-compatible API. Never execute untrusted code in this Node process.
const languageIds={python:71,javascript:63,java:62,cpp:54};
export function judgeAvailable(){return Boolean(process.env.JUDGE0_URL && process.env.JUDGE0_API_KEY);}
export async function evaluate(code,language,tests){
  if(!judgeAvailable())throw Object.assign(new Error('Code execution is not configured. Set JUDGE0_URL and JUDGE0_API_KEY for a secure judge.'),{status:503});
  if(!languageIds[language])throw Object.assign(new Error('Unsupported language'),{status:400});
  const base=process.env.JUDGE0_URL.replace(/\/$/,'');
  if(!base.startsWith('https://'))throw Object.assign(new Error('Judge service must use HTTPS'),{status:503});
  const headers={'Content-Type':'application/json','X-Auth-Token':process.env.JUDGE0_API_KEY};
  const results=[];
  for(const test of tests){
    const create=await fetch(`${base}/submissions?base64_encoded=false&wait=false`,{method:'POST',headers,body:JSON.stringify({source_code:code,language_id:languageIds[language],stdin:test.input||'',cpu_time_limit:2,wall_time_limit:5,memory_limit:128000}),signal:AbortSignal.timeout(12000)});
    if(!create.ok)throw Object.assign(new Error('Judge service rejected submission'),{status:502});
    const {token}=await create.json();if(!token)throw Object.assign(new Error('Judge did not return a token'),{status:502});
    let result;
    for(let i=0;i<12;i++){
      await new Promise(r=>setTimeout(r,900));
      const check=await fetch(`${base}/submissions/${encodeURIComponent(token)}?base64_encoded=false`,{headers,signal:AbortSignal.timeout(12000)});
      if(!check.ok)throw Object.assign(new Error('Judge result unavailable'),{status:502});
      result=await check.json();if(result.status?.id>2)break;
    }
    if(!result || result.status?.id<=2)throw Object.assign(new Error('Judge timed out'),{status:502});
    const normalized=s=>String(s||'').replace(/\r\n/g,'\n').trimEnd();
    results.push({passed:result.status?.id===3&&normalized(result.stdout)===normalized(test.output),status:result.status?.description||'Unknown'});
  }
  return results;
}
