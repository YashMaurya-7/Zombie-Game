const SIZE = 13;
const MAP = [
"#############",
"#P....#....E#",
"#.##..#..##..#",
"#....##.....#",
"###.#....#..#",
"#...#..#....#",
"#.#....#.#..#",
"#.#.##...#..#",
"#....#......#",
"#.##...##.#.#",
"#....#......#",
"#..C...C.C..#",
"#############"
];

const boardEl = document.getElementById("board");
const algorithmEl = document.getElementById("algorithm");
const infoEl = document.getElementById("algorithm-info");
const overlay = document.getElementById("overlay");
const dirs = [{name:"up",x:0,y:-1},{name:"right",x:1,y:0},{name:"down",x:0,y:1},{name:"left",x:-1,y:0}];
const algorithmInfo = {
  bfs:"BFS explores level by level. In an unweighted grid, it guarantees a shortest path.",
  dfs:"DFS follows one branch deeply before backtracking. It may find a path, but not always the shortest.",
  astar:"A* uses path cost + Manhattan-distance heuristic to guide its search toward the target."
};
let state;

function pos(x,y){return {x,y}}
function key(p){return `${p.x},${p.y}`}
function same(a,b){return a.x===b.x&&a.y===b.y}
function inside(x,y){return x>=0&&y>=0&&x<SIZE&&y<SIZE}
function isWall(x,y){return !inside(x,y)||MAP[y][x]==="#"}
function neighbors(p){
  return dirs.map(d=>pos(p.x+d.x,p.y+d.y)).filter(n=>!isWall(n.x,n.y));
}
function parseMap(){
  let player, exit, cores=[];
  for(let y=0;y<SIZE;y++) for(let x=0;x<SIZE;x++){
    if(MAP[y][x]==="P") player=pos(x,y);
    if(MAP[y][x]==="E") exit=pos(x,y);
    if(MAP[y][x]==="C") cores.push(pos(x,y));
  }
  return {player,exit,cores};
}
function reset(){
  const parsed=parseMap();
  state={player:parsed.player,exit:parsed.exit,cores:parsed.cores,collected:[],zombies:[pos(1,10),pos(11,10)],turn:0,health:3,over:false,showHint:false,lastSearch:null};
  overlay.classList.add("hidden");
  render();
}
function reconstruct(came,current){
  const path=[current];
  while(came.has(key(current))){current=came.get(key(current));path.push(current);}
  return path.reverse();
}

// Breadth-First Search: queue-based, explores nearest cells first.
function bfs(start,goal){
  const queue=[start], visited=new Set([key(start)]), came=new Map();
  let head=0;
  while(head<queue.length){
    const current=queue[head++];
    if(same(current,goal)) return {path:reconstruct(came,current),visited:visited.size};
    for(const next of neighbors(current)){
      if(!visited.has(key(next))){visited.add(key(next));came.set(key(next),current);queue.push(next);}
    }
  }
  return {path:[],visited:visited.size};
}

// Depth-First Search: stack-based, explores one branch deeply.
function dfs(start,goal){
  const stack=[start], visited=new Set([key(start)]), came=new Map();
  while(stack.length){
    const current=stack.pop();
    if(same(current,goal)) return {path:reconstruct(came,current),visited:visited.size};
    for(const next of neighbors(current).reverse()){
      if(!visited.has(key(next))){visited.add(key(next));came.set(key(next),current);stack.push(next);}
    }
  }
  return {path:[],visited:visited.size};
}

