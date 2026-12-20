(function(){
'use strict';

function boot(){
  if(window.__esiRoomV2Booted) return;
  window.__esiRoomV2Booted = true;

  const $ = id => document.getElementById(id);
  const css = `
    body{padding-bottom:calc(94px + env(safe-area-inset-bottom))!important}
    #esiRoomComposer{position:fixed;z-index:170;left:0;right:0;bottom:0;padding:9px 12px calc(9px + env(safe-area-inset-bottom));background:var(--card-solid);border-top:1px solid var(--border);display:flex;flex-direction:column;gap:7px;box-shadow:0 -5px 22px rgba(0,0,0,.18)}
    #esiRoomTyping{display:block;max-width:760px;width:100%;margin:0 auto;padding:2px 8px;min-height:0;font-size:11px;line-height:18px;font-weight:600;letter-spacing:.1px;color:var(--blue-light);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    #esiRoomTyping:not(:empty)::after{content:' •••';display:inline-block;letter-spacing:2px;animation:esiTypingPulse 1s ease-in-out infinite}
    @keyframes esiTypingPulse{0%,100%{opacity:.35}50%{opacity:1}}
    #esiRoomReply{display:none;align-items:center;gap:8px;padding:7px 10px;border-left:3px solid var(--orange);background:var(--card2);border-radius:8px;font-size:11px;color:var(--muted)}
    #esiRoomReply.show{display:flex}
    #esiRoomReplyText{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    #esiRoomReply button{border:0;background:transparent;color:var(--muted);font-size:18px}
    #esiRoomComposerRow{display:flex;align-items:flex-end;gap:7px;max-width:760px;width:100%;margin:auto}
    #esiRoomText{flex:1;min-width:0;max-height:112px;min-height:44px;resize:none;border:1px solid var(--border);border-radius:23px;padding:12px 15px;background:var(--card2);color:var(--text);font:13px/1.4 Poppins,sans-serif;outline:none}
    #esiRoomText:focus{border-color:var(--blue-light)}
    #esiRoomAttach,#esiRoomSend{height:44px;min-width:44px;border:0;border-radius:50%;display:grid;place-items:center;font-size:20px}
    #esiRoomAttach{background:var(--card2);border:1px solid var(--border);color:var(--text)}
    #esiRoomSend{min-width:48px;padding:0 15px;border-radius:23px;background:var(--accent-color)!important;background-image:none!important;color:var(--accent-contrast,#fff)!important;font-weight:800;font-size:18px;opacity:1!important;transition:background-color .18s ease,color .18s ease}
    #esiRoomSend:disabled{opacity:1!important;filter:saturate(.75)}
    #esiRoomAttach:disabled,#esiRoomSend:disabled{opacity:.38}
    #esiRoomTools{display:none;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-width:760px;width:100%;margin:0 auto}
    #esiRoomTools.show{display:grid}
    .esi-room-tool{min-height:64px;border:1px solid var(--border);border-radius:13px;background:var(--card2);color:var(--text);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;font:600 11px Poppins,sans-serif}
    .esi-room-tool span:first-child{font-size:22px}
    .esi-room-tool:active{transform:scale(.97)}
    .notif-card{touch-action:pan-y!important;will-change:transform}
    .esi-room-quote{border-left:3px solid var(--orange);background:var(--card2);border-radius:7px;padding:7px 9px;margin:2px 0 8px;font-size:10px;color:var(--muted);overflow-wrap:anywhere}
    .esi-room-quote strong{display:block;color:var(--blue-light);margin-bottom:2px}
    .notif-card.esi-swipe-active{transform:translateX(5px);border-left-color:var(--orange);transition:transform .12s ease}
    @media(max-width:420px){#esiRoomComposer{padding-left:8px;padding-right:8px}.esi-room-tool{min-height:58px}}
  `;
  if(!$('esiRoomV2Styles')){
    const style=document.createElement('style');
    style.id='esiRoomV2Styles';
    style.textContent=css;
    document.head.appendChild(style);
  }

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
    if(submit)submit.textContent='Send Message';
  }
  const composeTitle=document.querySelector('#composeModal .modal-head h2');
  if(composeTitle)composeTitle.textContent='Share with the community';

  const composer=document.createElement('section');
  composer.id='esiRoomComposer';
  composer.innerHTML=`
    <div id="esiRoomTyping" aria-live="polite"></div>
    <div id="esiRoomReply"><span>↪</span><span id="esiRoomReplyText"></span><button type="button" id="esiRoomCancelReply" aria-label="Cancel reply">×</button></div>
    <div id="esiRoomTools" aria-label="Sharing tools">
      <button type="button" class="esi-room-tool" data-room-tab="image"><span>🖼️</span><span>Image</span></button>
      <button type="button" class="esi-room-tool" data-room-tab="poll"><span>📊</span><span>Poll</span></button>
      <button type="button" class="esi-room-tool" data-room-tab="quiz"><span>💡</span><span>Quiz</span></button>
    </div>
    <div id="esiRoomComposerRow">
      <button id="esiRoomAttach" type="button" aria-label="Open images, polls and quizzes" aria-expanded="false">📎</button>
      <textarea id="esiRoomText" rows="1" aria-label="Write a message" placeholder="Enter message..."></textarea>
      <button id="esiRoomSend" type="button" aria-label="Send message">➤</button>
    </div>`;
  document.body.appendChild(composer);

  let replyTarget=null,typingTimer=null,typingHeartbeatTimer=null,typingRef=null,typingUid=null,typingWatchRef=null,typingWatchCb=null,typingRemovedCb=null,typingExpiryTimer=null,typingEntries={};
  const replyBox=$('esiRoomReply');
  const replyText=$('esiRoomReplyText');
  const input=$('esiRoomText');
  const sendBtn=$('esiRoomSend');
  const attachBtn=$('esiRoomAttach');
  function syncRoomSendAccent(){
    const color=getComputedStyle(document.documentElement).getPropertyValue('--accent-color').trim()||localStorage.getItem('notif_theme')||'#1565ff';
    const contrast=getComputedStyle(document.documentElement).getPropertyValue('--accent-contrast').trim()||'#fff';
    sendBtn.style.setProperty('background-color',color,'important');
    sendBtn.style.setProperty('background-image','none','important');
    sendBtn.style.setProperty('color',contrast,'important');
  }
  syncRoomSendAccent();
  window.addEventListener('esi-accent-change',syncRoomSendAccent);
  const tools=$('esiRoomTools');

  function canPost(){
    return communityOpen===true || (typeof isCurrentEsiAdmin==='function' && isCurrentEsiAdmin());
  }
  function clearReply(){
    replyTarget=null;
    window.ESI_REPLY_TARGET=null;
    replyBox.classList.remove('show');
    replyText.textContent='';
  }
  function setReply(item){
    // Admins may tag/reply in either group mode. Members may do so only while open.
    if(!item || !canPost()) return;
    replyTarget={
      id:item.id,
      authorName:item.authorName||'Scholar',
      text:item.text||(item.poll&&item.poll.question)||(item.quiz&&item.quiz.question)||'Shared post'
    };
    replyText.textContent='Replying to '+replyTarget.authorName+': '+replyTarget.text;
    replyBox.classList.add('show');
    window.ESI_REPLY_TARGET={id:replyTarget.id,authorName:replyTarget.authorName,text:replyTarget.text};
    input.value='@'+replyTarget.authorName+' ';
    // Focus after the swipe event completes so Android opens the keyboard reliably.
    requestAnimationFrame(()=>setTimeout(()=>{
      if(!canPost()||!replyTarget)return;
      input.focus({preventScroll:true});
      const end=input.value.length;
      try{input.setSelectionRange(end,end);}catch(_){}
    },60));
  }
  function updateComposer(){
    const allowed=canPost();
    if(!allowed){
      clearReply();
      input.value='';
      tools.classList.remove('show');
      attachBtn.setAttribute('aria-expanded','false');
    }
    input.disabled=!allowed;
    sendBtn.disabled=!allowed;
    attachBtn.disabled=!allowed;
    input.placeholder=(!communityOpen && !(typeof isCurrentEsiAdmin==='function' && isCurrentEsiAdmin()))?'Only admin can send messages. Group is locked.':'Enter message...';
    if(typeof window.ESI_ROOM_STATE_CHANGED==='function')window.ESI_ROOM_STATE_CHANGED(allowed,communityOpen===true);
  }
  window.ESI_UPDATE_ROOM_COMPOSER=updateComposer;

  $('esiRoomCancelReply').addEventListener('click',clearReply);
  attachBtn.addEventListener('click',()=>{
    if(!canPost())return;
    const show=!tools.classList.contains('show');
    tools.classList.toggle('show',show);
    attachBtn.setAttribute('aria-expanded',show?'true':'false');
  });
  tools.querySelectorAll('[data-room-tab]').forEach(button=>{
    button.addEventListener('click',()=>{
      if(!canPost())return;
      const tab=button.dataset.roomTab;
      tools.classList.remove('show');
      attachBtn.setAttribute('aria-expanded','false');
      if(typeof openCompose==='function'&&typeof switchComposeTab==='function'){
        openCompose();
        switchComposeTab(tab);
      }
    });
  });

  function adjustForKeyboard(){
    if(!window.visualViewport)return;
    const bottom=Math.max(0,window.innerHeight-window.visualViewport.height-window.visualViewport.offsetTop);
    composer.style.bottom=bottom+'px';
  }
  if(window.visualViewport){
    window.visualViewport.addEventListener('resize',adjustForKeyboard);
    window.visualViewport.addEventListener('scroll',adjustForKeyboard);
  }

  async function sendRoomMessage(){
    const text=input.value.trim();
    if(!text)return;
    if(!canPost()){
      toast('Only admins can message while the group is locked.','orange');
      return;
    }
    if(!window.auth||!auth.currentUser){
      toast('Secure sign-in is still preparing. Try again in a moment.','orange');
      return;
    }
    sendBtn.disabled=true;
    const authorIsAdmin=typeof isCurrentEsiAdmin==='function'&&isCurrentEsiAdmin() ||
      (typeof isAdmin!=='undefined'&&isAdmin===true&&auth.currentUser&&
       String(auth.currentUser.email||'').trim().toLowerCase()==='admin@elitescholarinstitute.app');
    const item={
      type:'message',text,attachments:[],priority:'normal',pinned:false,
      authorName:displayName||'Scholar',authorRole:authorIsAdmin?'admin':'member',
      timestamp:firebase.database.ServerValue.TIMESTAMP,reactions:{},responses:{},views:{}
    };
    if(replyTarget)item.replyTo={id:replyTarget.id,authorName:replyTarget.authorName,text:replyTarget.text};
    try{
      const ok=await pushNotif(item,[],false);
      if(ok){
        input.value='';
        input.style.height='44px';
        clearReply();
        stopTyping();
      }
    }finally{
      sendBtn.disabled=!canPost();
    }
  }
  sendBtn.addEventListener('click',sendRoomMessage);
  // Enter inserts a new line in the textarea. Sending is button-only.
  input.addEventListener('keydown',e=>{
    if(e.key==='Enter'){
      e.stopPropagation();
    }
  });
  function stopTyping(){
    if(typingTimer){clearTimeout(typingTimer);typingTimer=null;}
    if(typingHeartbeatTimer){clearTimeout(typingHeartbeatTimer);typingHeartbeatTimer=null;}
    const ref=typingRef;typingRef=null;typingUid=null;
    if(ref)ref.remove().catch(err=>console.warn('[ESI typing cleanup]',err.code,err.message));
  }
  function canShowTyping(){
    return communityOpen===true || (typeof isCurrentEsiAdmin==='function'&&isCurrentEsiAdmin());
  }
  function renderTyping(){
    if(!canShowTyping()){$('esiRoomTyping').textContent='';return;}
    const now=Date.now(),selfUid=(window.auth&&window.auth.currentUser&&window.auth.currentUser.uid)||'',names=[];
    let nextExpiry=5000;
    Object.keys(typingEntries).forEach(uid=>{
      const v=typingEntries[uid]||{},name=String(v.name||'').trim(),age=now-Number(v._receivedAt||0);
      if(uid!==selfUid&&name&&Number.isFinite(age)&&age>=0&&age<2600){names.push(name);nextExpiry=Math.min(nextExpiry,2600-age);}
      else if(age>=2600||!name)delete typingEntries[uid];
    });
    const unique=[...new Set(names)].slice(0,8);
    let label='';
    if(unique.length===1)label=unique[0]+' is typing';
    else if(unique.length===2)label=unique[0]+' and '+unique[1]+' are typing';
    else if(unique.length>2)label=unique.slice(0,2).join(', ')+' +'+(unique.length-2)+' others are typing';
    $('esiRoomTyping').textContent=label;
    if(typingExpiryTimer)clearTimeout(typingExpiryTimer);
    if(label)typingExpiryTimer=setTimeout(renderTyping,Math.max(100,Math.min(700,nextExpiry+20)));
  }
  function attachTypingListener(){
    if(!window.auth||!window.auth.currentUser||typeof db==='undefined')return;
    if(typingWatchRef&&typingWatchCb){
      ['child_added','child_changed'].forEach(event=>typingWatchRef.off(event,typingWatchCb));if(typingRemovedCb)typingWatchRef.off('child_removed',typingRemovedCb);
    }
    typingEntries={};
    typingWatchRef=db.ref('notificationSettings/typing');
    typingWatchCb=snap=>{
      if(snap.key){
        if(snap.exists())typingEntries[snap.key]={...(snap.val()||{}),_receivedAt:Date.now()};
        else delete typingEntries[snap.key];
      }
      renderTyping();
    };
    typingWatchRef.on('child_added',typingWatchCb,err=>console.warn('[ESI typing listener]',err.code,err.message));
    typingWatchRef.on('child_changed',typingWatchCb);
    typingRemovedCb=snap=>{if(snap.key)delete typingEntries[snap.key];renderTyping();};
    typingWatchRef.on('child_removed',typingRemovedCb);
  }
  function publishTyping(){
    const user=window.auth&&window.auth.currentUser;
    if(!user||!typingRef||typingUid!==user.uid||!canPost()||!input.value.trim())return;
    // Client timestamp avoids waiting for server timestamp resolution before other clients can render.
    typingRef.set({uid:user.uid,name:String(displayName||'Scholar').slice(0,60),at:Date.now()})
      .catch(err=>console.warn('[ESI typing]',err.code,err.message));
  }
  function scheduleTypingHeartbeat(){
    if(typingHeartbeatTimer)clearTimeout(typingHeartbeatTimer);
    typingHeartbeatTimer=setTimeout(()=>{
      typingHeartbeatTimer=null;
      if(!typingRef)return;
      publishTyping();
      scheduleTypingHeartbeat();
    },900);
  }
  function startTyping(){
    const user=window.auth&&window.auth.currentUser;
    if(!canPost()||!user||!input.value.trim()){stopTyping();return;}
    const uid=user.uid;
    if(!typingRef||typingUid!==uid){
      if(typingRef)stopTyping();
      typingUid=uid;
      typingRef=db.ref('notificationSettings/typing/'+uid);
      typingRef.onDisconnect().remove().catch(err=>console.warn('[ESI typing disconnect]',err.code,err.message));
      // First key publishes immediately; no debounce or timer wait.
      publishTyping();
      scheduleTypingHeartbeat();
    }else{
      // Refresh immediately on input so all connected devices see continued typing.
      publishTyping();
      scheduleTypingHeartbeat();
    }
    if(typingTimer)clearTimeout(typingTimer);
    typingTimer=setTimeout(stopTyping,1100);
  }
  input.addEventListener('input',()=>{
    input.style.height='44px';
    input.style.height=Math.min(112,input.scrollHeight)+'px';
    startTyping();
  });
  input.addEventListener('blur',stopTyping);

  function communityStateListener(snap){
    communityOpen=snap.val()===true;
    updateComposer();
    if(!canShowTyping())$('esiRoomTyping').textContent='';
    else if(typingWatchRef)renderTyping();
  }
  function attachCommunityListener(){
    if(typeof db==='undefined'||!window.auth||!window.auth.currentUser)return;
    const ref=db.ref('notificationSettings/communityOpen');
    ref.off('value',communityStateListener);
    ref.on('value',communityStateListener,err=>console.warn('[ESI group state]',err.code,err.message));
  }
  if(window.auth){
    window.auth.onAuthStateChanged(user=>{
      if(!user){
        stopTyping();
        if(typingWatchRef&&typingWatchCb){['child_added','child_changed'].forEach(event=>typingWatchRef.off(event,typingWatchCb));if(typingRemovedCb)typingWatchRef.off('child_removed',typingRemovedCb);}
        typingWatchRef=null;typingWatchCb=null;typingRemovedCb=null;typingEntries={};$('esiRoomTyping').textContent='';
        return;
      }
      attachCommunityListener();
      attachTypingListener();
      updateComposer();
      if(input.value.trim()&&document.activeElement===input)startTyping();
    });
  }else console.warn('[ESI typing] Firebase Auth is not available.');

  let sx=0,sy=0,sc=null,swipeHorizontal=false;
  const feed=$('feedList');
  if(feed){
    const beginSwipe=(target,x,y)=>{
      if(!canPost())return;
      const card=target&&target.closest?target.closest('.notif-card'):null;
      if(!card||(target.closest&&target.closest('button,input,textarea,a,[contenteditable="true"]')))return;
      sx=x;sy=y;sc=card;swipeHorizontal=false;
      card.style.transition='none';
      card.style.transform='translateX(0px)';
    };
    const moveSwipe=(x,y,event)=>{
      if(!sc)return;
      const dx=x-sx,dy=y-sy;
      if(dx>8&&Math.abs(dx)>Math.abs(dy)*1.12){
        swipeHorizontal=true;
        if(event&&event.cancelable)event.preventDefault();
        sc.style.transform='translateX('+Math.min(112,Math.max(0,dx))+'px)';
      }else if(Math.abs(dy)>Math.abs(dx)*1.15){
        sc=null;swipeHorizontal=false;
      }
    };
    const finishSwipe=(x,y)=>{
      if(!sc)return;
      const dx=x-sx,dy=y-sy,card=sc;
      sc=null;
      card.style.transition='transform .18s ease';
      card.style.transform='translateX(0px)';
      if(canPost()&&swipeHorizontal&&dx>=68&&Math.abs(dy)<95){
        const id=card.dataset.cardId,item=cache[id];
        if(item){
          setReply(item);
          card.classList.add('esi-swipe-active');
          setTimeout(()=>card.classList.remove('esi-swipe-active'),260);
        }
      }
      swipeHorizontal=false;
      setTimeout(()=>{if(card.isConnected){card.style.transition='';card.style.transform='';}},210);
    };
    feed.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')beginSwipe(e.target,e.clientX,e.clientY);},{passive:true});
    feed.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')moveSwipe(e.clientX,e.clientY,e);},{passive:false});
    feed.addEventListener('pointerup',e=>{if(e.pointerType!=='touch')finishSwipe(e.clientX,e.clientY);},{passive:true});
    feed.addEventListener('pointercancel',()=>{if(sc){sc.style.transform='';sc.style.transition='';}sc=null;swipeHorizontal=false;},{passive:true});
    feed.addEventListener('touchstart',e=>{
      const t=e.changedTouches&&e.changedTouches[0];
      if(t)beginSwipe(e.target,t.clientX,t.clientY);
    },{passive:true});
    feed.addEventListener('touchmove',e=>{
      const t=e.changedTouches&&e.changedTouches[0];
      if(t)moveSwipe(t.clientX,t.clientY,e);
    },{passive:false});
    feed.addEventListener('touchend',e=>{
      const t=e.changedTouches&&e.changedTouches[0];
      if(t)finishSwipe(t.clientX,t.clientY);
    },{passive:true});
    feed.addEventListener('touchcancel',()=>{
      if(sc){sc.style.transform='';sc.style.transition='';}
      sc=null;swipeHorizontal=false;
    },{passive:true});
    const addQuoteToCard=card=>{
      if(!card||!card.matches||!card.matches('.notif-card'))return;
      const id=card.dataset.cardId,item=cache[id];
      if(!item||!item.replyTo||card.querySelector('.esi-room-quote'))return;
      const quote=document.createElement('div');
      quote.className='esi-room-quote';
      const author=document.createElement('strong');
      author.textContent=item.replyTo.authorName||'Scholar';
      const body=document.createElement('span');
      body.textContent=String(item.replyTo.text||'').slice(0,180);
      quote.append(author,body);
      const cardBody=card.querySelector('.card-body');
      card.insertBefore(quote,cardBody||card.querySelector('.reaction-row'));
    };
    // Only inspect cards inserted/replaced at the feed's top level. Observing
    // every nested DOM mutation caused repeated full-feed scans during edits.
    new MutationObserver(records=>{
      records.forEach(record=>record.addedNodes.forEach(node=>{
        if(node.nodeType!==1)return;
        if(node.matches('.notif-card'))addQuoteToCard(node);
        else node.querySelectorAll?.('.notif-card').forEach(addQuoteToCard);
      }));
    }).observe(feed,{childList:true});
    feed.querySelectorAll('.notif-card').forEach(addQuoteToCard);
  }

  window.addEventListener('pagehide',()=>{try{stopTyping();}catch(_){} });
  window.addEventListener('beforeunload',()=>{
    try{stopTyping();}catch(_){}
    try{if(typingWatchRef&&typingWatchCb)typingWatchRef.off('value',typingWatchCb);}catch(_){}
  });
}

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
else boot();
})();