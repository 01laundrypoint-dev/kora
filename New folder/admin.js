let settings;
const say=t=>{$('msg').textContent=t;scrollTo(0,0)};
async function start(){
  const {data:{session}}=await db.auth.getSession();
  if(!session){$('login').hidden=false;$('panel').hidden=true;return}
  const me=must(await db.from('profiles').select('role').eq('id',session.user.id).single());
  if(me.role!=='admin'){await db.auth.signOut();return say('This account is not an admin.')}
  settings=must(await db.from('settings').select('*').single());
  $('login').hidden=true;$('panel').hidden=false;await list();await money();
}
async function list(){
  const data=must(await db.from('products').select('id,code,name,active').order('code'));
  $('list').replaceChildren(...data.map(p=>el('p',{},`${p.code} ${p.name} `,el('button',{textContent:p.active?'Hide from shop':'Show in shop',onclick:async()=>{const r=await db.from('products').update({active:!p.active}).eq('id',p.id);if(r.error)return say(r.error.message);list()}}))));
}
$('login').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);const {error}=await db.auth.signInWithPassword({email:f.get('email'),password:f.get('password')});if(error)return say('Wrong email or password.');say('');start()};
$('out').onclick=async()=>{await db.auth.signOut();start()};
$('add').oninput=()=>{const f=$('add').elements,p=+f.price.value,w=+f.weight.value;if(!p||!w||f.cost.value==='')return;
  const landed=(+f.cost.value+w*settings.ship_usd_kg)*settings.fx_ngn+w*settings.clear_ngn_kg;
  $('calc').textContent=`Landed cost ${naira(landed)}. Profit ${naira(p-landed)} per item.`};
$('add').onsubmit=async e=>{e.preventDefault();const form=e.target,f=new FormData(form),btn=form.querySelector('button');btn.disabled=true;say('Saving…');let id;
  try{
    id=must(await db.from('products').insert({code:f.get('code').toUpperCase(),name:f.get('name'),description:f.get('description'),price_ngn:f.get('price'),weight_kg:f.get('weight')}).select('id').single()).id;
    must(await db.from('product_costs').insert({product_id:id,cost_usd:f.get('cost')}));
    must(await db.from('variants').insert(f.get('size').split(',').map(s=>s.trim()).filter(Boolean).map(size=>({product_id:id,size,colour:f.get('colour'),stock:f.get('stock')}))));
    for(const [field,kind] of [['photo','image'],['video','video']]){const file=f.get(field);if(!file.size)continue;
      const path=`${id}/${crypto.randomUUID()}.${file.name.split('.').pop().toLowerCase()}`;
      must(await db.storage.from('product-media').upload(path,file));
      must(await db.from('media').insert({product_id:id,kind,path}))}
    must(await db.from('products').update({active:true}).eq('id',id));
    form.reset();say('Saved. The product is now in your shop.');await list();
  }catch(err){if(id)await db.from('products').delete().eq('id',id);say(err.code==='23505'?'That code is already used. Choose another.':'Not saved: '+err.message)}
  btn.disabled=false};
addEventListener('DOMContentLoaded',()=>start().catch(e=>say('Could not load: '+e.message)));