// A*: f(n) = g(n) + h(n), where h is Manhattan distance.
function astar(start,goal){
  const open=[start], came=new Map(), g=new Map([[key(start),0]]);
  const f=new Map([[key(start),heuristic(start,goal)]]), closed=new Set();
  let visited=0;
  while(open.length){
    open.sort((a,b)=>(f.get(key(a))??Infinity)-(f.get(key(b))??Infinity));
    const current=open.shift(), ck=key(current);
    if(closed.has(ck)) continue;
    closed.add(ck); visited++;
    if(same(current,goal)) return {path:reconstruct(came,current),visited};
    for(const next of neighbors(current)){
      const nk=key(next), tentative=(g.get(ck)??Infinity)+1;
      if(tentative<(g.get(nk)??Infinity)){
        came.set(nk,current);g.set(nk,tentative);f.set(nk,tentative+heuristic(next,goal));
        if(!open.some(p=>same(p,next))) open.push(next);
      }
    }
  }
  return {path:[],visited};
}
function heuristic(a,b){return Math.abs(a.x-b.x)+Math.abs(a.y-b.y)}
function search(start,goal){
  const fn={bfs,dfs,astar}[algorithmEl.value];
  return fn(start,goal);
}
function movePlayer(direction){
  if(state.over)return;
  const d=dirs.find(x=>x.name===direction);if(!d)return;
  const next=pos(state.player.x+d.x,state.player.y+d.y);
  if(isWall(next.x,next.y))return;
  if(state.zombies.some(z=>same(z,next))){finish(false,"A zombie caught you before you could escape.");return;}
  state.player=next;state.turn++;state.showHint=false;
  const coreIndex=state.cores.findIndex(c=>same(c,next));
  if(coreIndex!==-1&&!state.collected.includes(coreIndex))state.collected.push(coreIndex);
  if(state.collected.length===state.cores.length&&same(state.player,state.exit)){finish(true,"You collected every energy core and reached the extraction point.");return;}
  if(state.collected.length===state.cores.length&&same(state.player,state.exit)){finish(true,"Mission successful!");return;}
  moveZombies();
  if(state.over)return;
  render();
}
function moveZombies(){
  let totalVisited=0, firstPath=[];
  state.zombies=state.zombies.map((z,i)=>{
    const result=search(z,state.player);totalVisited+=result.visited;
    if(i===0)firstPath=result.path;
    if(result.path.length>1)return result.path[1];
    return z;
  });
  state.lastSearch={visited:totalVisited,path:firstPath};
  if(state.zombies.some(z=>same(z,state.player))){state.health--;if(state.health<=0)finish(false,"The zombies caught you. Mission failed.");}
}
function finish(win,message){
  state.over=true;
  document.getElementById("result-icon").textContent=win?"🏆":"🧟";
  document.getElementById("result-title").textContent=win?"Mission complete!":"Mission failed";
  document.getElementById("result-message").textContent=message+` You survived ${state.turn} turns.`;
  overlay.classList.remove("hidden");
  render();
}
function render(){
  boardEl.innerHTML="";
  const hintPaths=new Set();
  if(state.showHint){
    state.zombies.forEach(z=>{const r=search(z,state.player);r.path.forEach(p=>hintPaths.add(key(p)));});
  }
  for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){
    const p=pos(x,y),cell=document.createElement("div");cell.className="cell";
    if(isWall(x,y))cell.classList.add("wall");
    if(hintPaths.has(key(p))&&!isWall(x,y))cell.classList.add("hint-path");
    if(same(p,state.exit)){cell.classList.add("exit");cell.innerHTML='<span class="glyph">🚁</span>';}
    const ci=state.cores.findIndex(c=>same(c,p));
    if(ci!==-1&&!state.collected.includes(ci)){cell.classList.add("core");cell.innerHTML='<span class="glyph">🔋</span>';}
    if(state.zombies.some(z=>same(z,p))){cell.classList.add("zombie");cell.innerHTML='<span class="glyph">🧟</span>';}
    if(same(p,state.player)){cell.classList.add("player");cell.innerHTML='<span class="glyph">🧑</span>';}
    boardEl.appendChild(cell);
  }
  document.getElementById("turn-label").textContent=`TURN ${state.turn}`;
  document.getElementById("turns").textContent=state.turn;
  document.getElementById("core-count").textContent=`${state.collected.length} / ${state.cores.length}`;
  document.getElementById("progress-fill").style.width=`${state.collected.length/state.cores.length*100}%`;
  document.getElementById("health").textContent="♥ ".repeat(state.health).trim()||"—";
  document.getElementById("ai-state").textContent=state.lastSearch?"Tracking player":"Waiting";
  document.getElementById("nodes").textContent=state.lastSearch?state.lastSearch.visited:"0";
  document.getElementById("path-length").textContent=state.lastSearch&&state.lastSearch.path.length?state.lastSearch.path.length-1:"—";
  const nearest=Math.min(...state.zombies.map(z=>heuristic(z,state.player)));
  document.getElementById("distance").textContent=Number.isFinite(nearest)?`${nearest} tiles`:"—";
}
algorithmEl.addEventListener("change",()=>{infoEl.textContent=algorithmInfo[algorithmEl.value];render();});
document.addEventListener("keydown",e=>{
  const map={ArrowUp:"up",w:"up",W:"up",ArrowDown:"down",s:"down",S:"down",ArrowLeft:"left",a:"left",A:"left",ArrowRight:"right",d:"right",D:"right"};
  if(map[e.key]){e.preventDefault();movePlayer(map[e.key]);}
});
document.querySelectorAll("[data-move]").forEach(btn=>btn.addEventListener("click",()=>movePlayer(btn.dataset.move)));
document.getElementById("restart").addEventListener("click",reset);
document.getElementById("play-again").addEventListener("click",reset);
document.getElementById("hint").addEventListener("click",()=>{state.showHint=!state.showHint;render();});
reset();
