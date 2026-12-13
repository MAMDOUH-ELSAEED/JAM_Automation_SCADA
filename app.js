const q=s=>document.querySelector(s),pages=['Overview','Monitoring','Control','Alarms'],keys=['temperature','pressure','weight'],labels=['Temperature','Air pressure','Weight'],units=['°C','bar','kg'],colors=['#5ae4c0','#73baff','#c69bff']
let page=0,range=5,armed=0,motor=null,last=0,ack=false,events=[],prev=null
q('nav').innerHTML=pages.map(p=>'<button>'+p+'</button>').join('')
q('nav').onclick=e=>{if(e.target.tagName=='BUTTON')show(pages.indexOf(e.target.textContent))}
function show(n){
page=n;document.querySelectorAll('nav button').forEach((el,i)=>el.classList.toggle('active',i===n))
q('h1').textContent=['Main dashboard','Monitoring','Machine control','Alarms'][n]
let cards=keys.map((k,i)=>'<article><h2>'+labels[i]+'</h2><b id="'+k+'"></b> <em>'+units[i]+'</em><canvas class=spark data-i="'+i+'"></canvas></article>').join('')
let graph=i=>'<article class="'+(n?'full':'chart')+'"><div class=row><h2 style="color:'+colors[i]+'">'+labels[i]+' · '+units[i]+'</h2><select aria-label="Time window" onchange="range=+this.value;show(page)">'+[1,5,15].map(t=>'<option value="'+t+'" '+(range==t?'selected':'')+'>Last '+t+' min</option>').join('')+'</select></div><canvas data-i="'+i+'"></canvas></article>'
let state='<article><h2>System status</h2><div class="row line">Data source <span class=green>● Simulator</span></div><div class="row line">Motor <span id=motor></span></div><div class="row line">PLC link <span class=sub>Disconnected</span></div><div class="row line">Alarm <span id=alarm></span></div></article>'
q('section').innerHTML=[cards+graph(0)+state,graph(0)+graph(1),'<article class=chart><h2>Simulated commands</h2><p>Enable controls for 30 seconds. Allow two seconds between requests.</p><p><button id=arm onclick="armed=armed>Date.now()?0:Date.now()+30000;tick()"></button></p><div id=actions><button onclick="cmd(1)">Start</button><button onclick="cmd(2)">Stop</button><button onclick="cmd(3)">Reset alarm</button></div><p id=feedback role=status></p><button onclick="motor=null;armed=0;tick();q(\'#feedback\').textContent=\'Automatic simulation resumed.\'">Resume automatic demo</button></article>'+state,state+'<article class=chart><h2>Alarm history · current session</h2><div id=history></div></article>'][n];tick()
}
function cmd(c){let t=Date.now();if(t>=armed)return;if(t-last<2000){q('#feedback').textContent='Please wait two seconds.';return}last=t;if(c===3)ack=true;else motor=c===1;q('#feedback').textContent=['','Simulated motor started.','Simulated motor stopped.','Simulated alarm reset.'][c];tick()}
function plot(el,data){
let i=+el.dataset.i,small=el.classList.contains('spark'),w=el.clientWidth,h=el.clientHeight,l=small?1:40,r=w-(small?1:18),b=h-(small?3:28),a=small?3:26
el.width=w*2;el.height=h*2;let c=el.getContext('2d');c.scale(2,2)
let values=data.map(p=>p[keys[i]]),lo=small?Math.min(...values):[19,4.8][i],hi=small?Math.max(...values):[31,5.6][i]
if(!small){c.font='12px Arial';c.fillStyle='#99abbe';for(let j=0;j<=4;j++){let y=a+(b-a)*j/4;c.fillText((hi-(hi-lo)*j/4).toFixed(i),0,y+4);c.fillStyle='#293745';c.fillRect(l,y,r-l,1);c.fillStyle='#99abbe'}for(let j=0;j<=3;j++){c.textAlign=j===3?'right':j?'center':'left';c.fillText(new Date(Date.now()-range*60000*(1-j/3)).toTimeString().slice(0,8),l+(r-l)*j/3,h-4)}}
c.beginPath();values.forEach((v,j)=>c.lineTo(l+(r-l)*j/(values.length-1),b-(v-lo)/(hi-lo||1)*(b-a)));c.strokeStyle=colors[i];c.lineWidth=2;c.stroke();c.lineTo(r,b);c.lineTo(l,b);let g=c.createLinearGradient(0,a,0,b);g.addColorStop(0,colors[i]+'42');g.addColorStop(1,colors[i]+'00');c.fillStyle=g;c.fill()
}
function tick(){
let t=Date.now(),p=sample(t).payload,clock=new Date(t).toTimeString().slice(0,8);q('#clock').textContent=clock
if(!p.alarm)ack=false;let alarm=ack?0:p.alarm
if(prev!==alarm){events.unshift(clock+' · '+(alarm?'Alarm code '+alarm:'No active alarms'));events.length=Math.min(50,events.length);prev=alarm}
if(q('#history'))q('#history').innerHTML=events.map(e=>'<div class=line>'+e+'</div>').join('')
if(q('#motor')){let on=motor??p.motor;q('#motor').textContent=on?'Running':'Stopped';q('#motor').className=on?'green':'sub';q('#alarm').textContent=alarm?'Code '+alarm:'Clear';q('#alarm').className=alarm?'warn':'green'}
if(page===2){q('#arm').textContent=armed>t?'Disarm · '+Math.ceil((armed-t)/1000)+'s':'Arm commands';document.querySelectorAll('#actions button').forEach(x=>x.disabled=armed<=t)}
if(page===0)keys.forEach((k,i)=>q('#'+k).textContent=p[k].toFixed([1,2,0][i]))
if(page<2){let d=Array.from({length:range*60+1},(_,j)=>sample(t-1000*(range*60-j)).payload);document.querySelectorAll('canvas').forEach(el=>plot(el,d))}
}
show(0);setInterval(tick,1000)
