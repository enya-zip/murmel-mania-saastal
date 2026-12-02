import {SELF} from "cloudflare:test";
import {describe,it,expect} from "vitest";
async function join(room:string,id:string){
 const res=await SELF.fetch('https://game.test/ws/'+room,{headers:{Upgrade:'websocket'}});
 expect(res.status).toBe(101);const ws=res.webSocket!;ws.accept();
 const frames:any[]=[];ws.addEventListener('message',e=>{try{frames.push(JSON.parse(String(e.data)))}catch{}});
 const next=async(pred:(f:any)=>boolean)=>{for(let i=0;i<150;i++){const n=frames.find(pred);if(n)return n;await scheduler.wait(10)}throw Error('No expected frame')};
 ws.send(JSON.stringify({type:'join',playerId:id}));
 const initial=await next(f=>f.type==='state');
 return {ws,frames,next,initial,send:(action:unknown)=>ws.send(JSON.stringify({type:'action',action}))};
}
describe('Murmeli room protocol',()=>{
 it('starts for one player and rejects a spectator',async()=>{
  const room=crypto.randomUUID();const a=await join(room,'a');expect(a.initial.status).toBe('playing');expect(a.initial.meta.game).toBe('MURMEL MANIA');expect(a.initial.view.lives).toBe(3);
  const b=await join(room,'b');expect(b.initial.seats).toEqual(['a']);b.send({type:'jump',power:.5,phase:0,attempt:0});expect((await b.next(f=>f.type==='error')).error).toBe('spectators cannot act');a.ws.close();b.ws.close();
 });
 it('persists a valid jump and rejects replay',async()=>{
  const room=crypto.randomUUID(),a=await join(room,'a'),v=a.initial.view;const action={type:'jump',power:(Math.abs(v.target.x-v.playerX)-48)/270,phase:0,attempt:0};
  a.send(action);const after=await a.next(f=>f.type==='state'&&f.view?.stage===1);expect(after.view.score).toBeGreaterThan(0);a.send(action);await a.next(f=>f.type==='error');a.ws.close();
  const again=await join(room,'a');expect(again.initial.view.stage).toBe(1);again.ws.close();
 });
 it('keeps different rounds separate',async()=>{
  const a=await join(crypto.randomUUID(),'a'),b=await join(crypto.randomUUID(),'b');a.send({type:'whistle'});
  const after=await a.next(f=>f.type==='state'&&f.view?.slow);expect(after.view.whistles).toBe(0);expect(b.initial.view.whistles).toBe(1);a.ws.close();b.ws.close();
 });
});
