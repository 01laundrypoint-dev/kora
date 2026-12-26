let all=[],side='',share=null,rate=0.15;
const soon=[['F104','Wrap dress','👗'],['F118','Block heels','👠'],['F131','Shoulder bag','👜'],['M207','Linen shirt','👔'],['M215','Sneakers','👟'],['M230','Cap','🧢'],['U015','Sunglasses','🕶️']];
const msg=t=>{$('msg').textContent=t};
const colour=c=>c[0]==='M'?'#0F6C80':c[0]==='F'?'#8E1F55':'#F2A900';
const emoji=c=>(soon.find(s=>s[0]===c)||[])[2]||(c[0]==='F'?'👗':c[0]==='M'?'👔':'🛍️');
const inSide=c=>!side||c[0]===side||c[0]==='U';
function pic(code,p){const d=el('div',{className:'pic'}),img=p&&p.media.find(m=>m.kind==='image');d.style.setProperty('--c',colour(code));d.append(img?el('img',{src:fileUrl(img.path),alt:p.name,loading:'lazy'}):emoji(code));return d}
const tag=t=>el('span',{className:'tag',textContent:t});
const priceOf=p=>{const code=share&&share.product===p.code?share.code:null,extra=code?Math.round(p.price_ngn*rate):0;return{code,extra,total:Number(p.price_ngn)+extra}};
function open_(...nodes){$('body').replaceChildren(...nodes);if(!$('dlg').open)$('dlg').showModal()}
function view(p){const {code,extra,total}=priceOf(p),vs=p.variants.filter(v=>v.stock>0);
  const pick=el('select',{ariaLabel:'Size and colour'},...vs.map(v=>el('option',{value:v.id,textContent:`${v.size} ${v.colour}`}))),done=el('p',{role:'status'});
  const add=el('button',{textContent:vs.length?'Add to cart':'Sold out',disabled:!vs.length,onclick:()=>{const c=getCart();c.push({variant_id:pick.value,qty:1,share_code:code,name:`${p.code} ${p.name}, ${pick.selectedOptions[0].textContent}`,price:total});setCart(c);done.replaceChildren('Added. ',el('a',{href:'account.html',textContent:'Go to your cart'}))}});
  open_(el('h2',{textContent:p.name}),tag(code||p.code),el('p',{textContent:p.description||''}),el('p',{textContent:`Price: ${naira(p.price_ngn)}${code?`. Promoter markup: ${naira(extra)}`:''}`}),el('p',{},el('strong',{textContent:'Total: '+naira(total)})),...(vs.length?[pick,' ']:[]),add,done)}
async function promote(p){const out=el('div'),go=el('button',{textContent:'Get my share code',onclick:async()=>{
    if(!(await db.auth.getSession()).data.session)return out.replaceChildren(el('a',{href:'account.html',textContent:'Sign in first'}));
    const {data,error}=await db.rpc('get_share_code',{product:p.id});out.replaceChildren(error?el('p',{textContent:error.message}):el('p',{},'Your share code: ',tag(data)))}});
  open_(el('h2',{textContent:'Promote '+p.name}),el('p',{textContent:`You earn ${naira(p.price_ngn*rate)} on each sale. You need to have received this item first.`}),go,out)}
function show(list){$('grid').replaceChildren(...list.map(p=>el('article',{className:'item'},pic(p.code,p),tag(p.code),el('h3',{textContent:p.name}),el('div',{textContent:naira(priceOf(p).total)}),el('button',{textContent:'View',onclick:()=>view(p)}),' ',el('button',{className:'link',textContent:'Promote and earn',onclick:()=>promote(p)}))))}
function render(){
  if(!all.length){msg('Our first pieces are coming soon.');$('grid').replaceChildren(...soon.filter(s=>inSide(s[0])).map(([c,n])=>el('article',{className:'item'},pic(c),tag(c),el('h3',{textContent:n}),el('div',{textContent:'Coming soon'}))));return}
  msg(side==='F'?'Her side':side==='M'?'His side':'Choose a side, or type a code.');show(all.filter(p=>inSide(p.code)))}
const doors=document.querySelectorAll('.door');
function pickSide(s){side=s;doors.forEach(x=>x.setAttribute('aria-pressed',x.dataset.s===s));document.documentElement.style.setProperty('--side',s==='F'?'#8E1F55':s==='M'?'#0F4C5C':'#241A26');render()}
doors.forEach(d=>d.onclick=()=>pickSide(side===d.dataset.s?'':d.dataset.s));
$('close').onclick=()=>$('dlg').close();
$('search').onsubmit=async e=>{e.preventDefault();let q=$('q').value.trim().toUpperCase();share=null;if(!q)return render();
  if(q.includes('-')){const {data,error}=await db.rpc('find_share_code',{q});if(error)return msg('Search failed. Please try again.');if(data)share={code:q,product:data};q=data}
  const f=all.filter(p=>p.code===q);if(!f.length){render();return msg('No item has that code. Check it and try again.')}msg(share?'Promoter code found.':'Found '+q);show(f)};
db.from('products').select('*,media(*),variants(*)').eq('active',true).then(({data,error})=>{if(error)return msg('Products could not load. Refresh to try again.');all=data;render();
  const clips=all.flatMap(p=>p.media.filter(m=>m.kind==='video').map(m=>el('div',{},el('video',{src:fileUrl(m.path),controls:true,playsInline:true,preload:'metadata'}),tag(p.code),el('button',{className:'link',textContent:'Shop '+p.name,onclick:()=>view(p)}))));
  $('clips').replaceChildren(...clips);$('novid').hidden=clips.length>0;clips.forEach(c=>c.firstChild.style.display='block')});
db.rpc('markup_rate').then(({data})=>{if(data)rate=Number(data)});