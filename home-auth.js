/* Arth & Vidya home page: join, log in and the email-code steps, plus the free-episode window and the riddle button.
   This is the same script that used to sit inside index.html, unchanged; it now loads right after the first screen is ready. */
(function(){
  var AV=window.AV,$=function(i){return document.getElementById(i)};
  var next=AV.nextPage('home.html');
  function enter(){location.replace('/'+next)}

  /* ---- views ---- */
  var views=['home','join','check','login','wait'];
  function show(v){if(v!=='home')AV.track('join_step','opened '+v);views.forEach(function(n){$('v-'+n).hidden=n!==v});$('views').hidden=v==='home';var f=$('v-'+v).querySelector('input');if(f&&v!=='home')setTimeout(function(){f.focus()},50);scrollTo(0,0)}
  document.addEventListener('click',function(e){var g=e.target.closest('[data-go]');if(g){e.preventDefault();show(g.dataset.go);['j-msg','l-msg','c-msg'].forEach(function(m){$(m).textContent=''})}});
  if(/[?&]login\b/.test(location.search))show('login');
  if(/[?&]join\b/.test(location.search))show('join');
  /* a visitor who tried to open a members' page lands on the join form, with a short note */
  else if(/[?&]next=/.test(location.search)&&!/[?&]login\b/.test(location.search)){show('join');var jn=$('j-note');if(jn)jn.hidden=false}
  /* free taster episode */
  var modal=$('modal');
  function closeM(){modal.hidden=true;$('vid').innerHTML='';var t=$('taste');if(t)t.focus()}
  function openTaste(){
    $('vid').innerHTML='<div class="ph"><b>Episode 1: The Ice Cream Mission</b><span>Loading the video… If it doesn\'t start, <a href="https://www.youtube.com/watch?v=oT4PNeUzQI4" target="_blank" rel="noopener">watch it on YouTube</a>.</span></div><iframe src="https://www.youtube-nocookie.com/embed/oT4PNeUzQI4?autoplay=1&rel=0" title="Arth & Vidya: The Ice Cream Mission" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
    modal.hidden=false;$('m-close').focus();
  }
  ['taste','taste2'].forEach(function(i){var b=$(i);if(b)b.addEventListener('click',openTaste)});
  var rdOpen=false;$('rd-b').addEventListener('click',function(){rdOpen=!rdOpen;$('rd-q').hidden=rdOpen;$('rd-a').hidden=!rdOpen;this.textContent=rdOpen?'Hide answer':'Tap to reveal'});
  $('m-close').addEventListener('click',closeM);
  $('m-join').addEventListener('click',function(){closeM();show('join')});
  modal.addEventListener('click',function(e){if(e.target===modal)closeM()});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&!modal.hidden)closeM()});

  function say(id,t,ok){var m=$(id);m.textContent=t;m.className='msg '+(ok?'ok':'no')}

  /* already signed in? go straight in */
  AV.user().then(function(u){if(u)enter()});

  /* ---- shared code step ---- */
  var flow=null; /* {mode:'join'|'login', email, data} */
  var timer=null;
  function startResendTimer(){var b=$('c-resend'),n=60;b.disabled=true;clearInterval(timer);b.textContent='Send a new code (60s)';
    timer=setInterval(function(){n--;if(n<=0){clearInterval(timer);b.disabled=false;b.textContent='Send a new code'}else b.textContent='Send a new code ('+n+'s)'},1000)}
  function toCode(){$('c-email').textContent=flow.email;$('c-code').value='';$('c-msg').textContent='';show('check');startResendTimer()}
  $('c-back').addEventListener('click',function(){show(flow&&flow.mode==='login'?'login':'join')});
  $('c-resend').addEventListener('click',function(){
    if(!flow)return;var b=this;b.disabled=true;
    AV.sendCode(flow.email,flow.mode==='join',flow.meta).then(function(){say('c-msg','New code sent. Use the newest email.',true);startResendTimer()},function(err){say('c-msg',AV.niceError(err),false);b.disabled=false});
  });

  /* ---- join ---- */
  $('f-join').addEventListener('submit',function(e){
    e.preventDefault();
    var name=$('j-name').value.trim(),mob=AV.mobileDigits($('j-mobile').value),email=$('j-email').value.trim().toLowerCase(),kid=$('j-kid').value.trim(),age=$('j-age').value;
    if(name.length<2)return say('j-msg','Please enter your name.',false),$('j-name').focus();
    if(!/^[6-9]\d{9}$/.test(mob))return say('j-msg','Please enter a 10-digit mobile number.',false),$('j-mobile').focus();
    if(!AV.validEmail(email))return say('j-msg','Please enter a valid email.',false),$('j-email').focus();
    if(!age)return say('j-msg','Please choose your child\'s age group.',false),$('j-age').focus();
    if(!$('j-ok').checked)return say('j-msg','Please tick the box to confirm you are the parent or guardian.',false);
    var btn=$('j-go');btn.disabled=true;say('j-msg','Sending your code…',true);
    flow={mode:'join',email:email,meta:{full_name:name,mobile:'+91'+mob},data:{name:name,mob:mob,kid:kid,age:age,inv:$('j-inv').checked}};
    AV.sendCode(email,true,flow.meta).then(function(){AV.track('join_step','join code sent');toCode()},function(err){say('j-msg',AV.niceError(err),false)}).then(function(){btn.disabled=false});
  });

  /* ---- log in ---- */
  $('f-login').addEventListener('submit',function(e){
    e.preventDefault();
    var email=$('l-email').value.trim().toLowerCase();
    if(!AV.validEmail(email))return say('l-msg','Please enter the email you joined with.',false);
    var btn=$('l-go');btn.disabled=true;say('l-msg','Sending your code…',true);
    flow={mode:'login',email:email};
    AV.sendCode(email,false).then(function(){AV.track('join_step','login code sent');toCode()},function(err){say('l-msg',AV.niceError(err),false)}).then(function(){btn.disabled=false});
  });

  /* ---- code ---- */
  $('f-code').addEventListener('submit',function(e){
    e.preventDefault();
    var code=$('c-code').value.replace(/\D/g,'');
    if(code.length!==6)return say('c-msg','Please type the 6-digit code from the email.',false);
    var btn=$('c-go');btn.disabled=true;say('c-msg','Checking…',true);
    AV.checkCode(flow.email,code).then(function(res){
      var uid=res.user.id,jobs=[AV.loginEvent(uid)];
      if(flow.mode==='join'){var d=flow.data;
        jobs.push(AV.saveProfile(uid,{parent_name:d.name,mobile:d.mob,consent_membership:true,consent_invites:d.inv}));
        if(d.kid)jobs.push(AV.addChild(uid,d.kid,d.age).catch(function(){}));
        else jobs.push(AV.addChild(uid,'My child',d.age).catch(function(){}));
        try{fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({'form-name':'new-member',name:d.name,mobile:'+91'+d.mob,email:flow.email}).toString()})}catch(x){}
      }
      AV.track('join_step',flow.mode==='join'?'joined':'logged in');
      return Promise.all(jobs).then(function(){say('c-msg','Welcome to the Arth & Vidya family! 🎉',true);setTimeout(enter,600)});
    }).catch(function(err){AV.track('join_step','code failed');say('c-msg',AV.niceError(err),false);btn.disabled=false});
  });
  $('c-code').addEventListener('input',function(){this.value=this.value.replace(/\D/g,'').slice(0,6);if(this.value.length===6)$('f-code').requestSubmit&&$('f-code').requestSubmit()});
})();
