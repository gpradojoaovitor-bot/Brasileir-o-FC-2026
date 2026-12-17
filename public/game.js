const socket=io();
const clubs=[
["Flamengo","FLA"],["Fluminense","FLU"],["Palmeiras","PAL"],["Corinthians","COR"],["São Paulo","SAO"],["Santos","SAN"],["Vasco","VAS"],["Botafogo","BOT"],["Grêmio","GRE"],["Internacional","INT"],["Cruzeiro","CRU"],["Atlético-MG","CAM"],["Bahia","BAH"],["Vitória","VIT"],["Athletico-PR","CAP"],["Coritiba","CFC"],["Chapecoense","CHA"],["Mirassol","MIR"],["Red Bull Bragantino","RBB"],["Remo","REM"]
];
let chosen=1,side=null,roomCode="",state=null,move={x:0,y:0},aimY=0;
const crestFor = code => code.slice(0,3).toUpperCase();

const $=id=>document.getElementById(id);
clubs.forEach((c,i)=>{const b=document.createElement("button");b.className="club"+(i===chosen?" selected":"");b.innerHTML='<span class="crest">'+c[1]+'</span>'+c[0];b.onclick=()=>{chosen=i;document.querySelectorAll(".club").forEach((x,j)=>x.classList.toggle("selected",i===j));$("selected-label").textContent=c[0].toUpperCase()+" SELECIONADO";};$("clubs").appendChild(b)});
function status(t){$("status").textContent=t;$("gameStatus").textContent=t}
$("join").onclick=()=>{roomCode=$("room").value.trim().toUpperCase();if(!roomCode)return status("Digite um código de sala.");if(!$("name").value.trim())$("name").value="Jogador";socket.emit("joinRoom",{code:roomCode,name:$("name").value,club:clubs[chosen][0]});};
$("copy").onclick=async()=>{const url=new URL(location.href);url.searchParams.set("room",$("room").value.trim().toUpperCase()||"FLAFLU");try{await navigator.clipboard.writeText(url.href);status("Convite copiado! Envie o link e o código da sala.");}catch{status("Código da sala: "+($("room").value||"FLAFLU")+" • Envie também o endereço deste site.");}};
const params=new URLSearchParams(location.search);if(params.get("room"))$("room").value=params.get("room").toUpperCase();
$("selected-label").textContent=clubs[chosen][0].toUpperCase()+" SELECIONADO";
socket.on("notice",status);
socket.on("joined",data=>{side=data.side;roomCode=data.code;$("room-display").textContent=roomCode;$("lobby").classList.add("hidden");$("game").classList.remove("hidden");$("you").textContent="Você: "+data.players.find(p=>p.id===socket.id)?.club;$("home").textContent=data.players.find(p=>p.side===0)?.club||"P1";$("away").textContent=data.players.find(p=>p.side===1)?.club||"P2";status("Sala "+roomCode+" • "+(side===0?"Você é o jogador 1":"Você é o jogador 2"));});
socket.on("state",s=>{state=s;if(s.players){const mine=s.players.find(p=>p.id===socket.id),other=s.players.find(p=>p.id!==socket.id);if(mine){$("you").textContent="Você: "+mine.club;$("home").textContent=s.players.find(p=>p.side===0)?.club||"P1";$("away").textContent=s.players.find(p=>p.side===1)?.club||"P2";} $("opponent").textContent=other?"Adversário: "+other.club:"Aguardando adversário…";} $("score").textContent=(s.score||[0,0]).join(" — ");draw();});
socket.on("goal",g=>{$("score").textContent=g.score.join(" — ");status("GOOOOL!");});
$("start").onclick=()=>socket.emit("startMatch");$("back").onclick=()=>{location.href=location.pathname;};
function send(action=""){if(side===null)return;const me=state?.players?.find(p=>p.id===socket.id);if(!me)return;socket.emit("input",{x:me.x+move.x*12,y:me.y+move.y*12,dir:side===0?1:-1,action,aimY});}
function hold(btn,axis,val){const on=()=>{move[axis]=val;send()},off=()=>{move[axis]=0;send()};btn.addEventListener("pointerdown",e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);on()});["pointerup","pointercancel","lostpointercapture"].forEach(ev=>btn.addEventListener(ev,off));}
document.querySelectorAll("[data-move]").forEach(b=>{const m=b.dataset.move;if(m==="left")hold(b,"x",-1);if(m==="right")hold(b,"x",1);if(m==="up")hold(b,"y",-1);if(m==="down")hold(b,"y",1)});
$("pass").onclick=()=>send("pass");$("shoot").onclick=()=>send("shoot");$("switch").onclick=()=>send("switch");
const canvas=$("pitch"),ctx=canvas.getContext("2d");
function draw(){ctx.clearRect(0,0,900,560);ctx.fillStyle="#267b43";ctx.fillRect(0,0,900,560);for(let i=0;i<10;i++){ctx.fillStyle=i%2?"#2d8249":"#287943";ctx.fillRect(i*90,0,90,560)}
ctx.strokeStyle="#fff";ctx.lineWidth=4;ctx.strokeRect(20,20,860,520);ctx.beginPath();ctx.moveTo(450,20);ctx.lineTo(450,540);ctx.stroke();ctx.beginPath();ctx.ellipse(450,280,85,48,0,0,Math.PI*2);ctx.stroke();ctx.strokeRect(20,165,125,230);ctx.strokeRect(755,165,125,230);
if(!state)return;
state.players&&state.players.forEach(p=>{const x=450+p.x,y=280+p.y;ctx.beginPath();ctx.fillStyle=p.side===0?"#168b53":"#d73535";ctx.ellipse(x,y,20,14,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.stroke();ctx.fillStyle="#fff";ctx.font="bold 13px sans-serif";ctx.textAlign="center";ctx.fillText(p.club.slice(0,3).toUpperCase(),x,y-23)});
const b=state.ball;ctx.beginPath();ctx.fillStyle="#fff";ctx.arc(450+b.x,280+b.y,10,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#222";ctx.stroke();
}
draw();
