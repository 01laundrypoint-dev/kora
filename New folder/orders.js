const act=async q=>{const {error}=await q;if(error)return say(error.message);say('Saved.');await money()};
async function money(){
  const orders=must(await db.from('orders').select('*,profiles(full_name,phone),order_items(qty,share_code,variants(size,colour,products(code,name)))').order('created_at',{ascending:false}));
  const profit=must(await db.from('order_profit').select('*'));
  const spent=must(await db.from('expenses').select('amount_ngn,order_id'));
  const done=profit.filter(p=>['paid','shipped','delivered'].includes(p.status));
  const sum=(list,k)=>list.reduce((t,x)=>t+Number(x[k]),0);
  const general=sum(spent.filter(x=>!x.order_id),'amount_ngn');
  const closed=sum(profit.filter(p=>['returned','cancelled'].includes(p.status)),'extra_ngn');
  $('totals').textContent=`Sales ${naira(sum(done,'total_ngn'))}. Landed cost ${naira(sum(done,'landed_ngn'))}. Promoters ${naira(sum(done,'promoter_ngn'))}. Order expenses ${naira(sum(done,'extra_ngn')+closed)}. General expenses ${naira(general)}. Net profit ${naira(sum(done,'profit_ngn')-closed-general)}.`;
  fill('orders',orders.map(o=>{const p=profit.find(x=>x.id===o.id);
    const status=el('select',{ariaLabel:'Order status',disabled:['returned','cancelled'].includes(o.status),onchange:()=>act(db.from('orders').update({status:status.value}).eq('id',o.id))},...['pending_payment','paid','shipped','delivered','returned','cancelled'].map(s=>el('option',{value:s,textContent:s.replace('_',' '),selected:s===o.status})));
    const amount=el('input',{type:'number',min:1,placeholder:'Expense ₦',ariaLabel:'Expense amount'}),reason=el('input',{placeholder:'Reason',ariaLabel:'Expense reason'});
    return el('div',{className:'box'},el('strong',{textContent:`${o.profiles?.full_name||'No name'}, ${o.profiles?.phone||'no phone'}`}),el('span',{textContent:o.address}),
      ...o.order_items.map(i=>el('span',{textContent:`${i.qty} × ${i.variants.products.code} ${i.variants.products.name}, ${i.variants.size} ${i.variants.colour}${i.share_code?' via '+i.share_code:''}`})),
      el('span',{textContent:`Total ${naira(o.total_ngn)}. Profit ${p?naira(p.profit_ngn):'n/a'}`}),status,amount,reason,
      el('button',{textContent:'Add expense',onclick:()=>amount.value>0&&reason.value?act(db.from('expenses').insert({order_id:o.id,amount_ngn:amount.value,reason:reason.value})):say('Enter an amount and a reason.')}))}),'No orders yet.');
  const due=must(await db.from('earnings').select('*,profiles(full_name,phone)').is('paid_at',null));
  fill('payouts',due.map(d=>{const ready=new Date(d.available_at)<=new Date();return el('p',{},`${d.profiles?.full_name||'No name'} (${d.profiles?.phone||'no phone'}): ${naira(d.amount_ngn)} `,el('button',{textContent:ready?'Mark paid':'Not due yet',disabled:!ready,onclick:()=>act(db.from('earnings').update({paid_at:new Date().toISOString()}).eq('item_id',d.item_id))}))}),'Nothing to pay.')}
$('expense').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);await act(db.from('expenses').insert({amount_ngn:f.get('amount'),reason:f.get('reason')}));e.target.reset()};