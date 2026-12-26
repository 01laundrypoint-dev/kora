const db=supabase.createClient(KORA.url,KORA.key);
const $=id=>document.getElementById(id);
const naira=n=>'₦'+Math.round(n).toLocaleString('en-NG');
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
const fileUrl=path=>db.storage.from('product-media').getPublicUrl(path).data.publicUrl;
const getCart=()=>{try{return JSON.parse(localStorage.getItem('kora_cart'))||[]}catch{return[]}};
const setCart=c=>{try{localStorage.setItem('kora_cart',JSON.stringify(c))}catch{}};
const must=r=>{if(r.error)throw r.error;return r.data};
const fill=(id,nodes,empty)=>$(id).replaceChildren(...(nodes.length?nodes:[el('p',{textContent:empty})]));