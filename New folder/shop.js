let all=[],side='';
function show(list,empty){
  $('msg').textContent=list.length?'Each yellow tag is the product code.':empty;
  $('grid').replaceChildren(...list.map(p=>{
    const media=p.media.map(m=>m.kind==='image'?el('img',{src:fileUrl(m.path),alt:p.name,loading:'lazy'}):el('video',{src:fileUrl(m.path),controls:true,preload:'none'}));
    const sizes=p.variants.filter(v=>v.stock>0).map(v=>`${v.size} ${v.colour}`).join(', ');
    return el('article',{className:'card'},...media,el('span',{className:'tag',textContent:p.code}),el('h3',{textContent:p.name}),el('p',{textContent:p.description||''}),el('strong',{textContent:naira(p.price_ngn)}),el('p',{textContent:sizes?'Available: '+sizes:'Sold out'}));
  }));
}
const bySide=()=>show(all.filter(p=>!side||p.code[0]===side||p.code[0]==='U'),'No products here yet. Please check back soon.');
document.querySelectorAll('.sides button').forEach(b=>b.onclick=()=>{side=b.dataset.s;document.querySelectorAll('.sides button').forEach(x=>x.setAttribute('aria-pressed',x===b));bySide()});
$('search').onsubmit=async e=>{e.preventDefault();let q=$('q').value.trim().toUpperCase();if(!q)return bySide();
  if(q.includes('-')){const {data,error}=await db.rpc('find_share_code',{q});if(error)return show([],'Search failed. Please try again.');q=data}
  show(all.filter(p=>p.code===q),'No item has that code. Check it and try again.')};
db.from('products').select('*,media(*),variants(*)').eq('active',true).then(({data,error})=>{if(error)return show([],'Products could not load. Refresh to try again.');all=data;bySide()});
