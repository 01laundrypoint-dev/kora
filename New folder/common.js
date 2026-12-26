const db=supabase.createClient(KORA.url,KORA.key);
const $=id=>document.getElementById(id);
const naira=n=>'₦'+Math.round(n).toLocaleString('en-NG');
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
const fileUrl=path=>db.storage.from('product-media').getPublicUrl(path).data.publicUrl;
