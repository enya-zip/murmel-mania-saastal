import assert from 'node:assert/strict';
import {setup,applyAction,validateAction,viewFor} from '../src/logic.js';
function begin(id,d=1,seed=42){return applyAction(setup(['solo']),'solo',{type:'expedition',game:id,difficulty:d,seed})}
function frame(s,input={},dt=.02){return applyAction(s,'solo',{type:'frame',seq:s.seq,dt,input})}
function solve(tiles){
 const goal='123456780',start=tiles.join(''),h=t=>[...t].reduce((v,n,j)=>n==='0'?v:v+Math.abs(Math.floor((Number(n)-1)/3)-Math.floor(j/3))+Math.abs((Number(n)-1)%3-j%3),0);
 let open=[{t:start,g:0,path:[],f:h(start)}],seen=new Map([[start,0]]);
 while(open.length){open.sort((a,b)=>b.f-a.f);const n=open.pop();if(n.t===goal)return n.path;let b=n.t.indexOf('0');
 for(let j of [b-3,b+3,...(b%3?[b-1]:[]),...(b%3<2?[b+1]:[])].filter(x=>x>=0&&x<9)){let t=[...n.t];[t[b],t[j]]=[t[j],t[b]];t=t.join('');let g=n.g+1;if(g<(seen.get(t)??1e6)){seen.set(t,g);open.push({t,g,f:g+h(t),path:[...n.path,j]})}}
 if(seen.size>200000)throw Error('Puzzle search exceeded budget');
 }throw Error('Unsolvable puzzle');
}
function bot(s,route){
 let i={x:195,y:280};
 const tap=(x=195,y=280)=>({tap:true,x,y});
 switch(s.id){
 case 0:{const o=s.items.find(o=>!o.done);return {down:true,x:o?o.kind==='gate'?o.x:o.x<195?325:65:195,y:450}}
 case 1:{const o=s.items.find(o=>!o.done);return {down:true,x:o?o.kind==='carrot'?o.x:o.x<195?340:45:195,y:450}}
 case 2:return {down:true,...s.nodes[Math.min(8,s.progress)]};
 case 3:return {down:true,x:s.x-195+s.v*55>0?50:340,y:400};
 case 4:if(Math.abs(s.x-195)<35&&Math.abs(s.y-275)<45&&s.cooldown===0)return tap();break;
 case 5:{if(s.cooldown>0)break;let n;if(s.open.length){n=s.cards.findIndex((v,j)=>j!==s.open[0]&&!s.matched.includes(j)&&v===s.cards[s.open[0]])}else n=s.cards.findIndex((v,j)=>!s.matched.includes(j));return tap(70+n%3*125,105+Math.floor(n/3)*105)}
 case 6:if(Math.abs(s.x-195)<10&&s.cooldown===0)return tap();break;
 case 7:if(Math.abs(s.x-s.blocks.at(-1).x)<3&&s.cooldown===0)return tap();break;
 case 8:{const o=s.items.find(o=>!o.done);if(o?.kind==='rock'&&o.x<175&&s.y===450)return tap(195,200);if(o?.kind==='branch'&&o.x<195)return {down:true,x:195,y:450};break}
 case 9:if(s.t>=s.showUntil&&s.cooldown===0){const n=s.pattern[s.cursor];return tap(105+n%2*180,195+Math.floor(n/2)*190)}break;
 case 10:return s.drag?{up:true,x:s.kind===0?90:300,y:450}:{down:true,x:195,y:220};
 case 11:return tap(s.holds[s.progress].x,s.holds[s.progress].y);
 case 12:{const n=s.items.find(o=>!o.done&&Math.abs(o.y-450)<10);if(n)return tap(n.lane?290:100,450);break}
 case 13:{const n=route.shift();if(n!==undefined)return tap(85+n%3*110,155+Math.floor(n/3)*110);break}
 case 14:if(!s.shot){if(!s.aim)return tap(65,465);const T=.9;return {up:true,x:65-(s.target.x-65)/T/5,y:465-(s.target.y-465-220*T*T)/T/5}}break;
 }
 return i;
}
assert.equal(viewFor(setup(['solo']),'solo').minigames.length,15);
const reports=[];
for(let d=1;d<=3;d++)for(let id=0;id<15;id++){
 let s=begin(id,d),route=id===13?solve(s.tiles):[];
 const original=JSON.stringify(s),next=frame(s);
 assert.equal(JSON.stringify(s),original,'Immutable rules');assert.deepEqual(frame(s),next,'Determinism');
 assert.equal(validateAction(s,'intruder',{type:'frame',dt:.02,seq:0,input:{}}).ok,false);
 assert.equal(validateAction(s,'solo',{type:'frame',dt:500,seq:0,input:{}}).ok,false);
 assert.equal(validateAction(next,'solo',{type:'frame',dt:.02,seq:0,input:{}}).ok,false,'Replay rejected');
 while(!s.over&&s.seq<6000)s=frame(s,bot(s,route));
 reports.push({id,d,won:s.won,time:Math.round(s.t*10)/10,mistakes:s.mistakes});
 assert.ok(s.over&&s.won,'Game '+id+' difficulty '+d+' must be winnable: '+JSON.stringify(s));
 assert.equal(frame(s),s,'Completed state cannot continue');
 {let fail=begin(id,d);while(!fail.over)fail=frame(fail);assert.equal(fail.won,false,'Idle play cannot win '+id)}
}
assert.ok(viewFor(begin(5),'solo').cards.every(n=>n===-1),'Memory faces hidden');
console.log(JSON.stringify(reports));
console.log('PASS: 45 winning paths, timeouts, deterministic immutable state, replay rejection, authorization, hidden memory cards.');
