const fs=require('fs'),nm=process.env.NODE_MODULES||'';
const {minify}=require(nm+'terser'),csso=require(nm+'csso');
const V='1.0.0';
const css=csso.minify(fs.readFileSync('src/style.css','utf8')).css;
const src='(function(){if(!document.getElementById("khr-css")){var a=document.createElement("style");a.id="khr-css";a.textContent='+JSON.stringify(css)+';document.head.appendChild(a)}\n'+fs.readFileSync('src/harita-veri.js','utf8')+'\n'+fs.readFileSync('src/app.js','utf8')+'\n})();';
minify(src,{compress:true,mangle:true,format:{comments:false}}).then(r=>{fs.writeFileSync('dist/khr.min.js','/*! Kartvizit Sepeti Referans Haritası v'+V+' · MIT · https://github.com/msarikayapro/kartvizitsepeti-referans-haritasi · İl sınırları: cihadturhan/tr-geojson · İlçe koordinatları: nihatyldz42/turkiye_il_ilce_koordinat_verileri_json */\n'+r.code+'\n');console.log(fs.statSync('dist/khr.min.js').size)});
