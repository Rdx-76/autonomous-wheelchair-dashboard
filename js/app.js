(function(){
  'use strict';
  var companion = new Companion(window.PHRASES || []);
  var history = [75];
  var els = {};
  ['hr','spo2','temp','battery'].forEach(function(k){
    els[k+'Range']=document.getElementById(k+'Range');
    els[k+'Out']=document.getElementById(k+'Out');
    els[k+'Value']=document.getElementById(k+'Value');
  });
  var statusBadge=document.getElementById('statusBadge');
  var statusDetail=document.getElementById('statusDetail');
  var alertsList=document.getElementById('alertsList');
  var chatLog=document.getElementById('chatLog');
  var chart=document.getElementById('vitalsChart');

  function vitals(){
    return { hr:+els.hrRange.value, spo2:+els.spo2Range.value, temp:+els.tempRange.value };
  }
  function drawChart(){
    var ctx=chart.getContext('2d'); var w=chart.width,h=chart.height;
    ctx.clearRect(0,0,w,h);
    ctx.strokeStyle='#dbe3ea'; ctx.beginPath();
    [60,100].forEach(function(v){ var y=h-((v-30)/150)*(h-24)-12; ctx.moveTo(8,y); ctx.lineTo(w-8,y); });
    ctx.stroke();
    ctx.strokeStyle='#0f6b5c'; ctx.lineWidth=2.5; ctx.beginPath();
    history.forEach(function(v,i){
      var x=history.length===1? w/2 : 12+(i/(history.length-1))*(w-24);
      var y=h-((v-30)/150)*(h-24)-12;
      if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    });
    ctx.stroke();
    ctx.fillStyle='#5b6b7a'; ctx.font='12px system-ui';
    ctx.fillText('HR screening band 60-100 BPM',12,16);
  }
  function renderAlerts(){
    if(!companion.alerts.length){ alertsList.innerHTML='<li class="muted">No alerts yet.</li>'; return; }
    alertsList.innerHTML=companion.alerts.slice(-6).map(function(a){
      return '<li>'+a.replace(/</g,'&lt;')+'</li>';
    }).join('');
  }
  function update(pushHistory){
    var v=vitals(); companion.setVitals(v);
    els.hrValue.textContent=v.hr; els.spo2Value.textContent=v.spo2;
    els.tempValue.textContent=v.temp.toFixed(1); els.batteryValue.textContent=els.batteryRange.value;
    els.hrOut.textContent=v.hr; els.spo2Out.textContent=v.spo2;
    els.tempOut.textContent=v.temp.toFixed(1); els.batteryOut.textContent=els.batteryRange.value;
    var st=companion.status();
    statusBadge.textContent = st==='normal' ? 'SYSTEM NORMAL' : 'NEEDS ATTENTION';
    statusBadge.className = 'status '+(st==='normal'?'normal':'attention');
    statusDetail.textContent = st==='normal'
      ? 'Screening result normal. Screening only, not diagnosis.'
      : 'Readings need attention. Recheck properly and inform family or doctor. Screening only, not diagnosis.';
    if(pushHistory){ history.push(v.hr); if(history.length>40) history.shift(); }
    drawChart(); renderAlerts();
  }
  ['hr','spo2','temp','battery'].forEach(function(k){
    els[k+'Range'].addEventListener('input',function(){ update(k==='hr'); });
  });
  function preset(hr,spo2,temp){
    els.hrRange.value=hr; els.spo2Range.value=spo2; els.tempRange.value=temp; update(true);
  }
  document.getElementById('presetNormal').addEventListener('click',function(){ preset(75,97,36.5); });
  document.getElementById('presetAttention').addEventListener('click',function(){ preset(125,88,38.6); });
  document.getElementById('presetFever').addEventListener('click',function(){ preset(76,98,39); });

  function addMsg(text, who){
    var div=document.createElement('div');
    div.className='msg '+who; div.textContent=text;
    chatLog.appendChild(div); chatLog.scrollTop=chatLog.scrollHeight;
  }
  function ask(q){
    if(!q.trim()) return;
    addMsg(q,'user');
    var r=companion.reply(q);
    addMsg(r.text,'bot');
    renderAlerts();
  }
  document.getElementById('chatForm').addEventListener('submit',function(e){
    e.preventDefault();
    var input=document.getElementById('chatInput');
    ask(input.value); input.value=''; input.focus();
  });
  document.querySelectorAll('.chips button').forEach(function(b){
    b.addEventListener('click',function(){ ask(b.getAttribute('data-q')); });
  });

  document.getElementById('floatingAi').addEventListener('click',function(){
    var col=document.querySelector('.chat-column');
    col.classList.toggle('floating-open');
    if(col.classList.contains('floating-open')) document.getElementById('chatInput').focus();
  });
  update(false);
  addMsg('Hello, my friend. I am your wheelchair companion. Dataset is simulated at this stage. Ask me about your condition, medicine time, or just talk with me. How is your day going so far?','bot');
  companion.pending='day_check';
})();
