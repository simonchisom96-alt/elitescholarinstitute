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
  async function ai(prompt,kind){
    if(!window.puter||!puter.ai||typeof puter.ai.chat!=='function')
      throw new Error('Independent question review is unavailable; no questions were published.');
    const response=await puter.ai.chat(prompt,{model:'gpt-4o-mini'});
    return parsePayload(responseText(response),kind);
  }
  async function reviewBatch(items,context){
    if(!items.length)return {valid:[],rejected:[]};
    const prompt=[
      'You are an independent examination-question auditor. You did NOT write these questions.',
      'Solve every item from its stem without trusting the supplied answer index or explanation.',
      'For calculations verify formula, substitution, arithmetic, units, precision and exact result.',
      'Evaluate all four options individually; exactly one must match the independently derived answer.',
      'For conceptual questions verify the underlying subject fact and one unambiguous answer.',
      'Reject incomplete, ambiguous, unsupported, factually questionable, duplicate, inconsistent or unverifiable items.',
      'Return ONLY JSON: {"results":[{"i":0,"pass":true,"reason":"brief reason"}]}.',
      'Include exactly one result for every index. Missing, malformed or uncertain verdicts are failures.',
      'Context: '+clean(context),
      'Items: '+JSON.stringify(items.map((q,i)=>({i,subject:q.subject||'',topic:q.topic||'',q:q.q,options:q.options,answer:q.answer,explanation:q.explanation})))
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
      'Preserve subject and topic where possible. Do not reuse the original flawed key if it is wrong.',
      'Return ONLY a JSON array with exactly one complete object per input item.',
      'Schema: {"subject":"...","topic":"...","q":"...","options":["...","...","...","..."],"answer":0,"explanation":"..."}',
      'The answer is a zero-based integer 0-3. No markdown or extra text.',
      'Context: '+clean(context),
      'Failed items: '+JSON.stringify(rejected.map((x,i)=>({i,reason:x.reason,question:x.question})))
    ].join('\\n');
    const parsed=await ai(prompt,'array');
    if(!Array.isArray(parsed))throw new Error('Question repair returned an invalid array.');
    return parsed;
  }
  async function validateBatch(items,context){
    const input=Array.isArray(items)?items:[];
    const valid=[],rejected=[],structurallyValid=[];
    input.forEach(q=>{const reason=structural(q);if(reason)rejected.push({question:q,reason});else structurallyValid.push(q);});
    for(let i=0;i<structurallyValid.length;i+=8){
      const result=await reviewBatch(structurallyValid.slice(i,i+8),context||'ESI quiz question');
      valid.push(...result.valid);rejected.push(...result.rejected);
    }
    // One bounded repair round. Repaired questions are structurally checked and
    // independently solved again; the repair model cannot approve its own output.
    if(rejected.length){
      const failed=rejected.splice(0,rejected.length);
      const repaired=await repairBatch(failed,context||'ESI quiz question');
      const candidates=repaired.slice(0,failed.length).map((q,i)=>Object.assign({},q,{
        subject:q&&q.subject||failed[i].question&&failed[i].question.subject||'',
        topic:q&&q.topic||failed[i].question&&failed[i].question.topic||''
      }));
      const repairCandidates=[],repairFailures=[];
      candidates.forEach((q,i)=>{const reason=structural(q);if(reason)repairFailures.push({question:failed[i].question,reason:'Repair failed structural check: '+reason});else repairCandidates.push(q);});
      for(let i=0;i<repairCandidates.length;i+=8){
        const result=await reviewBatch(repairCandidates.slice(i,i+8),(context||'ESI quiz question')+' — repaired candidate audit');
        valid.push(...result.valid);rejected.push(...result.rejected);
      }
      rejected.push(...repairFailures);
      if(repaired.length<failed.length)failed.slice(repaired.length).forEach(x=>rejected.push({question:x.question,reason:'Repair did not return a replacement'}));
    }
    return {valid,rejected,complete:valid.length===input.length};
  }
  window.ESIQuestionGate={validateBatch,structural};
})();