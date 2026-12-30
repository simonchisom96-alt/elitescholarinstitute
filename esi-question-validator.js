/* ESI question publication gate.
 * Local schema checks + independent AI solve. Invalid items receive one repair attempt,
 * followed by a fresh independent audit. Unverified items never enter a quiz.
 */
(function(){
  'use strict';
  const clean=v=>String(v==null?'':v).replace(/\s+/g,' ').trim();
  function structural(q){
    if(!q||typeof q!=='object')return 'not an object';
    if(!clean(q.q)||clean(q.q).length<18)return 'question stem is missing or incomplete';
    if(!Array.isArray(q.options)||q.options.length!==4)return 'exactly four options are required';
    const opts=q.options.map(clean);
    if(opts.some(x=>!x||x.length>300))return 'an option is empty or too long';
    if(new Set(opts.map(x=>x.toLocaleLowerCase())).size!==4)return 'duplicate options';
    if(!Number.isInteger(q.answer)||q.answer<0||q.answer>3)return 'answer index must be an integer from 0 to 3';
    if(!clean(q.explanation)||clean(q.explanation).length<35)return 'explanation is missing or too short';
    const selected=opts[q.answer].replace(/[.!?]+$/,'').toLocaleLowerCase();
    const explanation=clean(q.explanation).toLocaleLowerCase();
    // Legacy items vary in explanation lead-in. The independent reviewer, not a
    // rigid phrase template, decides whether the reasoning genuinely proves the key.
    if(selected.length>=3&&!explanation.includes(selected))return 'explanation does not identify the selected option';
    return null;
  }
  function responseText(response){
    if(typeof response==='string')return response;
    const candidates=[
      response&&response.message&&response.message.content,
      response&&response.content,
      response&&response.text,
      response&&response.choices&&response.choices[0]&&response.choices[0].message&&response.choices[0].message.content
    ];
    for(const value of candidates){
      if(typeof value==='string'&&value.trim())return value;
      if(Array.isArray(value)){
        const joined=value.map(part=>typeof part==='string'?part:(part&&part.text)||'').join('');
        if(joined.trim())return joined;
      }
    }
    return '';
  }
  function parsePayload(raw,kind){
    raw=String(raw||'').replace(/```(?:json)?/gi,'').trim();
    const open=kind==='array'?'[':'{',close=kind==='array'?']':'}';
    const a=raw.indexOf(open),b=raw.lastIndexOf(close);
    if(a<0||b<=a)throw new Error('Question reviewer returned unreadable JSON.');
    return JSON.parse(raw.slice(a,b+1));
  }
  function retryable(error){
    const message=String(error&&((error.message||error.error)||error)||'').toLowerCase();
    const code=String(error&&error.code||'').toLowerCase();
    return /token|expired|auth|unauthori[sz]ed|401|429|rate.?limit|network|fetch|timeout|temporar|unavailable|connection|service.?busy|json|unreadable|incomplete|reviewer|review|repair/.test(message+' '+code);
  }
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  let authRecoveryPromise=null;
  async function recoverExpiredSession(){
    const ui=window.puter&&window.puter.ui;
    if(!ui||typeof ui.authenticateWithPuter!=='function')return false;
    if(!authRecoveryPromise){
      authRecoveryPromise=Promise.resolve()
        .then(()=>ui.authenticateWithPuter())
        .then(()=>true)
        .catch(()=>false)
        .finally(()=>{authRecoveryPromise=null;});
    }
    return await authRecoveryPromise;
  }
  function isAuthFailure(value){
    const message=String(value&&((value.message||value.msg||value.error)||value)||'').toLowerCase();
    const code=String(value&&value.code||'').toLowerCase();
    return /token[\s_-]*(expired|invalid)|expired[\s_-]*token|invalid[\s_-]*token|unauthori[\s_-]*zed|\b401\b|authentication[\s_-]*failed|auth_required|auth_failed/.test(message+' '+code);
  }
  function responseFailureText(response){
    if(typeof response==='string')return response;
    const parts=[response&&response.error,response&&response.message,response&&response.code,response&&response.status,response&&response.statusText];
    return parts.map(value=>{
      if(typeof value==='string')return value;
      if(value&&typeof value==='object')return [value.message,value.msg,value.error,value.code].filter(x=>typeof x==='string').join(' ');
      return '';
    }).join(' ');
  }
  function isRetryableError(error){return !!(error&&error.code==='ESI_RETRYABLE_AI')||retryable(error);}
  async function chatWithRetry(prompt,options){
    if(!window.puter||!window.puter.ai||typeof window.puter.ai.chat!=='function')
      throw new Error('The question service is temporarily unavailable.');
    let wasRetryable=false;
    let authRecoveryUsed=false;
    for(let attempt=0;attempt<4;attempt++){
      try{
        const response=await window.puter.ai.chat(prompt,options||{model:'gpt-4o-mini'});
        const failure=responseFailureText(response)+' '+responseText(response);
        if(isAuthFailure(failure)){
          if(!authRecoveryUsed){
            authRecoveryUsed=true;
            if(await recoverExpiredSession())continue;
          }
          const authError=new Error('The question service could not refresh its session automatically.');
          authError.code='ESI_RETRYABLE_AI';
          throw authError;
        }
        return response;
      }catch(error){
        if(isAuthFailure(error)&&!authRecoveryUsed){
          authRecoveryUsed=true;
          if(await recoverExpiredSession())continue;
        }
        wasRetryable=isRetryableError(error);
        if(!wasRetryable||attempt===3)break;
        console.warn('[QuestionGate] Temporary AI request issue; retrying automatically.',attempt+1);
        await wait([250,500,800][attempt]||800);
      }
    }
    const finalError=new Error('The question service could not complete the request automatically. No unverified questions were published.');
    finalError.code=wasRetryable?'ESI_RETRYABLE_AI':'ESI_AI_FAILED';
    throw finalError;
  }
  async function ai(prompt,kind){
    let lastError;
    for(let attempt=0;attempt<2;attempt++){
      try{
        const response=await chatWithRetry(prompt,{model:'gpt-4o-mini'});
        return parsePayload(responseText(response),kind);
      }catch(error){
        lastError=error;
        if(attempt===1 || !/json|unreadable|incomplete|temporar|service/i.test(String(error&&error.message||'')))break;
        await wait(350);
      }
    }
    throw lastError||new Error('Question review could not be completed.');
  }
  async function reviewBatch(items,context){
    if(!items.length)return {valid:[],rejected:[]};
    const prompt=[
      'You are an independent examination-question auditor. You did NOT write these questions.',
      'Solve every item from its stem without trusting the supplied answer index or explanation.',
      'For calculations verify formula, substitution, arithmetic, units, precision and exact result.',
      'For Mathematics, independently recompute the exact result and substitute candidate roots or solutions back into the original expression; reject any key whose option does not exactly match the verified result.',
      'Evaluate all four options individually; exactly one must match the independently derived answer.',
      'For conceptual questions verify the underlying subject fact and one unambiguous answer.',
      'Independently classify each question as calculation, reasoning, standard or theory. Verify esiKind and esiDepth accurately describe the actual stem; reject a mislabeled item. Calculation requires a numerical result computed from supplied values. Reasoning requires inference or multi-step application, not simple recall. Keep critical-thinking and very-challenging items genuinely demanding but concise.',
      'Reject incomplete, ambiguous, unsupported, factually questionable, duplicate, inconsistent or unverifiable items.',
      'Return ONLY JSON: {"results":[{"i":0,"pass":true,"reason":"brief reason"}]}.',
      'Include exactly one result for every index. Missing, malformed or uncertain verdicts are failures.',
      'Context: '+clean(context),
      'Items: '+JSON.stringify(items.map((q,i)=>({i,subject:q.subject||'',topic:q.topic||'',esiKind:q.esiKind||'',esiDepth:q.esiDepth||'',q:q.q,options:q.options,answer:q.answer,explanation:q.explanation})))
    ].join('\n');
    const parsed=await ai(prompt,'object');
    if(!parsed||!Array.isArray(parsed.results))throw new Error('Independent question review was incomplete.');
    const seenIndices=new Set();
    const malformed=parsed.results.length!==items.length || parsed.results.some(r=>{
      const index=r&&Number(r.i);
      if(!r || !Number.isInteger(index) || index<0 || index>=items.length ||
         typeof r.pass!=='boolean' || seenIndices.has(index)) return true;
      seenIndices.add(index);
      return false;
    }) || seenIndices.size!==items.length;
    const byIndex=new Map(parsed.results.map(r=>[Number(r.i),r]));
    const valid=[],rejected=[];
    items.forEach((q,i)=>{
      const verdict=byIndex.get(i);
      if(!malformed && verdict && verdict.pass===true)valid.push(q);
      else rejected.push({question:q,reason:malformed?'Reviewer returned missing, duplicate or malformed verdicts':verdict&&verdict.reason||'No independent approval'});
    });
    return {valid,rejected};
  }
  async function repairBatch(rejected,context){
    if(!rejected.length)return [];
    const prompt=[
      'You are an expert examination-question editor. Repair each failed item; do not merely change its answer index.',
      'Independently solve the question first. Ensure exactly one of four options matches the correct result.',
      'If the original stem is ambiguous or lacks data, replace it with a complete self-contained question.',
      'For calculations, verify formula, arithmetic, units and precision. Make the explanation prove the exact selected option.',
      'Preserve subject, topic, esiKind and esiDepth. If style metadata is missing or incorrect, repair the item to match its assigned style. Do not reuse the original flawed key if it is wrong.',
      'Return ONLY a JSON array with exactly one complete object per input item.',
      'Schema: {"subject":"...","topic":"...","esiKind":"calculation|reasoning|standard|theory","esiDepth":"standard|critical|above_average|very_challenging","q":"...","options":["...","...","...","..."],"answer":0,"explanation":"..."}',
      'The answer is a zero-based integer 0-3. No markdown or extra text.',
      'Context: '+clean(context),
      'Failed items: '+JSON.stringify(rejected.map((x,i)=>({i,reason:x.reason,question:x.question})))
    ].join('\n');
    const parsed=await ai(prompt,'array');
    if(!Array.isArray(parsed))throw new Error('Question repair returned an invalid array.');
    return parsed;
  }
  async function validateBatch(items,context){
    const input=Array.isArray(items)?items:[];
    const valid=[], rejected=[];
    let pending=[];
    input.forEach(q=>{
      const reason=structural(q);
      if(reason)pending.push({question:q,reason});
      else pending.push({question:q,reason:null});
    });
    let candidates=pending.filter(x=>!x.reason).map(x=>x.question);
    pending=pending.filter(x=>x.reason);
    // Keep passing questions; only rejected items are repaired and re-audited.
    // Review independent batches concurrently (two at a time). This removes
    // the long serial wait for larger multiplayer matches while keeping every
    // question behind the same independent solve-and-option audit.
    const reviewTasks=[];
    for(let i=0;i<candidates.length;i+=8){
      reviewTasks.push(candidates.slice(i,i+8));
    }
    for(let i=0;i<reviewTasks.length;i+=2){
      const results=await Promise.all(reviewTasks.slice(i,i+2).map(batch=>
        reviewBatch(batch,context||'ESI quiz question')
      ));
      results.forEach(result=>{
        valid.push(...result.valid);
        pending.push(...result.rejected);
      });
    }
    // Up to three short repair rounds. Each replacement must pass structural
    // checks and a fresh independent audit before it can enter the published set.
    for(let round=0;round<3 && pending.length;round++){
      const failed=pending;
      pending=[];
      const repaired=await repairBatch(failed,context||'ESI quiz question');
      const replacements=[];
      repaired.slice(0,failed.length).forEach((q,i)=>{
        const source=failed[i];
        const candidate=Object.assign({},q,{
          subject:q&&q.subject||source.question&&source.question.subject||'',
          topic:q&&q.topic||source.question&&source.question.topic||''
        });
        const reason=structural(candidate);
        if(reason)pending.push({question:source.question,reason:'Replacement failed structural check: '+reason});
        else replacements.push(candidate);
      });
      if(repaired.length<failed.length){
        failed.slice(repaired.length).forEach(x=>pending.push({question:x.question,reason:'Replacement generation was incomplete'}));
      }
      const replacementTasks=[];
      for(let i=0;i<replacements.length;i+=8)replacementTasks.push(replacements.slice(i,i+8));
      for(let i=0;i<replacementTasks.length;i+=2){
        const results=await Promise.all(replacementTasks.slice(i,i+2).map(batch=>
          reviewBatch(batch,(context||'ESI quiz question')+' — replacement audit round '+(round+1))
        ));
        results.forEach(result=>{
          valid.push(...result.valid);
          pending.push(...result.rejected);
        });
      }
    }
    return {valid,rejected:pending,complete:valid.length===input.length};
  }
  window.ESIQuestionGate={validateBatch,structural,chat:chatWithRetry,isRetryableError};
})();