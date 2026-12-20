(function(){
'use strict';
function boot(){
 if(window.__esiRoomV1Booted)return;window.__esiRoomV1Booted=true;
 const $=id=>document.getElementById(id);
 const css='body{padding-bottom:calc(104px + env(safe-area-inset-bottom))!important}#esiRoomComposer{position:fixed;z-index:170;left:0;right:0;bottom:0;padding:9px 12px calc(9px + env(safe-area-inset-bottom));background:var(--card-solid);border-top:1px solid var(--border);display:flex;flex-direction:column;gap:6px;box-shadow:0 -5px 22px rgba(0,0,0,.18)}#esiRoomTyping{font-size:10px;color:var(--muted);min-height:14px;padding-left:4px}#esiRoomReply{display:none;align-items:center;gap:8px;padding:6px 9px;border-left:3px solid var(--orange);background:var(--card2);border-radius:7px;font-size:10px;color:var(--muted)}#esiRoomReply.show{display:flex}#esiRoomReplyText{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#esiRoomReply button{border:0;background:transparent;color:var(--muted);font-size:16px}#esiRoomComposerRow{display:flex;align-items:flex-end;gap:8px;max-width:760px;width:100%;margin:auto}#esiRoomText{flex:1;min-width:0;max-height:112px;min-height:42px;resize:none;border:1px solid var(--border);border-radius:22px;padding:10px 15px;background:var(--card2);color:var(--text);font:12px/1.4 Poppins,sans-serif;outline:none}#esiRoomText:focus{border-color:var(--blue-light)}#esiRoomSend{height:42px;min-width:48px;padding:0 15px;border:0;border-radius:22px;background:var(--orange);color:#201300;font-weight:800}#esiRoomSend:disabled{opacity:.45}html[data-theme] #fab{bottom:calc(76px + env(safe-area-inset-bottom))!important}.notif-card{touch-action:pan-y!important}.esi-room-quote{border-left:3px solid var(--orange);background:var(--card2);border-radius:7px;padding:7px 9px;margin:2px 0 8px;font-size:10px;color:var(--muted);overflow-wrap:anywhere}.esi-room-quote strong{display:block;color:var(--blue-light);margin-bottom:2px}.notif-card.esi-swipe-active{transform:translateX(5px);border-left-color:var(--orange);transition:transform .12s ease}';
 const style=document.createElement('style');style.id='esiRoomV1Styles';style.textContent=css;document.head.appendChild(style);
 const headerRow=document.querySelector('#appHeader .header-row');
 if(headerRow){
   const back=headerRow.querySelector('.home-nav-btn');
   const brand=headerRow.querySelector('.header-title');
   const actions=headerRow.querySelector('.header-actions');
   if(back&&brand&&actions){
     headerRow.insertBefore(back,headerRow.firstChild);
     headerRow.insertBefore(actions,brand);
     brand.style.marginLeft='auto';
     brand.style.marginRight='0';
   }
 }
 const messageSection=$('composeSection-message');
 if(messageSection){
   const textField=$('composeText')&&$('composeText').closest('.field');
   if(textField)textField.style.display='block';
   const tab=document.querySelector('.compose-tab-btn[data-ct="message"]');
   if(tab)tab.textContent='💬 Message';
   const submit=messageSection.querySelector('.btn-send');
   if(submit)submit.textContent='Broadcast Message';
 }
 const title=document.querySelector('#composeModal .modal-head h2');
 if(title)title.textContent='＋ Share with the community';
 const composer=document.createElement('section');composer.id='esiRoomComposer';composer.innerHTML='<div id="esiRoomTyping" aria-live="polite"></div><div id="esiRoomReply"><span>↪</span><span id="esiRoomReplyText"></span><button type="button" id="esiRoomCancelReply" aria-label="Cancel reply">×</button></div><div id="esiRoomComposerRow"><textarea id="esiRoomText" rows="1" aria-label="Write a message" placeholder="Message the community…"></textarea><button id="esiRoomSend" type="button">➤</button></div>';document.body.appendChild(composer);
 let replyTarget=null,typingTimer=null,typingRef=null;const replyBox=$('esiRoomReply'),replyText=$('esiRoomReplyText'),input=$('esiRoomText'),sendBtn=$('esiRoomSend');
 function clearReply(){replyTarget=null;window.ESI_REPLY_TARGET=null;replyBox.classList.remove('show');replyText.textContent='';}
 $('esiRoomCancelReply').addEventListener('click',clearReply);
 function setReply(item){if(!item)return;replyTarget={id:item.id,authorName:item.authorName||'Scholar',text:item.text||(item.poll&&item.poll.question)||(item.quiz&&item.quiz.question)||'Shared attachment'};replyText.textContent='Replying to '+replyTarget.authorName+': '+replyTarget.text;replyBox.classList.add('show');window.ESI_REPLY_TARGET={id:replyTarget.id,authorName:replyTarget.authorName,text:replyTarget.text};input.value='@'+replyTarget.authorName+' ';input.focus();}
 function canPost(){return !!(isCurrentEsiAdmin()||isAdmin||communityOpen);}
 function updateComposer(){const allowed=canPost();input.disabled=false;sendBtn.disabled=!allowed;input.placeholder=allowed?'Message the community…':'Group is locked. You can still select a message to reply to.';}
 function adjustForKeyboard(){if(!window.visualViewport)return;const bottom=Math.max(0,window.innerHeight-window.visualViewport.height-window.visualViewport.offsetTop);composer.style.bottom=bottom+'px';}
 if(window.visualViewport){window.visualViewport.addEventListener('resize',adjustForKeyboard);window.visualViewport.addEventListener('scroll',adjustForKeyboard);}
 async function sendRoomMessage(){const text=input.value.trim();if(!text)return;if(!canPost()){toast('The admin has locked community posting. Your reply is selected, but messages cannot be sent until the group is open.','orange');return;}if(!window.auth||!auth.currentUser){toast('Secure sign-in is still preparing. Try again in a moment.','orange');return;}sendBtn.disabled=true;const authorIsAdmin=!!(isCurrentEsiAdmin()||isAdmin);const item={type:'message',text,attachments:[],priority:'normal',pinned:false,authorName:displayName||'Scholar',authorRole:authorIsAdmin?'admin':'member',timestamp:firebase.database.ServerValue.TIMESTAMP,reactions:{},responses:{},views:{}};if(replyTarget)item.replyTo={id:replyTarget.id,authorName:replyTarget.authorName,text:replyTarget.text};try{const ok=await pushNotif(item,[],false);if(ok){input.value='';input.style.height='42px';clearReply();if(typingRef)typingRef.remove().catch(()=>{});}}finally{sendBtn.disabled=!canPost();}}
 sendBtn.addEventListener('click',sendRoomMessage);input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendRoomMessage();}});input.addEventListener('input',()=>{input.style.height='42px';input.style.height=Math.min(112,input.scrollHeight)+'px';if(!canPost()||!window.auth||!auth.currentUser)return;const uid=auth.currentUser.uid;typingRef=db.ref('notificationSettings/typing/'+uid);typingRef.set({uid:uid,name:displayName||'Scholar',at:Date.now()}).catch(err=>console.warn('[ESI typing]',err.code,err.message));try{typingRef.onDisconnect().remove();}catch(_){}clearTimeout(typingTimer);typingTimer=setTimeout(()=>{if(typingRef)typingRef.remove().catch(()=>{});},2600);});
 function showTyping(snapshot){const now=Date.now(),names=[];snapshot.forEach(child=>{const v=child.val()||{};if(child.key!==((auth.currentUser&&auth.currentUser.uid)||'')&&v.name&&now-Number(v.at||0)<9000)names.push(String(v.name));});$('esiRoomTyping').textContent=names.length?(names.slice(0,3).join(', ')+(names.length>3?' and others':'')+' typing…'):'';}
 if(typeof db!=='undefined'){db.ref('notificationSettings/typing').on('value',showTyping,err=>console.warn('[ESI typing listener]',err.code));db.ref('notificationSettings/communityOpen').on('value',snap=>{communityOpen=snap.val()===true;updateComposer();});}
 if(window.auth)auth.onAuthStateChanged(()=>updateComposer());updateComposer();
 let sx=0,sy=0,sc=null;const feed=$('feedList');
 if(feed){feed.addEventListener('pointerdown',e=>{const card=e.target.closest('.notif-card');if(!card||e.target.closest('button,input,textarea,a'))return;sx=e.clientX;sy=e.clientY;sc=card;},{passive:true});feed.addEventListener('pointerup',e=>{if(!sc)return;const dx=e.clientX-sx,dy=e.clientY-sy,card=sc;sc=null;if(dx>48&&Math.abs(dy)<65){const id=card.dataset.cardId,item=cache[id];if(item){setReply(item);card.classList.add('esi-swipe-active');setTimeout(()=>card.classList.remove('esi-swipe-active'),220);}}},{passive:true});feed.addEventListener('pointercancel',()=>{sc=null;},{passive:true});const addQuotes=()=>{feed.querySelectorAll('.notif-card').forEach(card=>{const id=card.dataset.cardId,item=cache[id];if(!item||!item.replyTo||card.querySelector('.esi-room-quote'))return;const q=document.createElement('div');q.className='esi-room-quote';const a=document.createElement('strong');a.textContent=item.replyTo.authorName||'Scholar';const b=document.createElement('span');b.textContent=String(item.replyTo.text||'').slice(0,180);q.append(a,b);const body=card.querySelector('.card-body');card.insertBefore(q,body||card.querySelector('.reaction-row'));});};new MutationObserver(addQuotes).observe(feed,{childList:true,subtree:true});addQuotes();}
 window.addEventListener('beforeunload',()=>{try{if(typingRef)typingRef.remove();}catch(_){}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();