/* ESI question publication gate.
 * Structural checks run locally; a separate reviewer pass must independently solve
 * and audit each item before it is returned to the quiz queue. Fail closed on uncertainty.
 */
(function(){
  'use strict';
  const clean = v => String(v == null ? '' : v).replace(/\\s+/g,' ').trim();
  function structural(q){
    if(!q || typeof q !== 'object') return 'not an object';
    if(!clean(q.q) || clean(q.q).length < 18) return 'question stem is missing or incomplete';
    if(!Array.isArray(q.options) || q.options.length !== 4) return 'exactly four options are required';
    const opts=q.options.map(clean);
    if(opts.some(x=>!x || x.length<1 || x.length>240)) return 'an option is empty or too long';
    if(new Set(opts.map(x=>x.toLocaleLowerCase())).size!==4) return 'duplicate options';
    if(!Number.isInteger(q.answer) || q.answer<0 || q.answer>3) return 'answer index must be an integer from 0 to 3';
    if(!clean(q.explanation) || clean(q.explanation).length<35) return 'explanation is missing or too short';
    const selected=opts[q.answer].replace(/[.!?]+$/,'').toLocaleLowerCase();
    const explanation=clean(q.explanation).toLocaleLowerCase();
    if(!explanation.startsWith('the correct answer is')) return 'explanation does not identify the selected answer';
    if(!explanation.includes(selected)) return 'explanation does not match the selected option';
    return null;
  }
  async function reviewBatch(items, context){
    if(!items.length) return {valid:[], rejected:[]};
    if(!window.puter || !puter.ai || typeof puter.ai.chat!=='function')
      throw new Error('Independent question review is unavailable; no questions were published.');
    const prompt = [
      'You are an independent examination-question auditor. You did NOT write these questions.',
      'Re-solve each question from its stem without trusting the supplied answer index or explanation.',
      'For calculations, show the governing formula, substitution, arithmetic, units, precision and final result.',
      'Evaluate all four options individually. Exactly one option must match the independently derived answer.',
      'Check the explanation against the stem and independently derived answer. For conceptual questions, verify the underlying subject fact and ensure one unambiguous option.',
      'Reject incomplete, ambiguous, unsupported, factually questionable, duplicate, inconsistent or unverifiable items.',
      'Do not repair or guess. Return ONLY JSON: {"results":[{"i":0,"pass":true,"reason":"brief reason"}]}.',
      'Include exactly one result for every supplied item index. Any missing, malformed or uncertain result is a rejection.',
      'Context: '+clean(context),
      'Items: '+JSON.stringify(items.map((q,i)=>({i,subject:q.subject||'',topic:q.topic||'',q:q.q,options:q.options,answer:q.answer,explanation:q.explanation})))
    ].join('\\n');
    const response=await puter.ai.chat(prompt,{model:'gpt-4o-mini'});
    let raw=typeof response==='string'?response:(response && response.message && response.message.content)||'';
    raw=String(raw).replace(/```json|\`\`\`/g,'').trim();
    const a=raw.indexOf('{'), b=raw.lastIndexOf('}');
    if(a<0 || b<=a) throw new Error('Independent question review returned an unreadable result.');
    const parsed=JSON.parse(raw.slice(a,b+1));
    if(!parsed || !Array.isArray(parsed.results)) throw new Error('Independent question review was incomplete.');
    const byIndex=new Map(parsed.results.map(r=>[Number(r.i),r]));
    const valid=[], rejected=[];
    items.forEach((q,i)=>{
      const verdict=byIndex.get(i);
      if(verdict && verdict.pass===true) valid.push(q);
      else rejected.push({question:q,reason:verdict && verdict.reason || 'No independent approval'});
    });
    if(parsed.results.length!==items.length) {
      const accepted=new Set(parsed.results.map(r=>Number(r.i)));
      items.forEach((q,i)=>{if(!accepted.has(i)){const n=valid.indexOf(q);if(n>=0)valid.splice(n,1);rejected.push({question:q,reason:'Missing reviewer verdict'});}});
    }
    return {valid,rejected};
  }
  async function validateBatch(items, context){
    const input=Array.isArray(items)?items:[];
    const valid=[], rejected=[];
    const structurallyValid=[];
    input.forEach(q=>{const reason=structural(q);if(reason)rejected.push({question:q,reason});else structurallyValid.push(q);});
    for(let i=0;i<structurallyValid.length;i+=8){
      const batch=structurallyValid.slice(i,i+8);
      const result=await reviewBatch(batch,context||'ESI quiz question');
      valid.push(...result.valid);rejected.push(...result.rejected);
    }
    return {valid,rejected,complete:valid.length===input.length};
  }
  window.ESIQuestionGate={validateBatch,structural};
})();