const fs=require('fs');
const {SUPABASE_URL:url,SUPABASE_PUBLISHABLE_KEY:key}=process.env;
if(!url||!key||!key.startsWith('sb_publishable_'))throw new Error('Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY (publishable key only) in Netlify');
fs.mkdirSync('dist',{recursive:true});
for(const f of ['index.html','admin.html','style.css','common.js','shop.js','admin.js'])fs.copyFileSync(f,'dist/'+f);
fs.writeFileSync('dist/config.js',`window.KORA=${JSON.stringify({url,key})}`);
