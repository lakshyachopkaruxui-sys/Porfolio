import {visitorReviews,readBoardNotes,submitBoardNote,linkedInProfile as linkedIn,localReviewPreview} from './visitor-reviews.js';

/** Accessible first-party visitor notes. The garden owns movement and modal lifecycle. */
export function createVisitorBoardUI({onOpen=()=>{},onClose=()=>{},onChange=()=>{},onOffer=()=>{},onSubmitted=()=>{},onDismissInvitation=()=>{}}={}) {
  const dialog=document.createElement('dialog');dialog.id='visitor-board';dialog.className='vb-dialog';dialog.setAttribute('aria-labelledby','vb-title');
  dialog.innerHTML=`<div class="vb-shell"><header class="vb-header"><div><h1 id="vb-title" tabindex="-1">The visitor board</h1></div><button type="button" class="vb-close" data-vb-close>Back to the garden</button></header><div class="vb-body"><p>What stayed with you from the ride? Leave a note for Lakshya or read what other visitors shared.</p><p class="vb-preview" hidden>Local test version. Notes stay in this preview and are not published to the live website.</p><div class="vb-columns"><section aria-labelledby="vb-recent-title"><div class="vb-section-title"><h2 id="vb-recent-title">Recent reviews</h2><button type="button" data-vb-refresh>Refresh</button></div><p class="vb-load-status" role="status"></p><div class="vb-list"></div></section><section class="vb-write" aria-labelledby="vb-write-title"><h2 id="vb-write-title">Leave your review</h2><form class="vb-form"><label for="vb-name">Your name</label><input id="vb-name" name="name" autocomplete="name" required maxlength="60"><fieldset class="vb-rating"><legend>How was your experience?</legend><div>${[1,2,3,4,5].map(n=>`<label class="vb-star"><input type="radio" name="stars" value="${n}" required><span aria-hidden="true">&#9733;</span><span class="vb-star-number">${n}</span><span class="vb-sr-only">out of 5</span></label>`).join('')}</div></fieldset><label for="vb-feedback">Your feedback</label><textarea id="vb-feedback" name="feedback" rows="4" required minlength="10" maxlength="600" aria-describedby="vb-feedback-help"></textarea><p id="vb-feedback-help" class="vb-help">What worked? What would you change? 10–600 characters.</p><label for="vb-linkedin">LinkedIn profile <span class="vb-optional">(optional)</span></label><input id="vb-linkedin" name="linkedin" type="url" inputmode="url" autocomplete="url" placeholder="https://www.linkedin.com/in/your-name" aria-describedby="vb-linkedin-help"><p id="vb-linkedin-help" class="vb-help">Shown with your note, so visitors can view your profile.</p><label class="vb-consent"><input type="checkbox" name="consent" required><span>I agree to display my name, rating, feedback and optional LinkedIn link on this visitor board.</span></label><p class="vb-submit-status" role="status" tabindex="-1"></p><button type="submit" class="vb-submit">Pin my review</button></form></section></div></div></div>`;
  document.body.append(dialog);
  const q=s=>dialog.querySelector(s),form=q('form'),list=q('.vb-list'),loadStatus=q('.vb-load-status'),submitStatus=q('.vb-submit-status'),submit=q('.vb-submit');
  if(localReviewPreview){
    q('.vb-preview').hidden=false;
    q('.vb-preview').textContent='Preview board. Notes you add here stay in this browser and are visible only to you.';
    q('.vb-consent span').textContent='I agree to save my name, rating, feedback and optional LinkedIn link in this browser for this preview.';
  }
  if(['localhost','127.0.0.1','[::1]'].includes(location.hostname))q('.vb-preview').hidden=false;
  const prompt=document.createElement('dialog');prompt.className='vb-invite';prompt.hidden=true;prompt.setAttribute('aria-label','Optional visitor feedback');prompt.setAttribute('aria-live','polite');prompt.innerHTML='<div><strong>Before you go, what stayed with you from the ride?</strong></div><div class="vb-invite-actions"><button type="button" data-vb-invite-write>Leave a note</button><button type="button" data-vb-invite-skip>Continue to portfolio</button></div>';document.body.append(prompt);
  // The in-ride suggestion lives under the toolbar. It never captures focus or stops riding.
  const cue=document.createElement('aside');
  cue.className='vb-cue';cue.hidden=true;cue.setAttribute('aria-label','Visitor feedback');
  cue.innerHTML='<span>What stayed with you from the ride?</span><div class="vb-invite-actions"><button type="button" data-vb-cue-write>Leave a note</button><button type="button" data-vb-cue-skip>Keep riding</button></div>';
  document.getElementById('world-controls')?.append(cue);
  let dead=false,busy=false,loaded=false,loadGeneration=0,lastFocus=null,leave=null,leaveAfterClose=null,loadAbort=null,postAbort=null;
  const text=(tag,value,parent,className)=>{const element=document.createElement(tag);if(className)element.className=className;element.textContent=value;parent.append(element);return element;};
  function render(reviews){list.replaceChildren();if(!reviews.length){text('p','No reviews yet. Be the first to leave a thought for the next visitor.',list,'vb-empty');return;}for(const review of reviews){const card=document.createElement('article');card.className='vb-note';list.append(card);const top=document.createElement('div');top.className='vb-note-meta';card.append(top);text('h3',review.name,top);const rating=text('span',`${review.stars} / 5`,top,'vb-note-rating');rating.setAttribute('aria-label',`${review.stars} out of 5 stars`);text('p',review.feedback,card,'vb-note-body');const bottom=document.createElement('div');bottom.className='vb-note-bottom';card.append(bottom);const date=new Date(review.createdAt);if(Number.isFinite(date.getTime())){const time=text('time',new Intl.DateTimeFormat(undefined,{dateStyle:'medium'}).format(date),bottom);time.dateTime=date.toISOString();}const url=linkedIn(review.linkedin);if(url){const a=text('a','LinkedIn profile',bottom);a.href=url;a.target='_blank';a.rel='noopener noreferrer';}}}
  function addRemovalControls(reviews) {
    Array.from(list.children).forEach((card,index)=>{
      const review=reviews[index];
      if(!review?.id)return;
      const panel=document.createElement('details');
      card.append(panel);
      text('summary','Remove review (owner)',panel);
      const removal=document.createElement('form');
      panel.append(removal);
      const label=text('label','Owner password ',removal);
      const input=document.createElement('input');
      input.type='password';
      input.required=true;
      input.maxLength=43;
      input.autocomplete='off';
      label.append(input);
      const button=text('button','Delete this review',removal);
      button.type='submit';
      const status=text('p','',removal);
      status.setAttribute('role','status');
      removal.addEventListener('submit',async event=>{
        event.preventDefault();
        if(button.disabled)return;
        const password=input.value.trim();
        input.value='';
        button.disabled=true;
        try{
          const response=await fetch('/api/reviews?id='+encodeURIComponent(review.id),{
            method:'DELETE',credentials:'same-origin',headers:{Authorization:'Bearer '+password}
          });
          const result=await response.json();
          if(!response.ok||result.deleted!==true)throw Error(result.error||'Could not confirm deletion.');
          if(dead)return;
          card.remove();
          const refreshButton=q('[data-vb-refresh]');
          refreshButton.focus();
          void refresh().then(()=>{if(!dead)refreshButton.focus();});
        }catch(error){
          status.textContent=error.message||'Could not remove this review.';
          input.focus();
        }finally{button.disabled=false;}
      });
    });
  }
  async function refresh(){if(dead)return [];const generation=++loadGeneration;loadAbort?.abort();loadAbort=new AbortController();loadStatus.textContent='Loading visitor notes...';q('[data-vb-refresh]').disabled=true;
    try{const data=await readBoardNotes(loadAbort.signal);const reviews=visitorReviews(data.reviews);if(dead||generation!==loadGeneration)return [];loaded=true;render(reviews);if(data.removalEnabled===true)addRemovalControls(reviews);loadStatus.textContent=reviews.length?`${reviews.length} recent ${reviews.length===1?'note':'notes'}. Newest first.`:'No visitor notes yet.';onChange(reviews);return reviews;}
    catch(error){if(!dead&&generation===loadGeneration&&error.name!=='AbortError'){loadStatus.textContent='Notes could not load. You can try Refresh again.';if(!loaded)list.replaceChildren();}return [];}
    finally{if(!dead&&generation===loadGeneration)q('[data-vb-refresh]').disabled=false;}}
  const viewport=window.visualViewport;
  const compact=matchMedia('(max-width: 800px)');
  function orderColumns(){
    const columns=q('.vb-columns'),writer=q('.vb-write'),reviews=q('.vb-section-title').parentElement;
    if(compact.matches&&columns.firstElementChild!==writer)columns.append(reviews);
    if(!compact.matches&&columns.firstElementChild!==reviews)columns.prepend(reviews);
  }
  function fitViewport(){
    if(!viewport||!dialog.open)return;
    dialog.style.setProperty('--vb-view-height',viewport.height+'px');
    dialog.style.setProperty('--vb-view-top',viewport.offsetTop+'px');
  }
  function observeViewport(enabled){
    const method=enabled?'addEventListener':'removeEventListener';
    viewport?.[method]('resize',fitViewport);
    viewport?.[method]('scroll',fitViewport);
    compact[method]('change',orderColumns);
    if(enabled){orderColumns();fitViewport();}
  }
  function close(){if(!dialog.open)return;dialog.close();}
  function restoreOrigin(){
    if(lastFocus?.isConnected && lastFocus.getClientRects().length && !lastFocus.closest('[inert],[hidden]'))lastFocus.focus({preventScroll:true});
  }
  function finished(){if(dead||dialog.open)return;const next=leaveAfterClose;leaveAfterClose=null;observeViewport(false);onClose();restoreOrigin();next?.();}
  dialog.addEventListener('close',finished);q('[data-vb-close]').addEventListener('click',close);q('[data-vb-refresh]').addEventListener('click',()=>void refresh());
  dialog.addEventListener('keydown',event=>{event.stopPropagation();});dialog.addEventListener('keyup',event=>event.stopPropagation());
  function open({origin=document.activeElement}={}){
    if(dead||dialog.open)return false;
    lastFocus=origin;
    cue.hidden=true;
    q('[data-vb-close]').textContent=leaveAfterClose?'Continue to portfolio':'Back to the garden';
    q('.vb-body').scrollTop=0;
    dialog.showModal();
    observeViewport(true);onOpen();
    q('#vb-title').focus({preventScroll:true});
    void refresh();
    return true;
  }
  function hidePrompt(){if(prompt.open)prompt.close();prompt.hidden=true;}
  function dismiss(){
    hidePrompt();
    const next=leave;leave=null;
    onDismissInvitation();onClose();restoreOrigin();next?.();
  }
  prompt.querySelector('[data-vb-invite-skip]').addEventListener('click',dismiss);
  prompt.querySelector('[data-vb-invite-write]').addEventListener('click',()=>{
    leaveAfterClose=leave;leave=null;hidePrompt();open({origin:lastFocus});
  });
  prompt.addEventListener('keydown',event=>event.stopPropagation());
  prompt.addEventListener('keyup',event=>event.stopPropagation());
  prompt.addEventListener('cancel',event=>{event.preventDefault();dismiss();});
  cue.querySelector('[data-vb-cue-write]').addEventListener('click',()=>open({origin:document.getElementById('scene')}));
  cue.querySelector('[data-vb-cue-skip]').addEventListener('click',()=>{
    cue.hidden=true;onDismissInvitation();document.getElementById('scene')?.focus({preventScroll:true});
  });
  function suggest(){
    if(dead||dialog.open||!prompt.hidden||!cue.hidden||!cue.parentElement?.getClientRects().length)return false;
    cue.hidden=false;onOffer();return true;
  }
  function invite({onLeave,origin=document.activeElement}={}){
    if(dead||dialog.open||!prompt.hidden)return false;
    lastFocus=origin;leave=onLeave;prompt.hidden=false;
    try{prompt.showModal();}catch{prompt.hidden=true;leave=null;return false;}
    onOffer();onOpen();prompt.querySelector('[data-vb-invite-write]').focus({preventScroll:true});
    return true;
  }
  form.addEventListener('submit',async event=>{event.preventDefault();if(dead||busy)return;submitStatus.textContent='';const profile=linkedIn(q('#vb-linkedin').value);q('#vb-linkedin').setCustomValidity(profile===null?'Use a LinkedIn profile URL beginning https://www.linkedin.com/in/':'');if(!form.reportValidity())return;const name=q('#vb-name').value.trim(),feedback=q('#vb-feedback').value.trim();if(!name||!feedback){submitStatus.textContent='Please add your name and a note before posting.';submitStatus.focus();return;}busy=true;submit.disabled=true;submit.textContent='Posting...';form.setAttribute('aria-busy','true');submitStatus.textContent='Posting your note...';postAbort=new AbortController();
    try{const result=await submitBoardNote({name,stars:Number(new FormData(form).get('stars')),feedback,linkedin:profile,consent:form.elements.consent.checked},postAbort.signal);if(dead)return;onSubmitted();form.reset();submitStatus.textContent=localReviewPreview?'Thank you. Your preview note was saved in this browser.':result.pending?'Thank you. Your note is awaiting a check before appearing on the board.':'Thank you. Your note was received.';await refresh();if(dialog.open)(leaveAfterClose?q('[data-vb-close]'):submitStatus).focus({preventScroll:true});}
    catch(error){if(!dead&&error.name!=='AbortError'){submitStatus.textContent=error instanceof TypeError?'Your note could not be posted. Check your connection and try again. Your writing is still here.':error.message||'Your note could not be posted. Your writing is still here; please try again.';submitStatus.focus({preventScroll:true});}}
    finally{busy=false;if(!dead){submit.disabled=false;submit.textContent='Pin my review';form.removeAttribute('aria-busy');}}});
  q('#vb-linkedin').addEventListener('input',()=>q('#vb-linkedin').setCustomValidity(''));
  return {open,close,get invitationHost(){return prompt.hidden?null:prompt;},get isOpen(){return dialog.open;},refresh,invite,suggest,dispose(){if(dead)return;dead=true;observeViewport(false);loadAbort?.abort();postAbort?.abort();leave=null;leaveAfterClose=null;if(dialog.open)dialog.close();hidePrompt();dialog.remove();prompt.remove();cue.remove();}};
}
