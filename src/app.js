/* Kartvizit Sepeti Referans Haritası — MIT */
(function(){
"use strict";
var BETIK=(document.currentScript&&document.currentScript.src)||"",AYAR=window.KHR_AYAR||{},ARSIV=AYAR.arsiv!=null?AYAR.arsiv:(BETIK?BETIK.replace(/[^\/]+$/,"arsiv.json"):""),API=(AYAR.api||"https://www.reklampro.com.tr/kspanel/api/public/referanslar").replace(/\/$/,""),WA=AYAR.whatsapp||"905510208951";
var RENK=["#d6336c","#34495e","#0b7285","#2b8a3e","#e8590c","#8d6e3f","#5f3dc4","#1971c2","#087f5b","#c2255c","#868e96","#b08900","#6741d9"];
var AY=["Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl","Eki","Kas","Ara"],NS="http://www.w3.org/2000/svg",H=KHR_HARITA,W=H.w,HH=H.h;
H.iller.forEach(function(il){if(il.ad==="Afyon")il.ad="Afyonkarahisar";if(il.ad==="K. Maraş"||il.ad==="K.Maraş")il.ad="Kahramanmaraş"});
function kucuk(s){return String(s).replace(/I/g,"ı").replace(/İ/g,"i").toLowerCase()}
function norm(s){return kucuk(s).replace(/ı/g,"i").replace(/ş/g,"s").replace(/ğ/g,"g").replace(/ü/g,"u").replace(/ö/g,"o").replace(/ç/g,"c").replace(/[âîû]/g,function(c){return{"â":"a","î":"i","û":"u"}[c]}).replace(/[^a-z0-9]/g,"")}
function slug(s){return kucuk(s).replace(/ı/g,"i").replace(/ş/g,"s").replace(/ğ/g,"g").replace(/ü/g,"u").replace(/ö/g,"o").replace(/ç/g,"c").replace(/â/g,"a").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}
var ULKE=[];
function ilAd(i){return i<-1?ULKE[-2-i]:i<0?"Diğer":H.iller[i].ad}
function kac(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function sayi(n){return n.toLocaleString("tr-TR")}
function ayYaz(t){var p=String(t||"").split("-");return p.length>1?AY[+p[1]-1]+" "+p[0]:""}
function gorsel(k,b){return API+"/gorsel/"+encodeURIComponent(k)+"?b="+(b||"k")}

function kur(root){
  if(root.dataset.khr)return;root.dataset.khr="1";
  var m=/stil-ks-hs-([a-z0-9-]+)/.exec(root.className),gomSek=root.getAttribute("data-sektor")||(m&&m[1])||"";
  root.classList.add("khr");if(gomSek)root.classList.add("khr-gomulu");
  root.innerHTML='<div class="khr-durum">Referans haritası yükleniyor…</div>';
  function al(u){return u?fetch(u,{credentials:"omit"}).then(function(r){if(!r.ok)throw r.status;return r.json()}).catch(function(){return null}):Promise.resolve(null)}
  Promise.all([al(API),al(ARSIV)]).then(function(a){
    var j=a[0]&&a[0].kayitlar?a[0]:{kayitlar:[]},ars=Array.isArray(a[1])?a[1]:[];
    if(!j.kayitlar.length&&!ars.length)throw 0;baslat(root,j,gomSek,ars)
  }).catch(function(){root.innerHTML='<div class="khr-durum">Referans haritamız şu an güncelleniyor. Lütfen daha sonra tekrar deneyiniz.</div>'});
}

var VSEK=["Kuaför & Güzellik","Otomotiv","Emlak & İnşaat","Sağlık","Yeme & İçme","Mobilya & Yapı Malzemeleri","Hukuk & Finans","Teknik & Elektrik","Nakliyat & Turizm","Mağaza & Hizmet","Diğer"];
function baslat(root,J,gomSek,ARS){
  var SEK=(J.sektorler&&J.sektorler.length)?J.sektorler:VSEK.map(function(a,i){return{id:"v"+i,ad:a,slug:slug(a)}}),URN=J.urunler||[],sekI={},urnAd={};
  SEK.forEach(function(s,i){sekI[s.id]=i});URN.forEach(function(u){urnAd[u.id]=u.ad});
  var ilP={},ilN={};H.iller.forEach(function(il,i){ilP[il.p]=i;ilN[norm(il.ad)]=i});
  /* kayıtlar → konum */
  var V=[],grup={},gomI=-1,varmi={};
  if(gomSek)SEK.forEach(function(s,i){if(s.slug===gomSek)gomI=i});
  var arsS=VSEK.map(function(a){var n=norm(a).slice(0,5),b=-1;SEK.forEach(function(s,i){if(norm(s.ad).slice(0,5)===n)b=i});return b});
  J.kayitlar.forEach(function(k){
    if(gomSek&&gomI>=0&&sekI[k.sektor]!==gomI)return;
    var i=ilP[k.il];if(i==null)i=ilN[norm(k.il_adi||"")];if(i==null)return;
    var il=H.iller[i],ic=k.ilce?il.i[norm(k.ilce)]:null,a=i+"|"+(ic?norm(k.ilce):"");
    var r={id:k.id,ad:k.ad||"",il:i,ilce:k.ilce||"",s:sekI[k.sektor]!=null?sekI[k.sektor]:-1,u:k.urunler||[],ay:k.ay,son:k.son||"",n:k.is_sayisi||1,g:k.gorseller||[],cx:(ic||il.c)[0],cy:(ic||il.c)[1],dar:!!ic};
    (grup[a]=grup[a]||[]).push(r);V.push(r);varmi[norm(r.ad)+"|"+i]=1;
  });
  ULKE.length=0;(ARS||[]).forEach(function(k){if(typeof k[1]==="string"&&ULKE.indexOf(k[1])<0)ULKE.push(k[1])});ULKE.sort(function(a,b){return a.localeCompare(b,"tr")});
  var adlar={};V.forEach(function(r){adlar[norm(r.ad)]=1});
  (ARS||[]).forEach(function(k,j){
    var i=typeof k[1]==="string"?-2-ULKE.indexOf(k[1]):k[1]===0?-1:ilP[k[1]];if(i==null)return;var s=arsS[k[2]];if(s==null)s=-1;
    if(gomSek&&(gomI<0||s!==gomI))return;
    var key=norm(k[0])+"|"+i;if(varmi[key]||(i===-1&&adlar[norm(k[0])]))return;varmi[key]=1;
    if(i<0){V.push({id:"a"+("0000"+j).slice(-5),ad:k[0],il:i,ilce:"",s:s,u:[],ay:k[4]||"",son:"",n:1,g:[]});return}
    var il=H.iller[i],ic=k[3]?il.i[norm(k[3])]:null,a=i+"|"+(ic?norm(k[3]):"");
    var r={id:"a"+("0000"+j).slice(-5),ad:k[0],il:i,ilce:ic?k[3]:"",s:s,u:[],ay:k[4]||"",son:"",n:1,g:[],cx:(ic||il.c)[0],cy:(ic||il.c)[1],dar:!!ic};
    if(!ic&&k[5]!=null){r.x=k[5];r.y=k[6];V.push(r);return}
    (grup[a]=grup[a]||[]).push(r);V.push(r);
  });
  Object.keys(grup).forEach(function(a){var G=grup[a],bb=H.iller[G[0].il].bb,R=Math.min(bb[2]-bb[0],bb[3]-bb[1])*(G[0].dar?.12:.26),st=Math.min(G[0].dar?.75:1.1,R/Math.sqrt(G.length));G.sort(function(x,y){return(y.g.length>0)-(x.g.length>0)||(x.id<y.id?-1:1)}).forEach(function(r,j){var ad=st*Math.sqrt(j),ac=j*2.39996;r.x=+(r.cx+ad*Math.cos(ac)).toFixed(2);r.y=+(r.cy+ad*Math.sin(ac)).toFixed(2)})});
  if(!V.length){root.innerHTML='<div class="khr-durum">Referans haritamız şu an güncelleniyor. Lütfen daha sonra tekrar deneyiniz.</div>';return}
  function sekAd(r){return r.s>=0?SEK[r.s].ad:""}
  function renk(r){return r.s>=0?RENK[r.s%RENK.length]:"#868e96"}

  var ilSay=0,ulSay=0,gor0={};V.forEach(function(r){if(!gor0[r.il]){gor0[r.il]=1;if(r.il>=0)ilSay++;else if(r.il<-1)ulSay++}});
  root.innerHTML=
   '<p class="khr-ozet">Türkiye\'nin <b>'+ilSay+'</b> ilinde'+(ulSay?' ve <b>'+ulSay+'</b> ülkede':'')+' <b>'+sayi(V.length)+'</b> işletme'+(gomSek&&SEK.length===1?' ('+kac(SEK[0].ad)+')':'')+' baskısını bize emanet etti</p>'+
   '<div class="khr-yeni" hidden><h3></h3><div class="khr-serit"></div></div>'+
   '<div class="khr-filtre"><input class="khr-ara" type="search" placeholder="İşletme, il ya da sektör arayınız" aria-label="İşletme ara"><select class="khr-ilsec" aria-label="İl seçiniz"><option value="">Tüm Türkiye</option></select><select class="khr-urn" aria-label="Ürün seçiniz"><option value="">Tüm ürünler</option></select><div class="khr-cipler" role="group" aria-label="Sektör"></div></div>'+
   '<div class="khr-govde"><div class="khr-hk"><svg class="khr-svg" role="img" aria-label="Türkiye referans haritası"><g class="khr-gil"></g><g class="khr-gbal"></g><g class="khr-gpin"></g><g class="khr-get"></g></svg><button class="khr-geri" hidden>← Tüm Türkiye</button><div class="khr-arac"><button class="khr-zart" aria-label="Yakınlaş">+</button><button class="khr-zeks" aria-label="Uzaklaş">−</button></div><div class="khr-ilad" hidden></div><div class="khr-gost"><span>Az</span><i style="background:var(--i1)"></i><i style="background:var(--i2)"></i><i style="background:var(--i3)"></i><i style="background:var(--i4)"></i><span>Çok referans</span></div><div class="khr-ipucu" hidden></div></div>'+
   '<aside class="khr-panel"><div class="khr-dk" hidden></div><div class="khr-pb"><div><h3 class="khr-pbas"></h3><small class="khr-palt"></small></div><button class="khr-kopya" hidden>Bağlantıyı kopyala</button></div><div class="khr-liste"></div><div class="khr-cta"><span>İşletmeniz de haritada yer alsın.</span><a class="khr-wa" target="_blank" rel="noopener" href="https://wa.me/'+WA+'?text='+encodeURIComponent("Merhaba, referans haritanızı inceledim. Sipariş vermek istiyorum.")+'">Sipariş verin</a></div></aside></div>';
  function q(c){return root.querySelector(".khr-"+c)}
  var svg=q("svg"),gIl=q("gil"),gBal=q("gbal"),gPin=q("gpin"),gEt=q("get"),hk=q("hk"),ipucu=q("ipucu");
  var view={x:0,y:0,w:1000},d={il:null,q:"",sek:-1,urn:"",sel:null},gor=[],pinler=[],vur=-1,az=window.matchMedia("(prefers-reduced-motion:reduce)").matches;

  gIl.innerHTML=H.iller.map(function(il){return'<path class="khr-il" d="'+il.d+'"><title>'+kac(il.ad)+'</title></path>'}).join("");
  q("ilsec").insertAdjacentHTML("beforeend",H.iller.map(function(il,i){return[il.ad,i]}).filter(function(x){return gor0[x[1]]}).sort(function(a,b){return a[0].localeCompare(b[0],"tr")}).map(function(x){return'<option value="'+x[1]+'">'+kac(x[0])+'</option>'}).join("")+(gor0[-1]?'<option value="-1">Diğer (ili belirtilmemiş)</option>':"")+(ulSay?'<optgroup label="Yurt dışı">'+ULKE.map(function(u,j){return gor0[-2-j]?'<option value="'+(-2-j)+'">'+kac(u)+'</option>':""}).join("")+'</optgroup>':""));
  var varU={};V.forEach(function(r){r.u.forEach(function(u){varU[u]=1})});
  q("urn").insertAdjacentHTML("beforeend",URN.filter(function(u){return varU[u.id]}).map(function(u){return'<option value="'+kac(u.id)+'">'+kac(u.ad)+'</option>'}).join(""));
  if(q("urn").options.length<3)q("urn").hidden=true;
  var varS={};V.forEach(function(r){if(r.s>=0)varS[r.s]=1});
  if(gomSek||Object.keys(varS).length<2)q("cipler").hidden=true;
  else q("cipler").innerHTML=SEK.map(function(s,i){return varS[i]?'<button class="khr-cip" data-s="'+i+'" aria-pressed="false"><i style="background:'+RENK[i%RENK.length]+'"></i>'+kac(s.ad)+'</button>':""}).join("");

  /* yeni eklenenler şeridi */
  (function(){var gs=V.filter(function(r){return r.g.length&&r.son}).sort(function(a,b){return a.son<b.son?1:-1});if(gs.length<4)return;
    var es=new Date(Date.now()-7*864e5).toISOString().slice(0,10),hf=gs.filter(function(r){return r.son>=es}),ls=hf.length>=4?hf:gs;
    q("yeni").hidden=false;q("yeni").firstChild.textContent=hf.length>=4?"Bu hafta eklenenler":"Son eklenenler";
    q("serit").innerHTML=ls.slice(0,14).map(function(r){return'<button class="khr-yk" data-i="'+V.indexOf(r)+'"><img loading="lazy" alt="'+kac(r.ad)+' baskı örneği" src="'+gorsel(r.g[0])+'"><b>'+kac(r.ad)+'</b><small>'+kac(ilAd(r.il))+'</small></button>'}).join("")})();

  function kap(){var r=svg.getBoundingClientRect();return{w:r.width||1,h:r.height||1,l:r.left,t:r.top}}
  function uygula(){var k=kap(),h=view.w*k.h/k.w;svg.setAttribute("viewBox",view.x+" "+view.y+" "+view.w+" "+h);olcek()}
  function sigdir(bb,pay){var k=kap(),bw=bb[2]-bb[0]+pay*2,bh=bb[3]-bb[1]+pay*2,w=Math.max(bw,bh*k.w/k.h),h=w*k.h/k.w;return{x:(bb[0]+bb[2])/2-w/2,y:(bb[1]+bb[3])/2-h/2,w:w}}
  var anim=0;
  function git(h){cancelAnimationFrame(anim);if(az){view=h;uygula();return}var b={x:view.x,y:view.y,w:view.w},t0=performance.now();(function ad(t){var p=Math.min(1,(t-t0)/380),e=1-Math.pow(1-p,3);view={x:b.x+(h.x-b.x)*e,y:b.y+(h.y-b.y)*e,w:b.w+(h.w-b.w)*e};uygula();if(p<1)anim=requestAnimationFrame(ad)})(t0)}
  function yakin(f,cx,cy){var k=kap(),h=view.w*k.h/k.w;if(cx==null){cx=view.x+view.w/2;cy=view.y+h/2}var w=Math.min(1400,Math.max(6,view.w*f)),o=w/view.w;view={x:cx-(cx-view.x)*o,y:cy-(cy-view.y)*o,w:w};uygula()}
  function nokta(e){var k=kap();return[view.x+(e.clientX-k.l)/k.w*view.w,view.y+(e.clientY-k.t)/k.w*view.w]}

  var bekle=0;
  function olcek(){if(bekle)return;bekle=requestAnimationFrame(function(){bekle=0;
    var k=kap(),s=view.w/k.w,h=view.w*k.h/k.w,i,p;
    gIl.style.strokeWidth=.8*s;
    for(i=0;i<gBal.children.length;i++){var g=gBal.children[i],n=+g.getAttribute("data-n");g.firstChild.setAttribute("r",(9+Math.sqrt(n)*1.15)*s);g.lastChild.style.fontSize=(n>99?9.5:10.5)*s+"px"}
    for(i=0;i<pinler.length;i++){p=pinler[i];p.el.setAttribute("r",(p.i===d.sel?8:5.5)*s);p.el.style.strokeWidth=1.5*s}
    var kon=[],html="",sira=pinler.slice().sort(function(a,b){return(b.i===d.sel)-(a.i===d.sel)||(b.i===vur)-(a.i===vur)||(V[b.i].g.length>0)-(V[a.i].g.length>0)||V[b.i].n-V[a.i].n}),fs=11.5*s;
    for(i=0;i<sira.length&&kon.length<140;i++){p=sira[i];var r=V[p.i],x=r.x,y=r.y;if(x<view.x||x>view.x+view.w||y<view.y||y>view.y+h)continue;
      var b=[x+8*s,y-7*s,x+(8+r.ad.length*6.6)*s,y+7*s],cak=false;
      if(p.i!==d.sel&&p.i!==vur)for(var j=0;j<kon.length;j++){var c=kon[j];if(b[0]<c[2]&&b[2]>c[0]&&b[1]<c[3]&&b[3]>c[1]){cak=true;break}}
      if(cak)continue;kon.push(b);html+='<text class="khr-et" x="'+(x+8*s)+'" y="'+(y+4*s)+'" style="font-size:'+fs+'px;stroke-width:'+3*s+'px">'+kac(r.ad)+'</text>'}
    gEt.innerHTML=html})}

  function suz(){var a=kucuk(d.q.trim());gor=[];for(var i=0;i<V.length;i++){var r=V[i];if(d.sek>=0&&r.s!==d.sek)continue;if(d.urn&&r.u.indexOf(d.urn)<0)continue;if(a&&kucuk(r.ad+" "+sekAd(r)+" "+ilAd(r.il)+" "+r.ilce).indexOf(a)<0)continue;gor.push(i)}}
  function ciz(){
    suz();var say=H.iller.map(function(){return 0}),i,r,dgr=0,ul={};
    for(i=0;i<gor.length;i++){var x0=V[gor[i]].il;if(x0===-1)dgr++;else if(x0<0)ul[x0]=(ul[x0]||0)+1;else say[x0]++}
    var mx=Math.max.apply(null,say)||1,e4=Math.max(4,mx*.5),e3=Math.max(3,mx*.2),e2=Math.max(2,mx*.06);
    var gos=d.il!=null?gor.filter(function(x){return V[x].il===d.il}):(gor.length<=220?gor:null);
    for(i=0;i<gIl.children.length;i++){var n=say[i];gIl.children[i].setAttribute("class","khr-il"+(n>=e4?" b4":n>=e3?" b3":n>=e2?" b2":n>0?" b1":"")+(d.il!=null&&d.il>=0?(i===d.il?" sec":" son"):""))}
    var bh="";if(!gos)for(i=0;i<say.length;i++)if(say[i]){var c=H.iller[i].c;bh+='<g class="khr-bal" data-n="'+say[i]+'"><circle cx="'+c[0]+'" cy="'+c[1]+'"/><text x="'+c[0]+'" y="'+c[1]+'">'+say[i]+'</text></g>'}
    gBal.innerHTML=bh;gPin.innerHTML="";pinler=[];
    if(gos)gos.forEach(function(x){r=V[x];if(r.il<0)return;var e=document.createElementNS(NS,"circle");e.setAttribute("cx",r.x);e.setAttribute("cy",r.y);e.setAttribute("fill",renk(r));e.setAttribute("class","khr-pin"+(x===d.sel?" sec":""));e.setAttribute("data-i",x);gPin.appendChild(e);pinler.push({i:x,el:e})});
    svg.classList.toggle("khr-ic",d.il!=null&&d.il>=0);q("geri").hidden=d.il==null;q("gost").hidden=d.il!=null||!!gos;
    q("ilad").hidden=d.il==null;if(d.il!=null)q("ilad").textContent=ilAd(d.il)+" · "+sayi(d.il===-1?dgr:d.il<0?ul[d.il]||0:say[d.il])+" işletme";
    q("ilsec").value=d.il==null?"":d.il;q("kopya").hidden=d.il==null||d.il<0||!!gomSek;
    var L=q("liste"),h="",suzgu=d.q.trim()||d.sek>=0||d.urn;
    if(d.il==null&&!gos){
      q("pbas").textContent="İllere göre referanslar";q("palt").textContent="Bir ile dokununuz, işletmeleri görünüz";
      say.map(function(n,i){return[n,i]}).filter(function(a){return a[0]}).sort(function(a,b){return b[0]-a[0]}).forEach(function(a){h+='<button class="khr-sat" data-il="'+a[1]+'"><b>'+kac(H.iller[a[1]].ad)+'</b><span class="khr-cub"><u style="width:'+Math.max(4,a[0]/mx*100)+'%"></u></span><span class="khr-say">'+sayi(a[0])+'</span></button>'});
      if(dgr)h+='<button class="khr-sat" data-il="-1"><b>Diğer</b><span class="khr-cub"></span><span class="khr-say">'+sayi(dgr)+'</span></button>';
      var uk=Object.keys(ul).sort(function(a,b){return ul[b]-ul[a]});
      if(uk.length)h+='<div class="khr-bos"><b>Yurt dışı</b></div>'+uk.map(function(k){return'<button class="khr-sat" data-il="'+k+'"><b>'+kac(ilAd(+k))+'</b><span class="khr-cub"></span><span class="khr-say">'+sayi(ul[k])+'</span></button>'}).join("");
    }else{
      var ls=(gos||gor).slice().sort(function(x,y){return(V[y].g.length>0)-(V[x].g.length>0)});
      q("pbas").textContent=d.il!=null?ilAd(d.il):(d.q.trim()?"“"+d.q.trim()+"” sonuçları":d.sek>=0?SEK[d.sek].ad:d.urn?urnAd[d.urn]:"Tüm referanslar");
      q("palt").textContent=sayi(ls.length)+" işletme"+(d.il!=null&&suzgu?" · süzülmüş":"");
      ls.slice(0,400).forEach(function(x){r=V[x];h+='<button class="khr-sat" data-i="'+x+'"><i style="background:'+renk(r)+'"></i><span><b>'+kac(r.ad)+'</b><small>'+kac([r.il===-1?(d.il==null?"İli belirtilmemiş":""):d.il==null?ilAd(r.il):r.ilce,sekAd(r)].filter(Boolean).join(" · "))+'</small></span></button>'});
      if(ls.length>400)h+='<div class="khr-bos">'+sayi(ls.length-400)+' işletme daha var. Arama ile daraltabilirsiniz.</div>';
      if(!ls.length)h='<div class="khr-bos">Bu seçimle işletme bulunamadı.</div>';
    }
    L.innerHTML=h;L.scrollTop=0;olcek();
  }
  var dg=0;
  function detay(){
    var D=q("dk");if(d.sel==null){D.hidden=true;D.innerHTML="";return}
    var r=V[d.sel],il=ilAd(r.il),ur=r.u.map(function(u){return urnAd[u]}).filter(Boolean).join(", ");
    var msg=r.g.length?"Merhaba, referans haritanızda "+r.ad+" ("+il+") için yaptığınız tasarımı gördüm. Benzerini istiyorum.":r.il<0?"Merhaba, referans haritanızı inceledim. Sipariş vermek istiyorum.":"Merhaba, referans haritanızı inceledim. "+il+" için sipariş vermek istiyorum.";
    D.hidden=false;dg=0;
    D.innerHTML='<button class="khr-kapat" aria-label="Kapat">×</button>'+(r.g.length?'<div class="khr-dg"><img alt="'+kac(r.ad)+' için basılan iş" src="'+gorsel(r.g[0],"b")+'">'+(r.g.length>1?'<button class="on" aria-label="Önceki görsel">‹</button><button class="ar" aria-label="Sonraki görsel">›</button>':'')+'</div>':'')+
      '<h4>'+kac(r.ad)+'</h4>'+(r.s>=0?'<span class="khr-et2"><i style="background:'+renk(r)+'"></i>'+kac(sekAd(r))+'</span>':'')+
      '<p>'+kac(r.il===-1?"İli belirtilmemiş":r.il<0?ilAd(r.il):[il,r.ilce].filter(Boolean).join(" · "))+(ur?'<br>'+kac(ur):'')+(r.ay?'<br>İlk iş: '+ayYaz(r.ay)+(r.n>1?' · '+r.n+' iş':''):'')+'</p>'+
      '<a class="khr-wa" target="_blank" rel="noopener" href="https://wa.me/'+WA+'?text='+encodeURIComponent(msg)+'">'+(r.g.length?"Bu tasarımın benzerini isteyin":"Siz de sipariş verin")+'</a>'+
      (d.il!==r.il?'<button class="khr-git" data-il="'+r.il+'">'+kac(il)+' referanslarını görün</button>':'');
  }
  function sec(i,kaydir){d.sel=i;pinler.forEach(function(p){p.el.setAttribute("class","khr-pin"+(p.i===i?" sec":""))});detay();olcek();
    if(i!=null&&kaydir&&V[i].il>=0){var r=V[i],k=kap(),h=view.w*k.h/k.w;git({x:r.x-view.w/2,y:r.y-h/2,w:view.w})}}
  function ilAc(i,hashsiz){d.il=i;d.sel=null;detay();ciz();
    if(i==null||i<0)git(sigdir([0,0,W,HH],10));else{var bb=H.iller[i].bb;git(sigdir(bb,(bb[2]-bb[0])*.12+2))}
    if(!hashsiz&&!gomSek)try{history.replaceState(null,"",i==null?location.pathname+location.search:"#"+slug(ilAd(i)))}catch(e){}}
  function hashOku(){if(gomSek)return;var h=location.hash.replace("#","");if(!h){return}if(h==="diger"){if(d.il!==-1)ilAc(-1,true);return}for(var u=0;u<ULKE.length;u++)if(slug(ULKE[u])===h){if(d.il!==-2-u)ilAc(-2-u,true);return}for(var i=0;i<H.iller.length;i++)if(slug(H.iller[i].ad)===h&&gor0[i]){if(d.il!==i)ilAc(i,true);return}}
  function recAc(i){if(d.il!==V[i].il)ilAc(V[i].il);sec(i,true);try{hk.scrollIntoView({block:"nearest",behavior:az?"auto":"smooth"})}catch(e){}}

  var ptr={},kaydi=false,ilk=null;
  svg.addEventListener("pointerdown",function(e){ptr[e.pointerId]=[e.clientX,e.clientY];kaydi=false;ilk=[e.clientX,e.clientY]});
  function hareket(e){if(!ptr[e.pointerId])return;var ids=Object.keys(ptr),k=kap(),s=view.w/k.w;
    if(ids.length===1){var o=ptr[e.pointerId];if(!kaydi&&Math.hypot(e.clientX-ilk[0],e.clientY-ilk[1])<6)return;kaydi=true;svg.classList.add("khr-sur");gizle();view.x-=(e.clientX-o[0])*s;view.y-=(e.clientY-o[1])*s;ptr[e.pointerId]=[e.clientX,e.clientY];uygula()}
    else if(ids.length===2){var a=ptr[ids[0]],b=ptr[ids[1]],d0=Math.hypot(a[0]-b[0],a[1]-b[1]);ptr[e.pointerId]=[e.clientX,e.clientY];a=ptr[ids[0]];b=ptr[ids[1]];var d1=Math.hypot(a[0]-b[0],a[1]-b[1]);kaydi=true;if(d0>0&&d1>0){var mm=nokta({clientX:(a[0]+b[0])/2,clientY:(a[1]+b[1])/2});yakin(d0/d1,mm[0],mm[1])}}}
  function birak(e){delete ptr[e.pointerId];svg.classList.remove("khr-sur")}
  window.addEventListener("pointermove",hareket);window.addEventListener("pointerup",birak);window.addEventListener("pointercancel",birak);
  svg.addEventListener("wheel",function(e){if(!e.ctrlKey&&d.il==null)return;e.preventDefault();var mm=nokta(e);yakin(e.deltaY>0?1.2:1/1.2,mm[0],mm[1])},{passive:false});
  svg.addEventListener("click",function(e){if(kaydi)return;var t=e.target;
    if(t.classList.contains("khr-pin")){sec(+t.getAttribute("data-i"));gizle();return}
    if(t.classList.contains("khr-il")){var i=[].indexOf.call(gIl.children,t);if(i!==d.il)ilAc(i);else sec(null)}});
  function goster(e,i){if(e.pointerType==="touch")return;var r=V[i],k=hk.getBoundingClientRect();
    if(ipucu.getAttribute("data-i")!==String(i)){ipucu.setAttribute("data-i",i);ipucu.innerHTML=(r.g.length?'<img alt="" src="'+gorsel(r.g[0])+'">':'')+"<strong>"+kac(r.ad)+"</strong><span>"+kac([sekAd(r),ilAd(r.il)].filter(Boolean).join(" · "))+"</span>"}
    ipucu.hidden=false;var x=e.clientX-k.left+14,y=e.clientY-k.top+14,ih=Math.max(ipucu.offsetHeight,r.g.length?210:60);if(x+240>k.width)x=e.clientX-k.left-244;if(y+ih+8>k.height)y=Math.max(6,e.clientY-k.top-ih-14);ipucu.style.left=Math.max(6,x)+"px";ipucu.style.top=y+"px"}
  function gizle(){ipucu.hidden=true}
  gPin.addEventListener("pointerover",function(e){var i=e.target.getAttribute("data-i");if(i!=null)goster(e,+i)});
  gPin.addEventListener("pointermove",function(e){var i=e.target.getAttribute("data-i");if(i!=null&&!ipucu.hidden)goster(e,+i)});
  gPin.addEventListener("pointerout",gizle);
  gIl.addEventListener("pointermove",function(e){if(d.il!=null||e.pointerType==="touch")return;var i=[].indexOf.call(gIl.children,e.target);if(i<0)return;q("ilad").hidden=false;q("ilad").textContent=H.iller[i].ad});
  gIl.addEventListener("pointerleave",function(){if(d.il==null)q("ilad").hidden=true});

  q("zart").onclick=function(){yakin(1/1.5)};q("zeks").onclick=function(){yakin(1.5)};
  q("geri").onclick=function(){ilAc(null)};
  q("ilsec").onchange=function(){ilAc(this.value===""?null:+this.value)};
  q("urn").onchange=function(){d.urn=this.value;d.sel=null;detay();ciz()};
  var at=0;q("ara").oninput=function(){var v=this.value;clearTimeout(at);at=setTimeout(function(){d.q=v;d.sel=null;detay();ciz()},160)};
  q("cipler").onclick=function(e){var b=e.target.closest(".khr-cip");if(!b)return;var s=+b.getAttribute("data-s");d.sek=d.sek===s?-1:s;d.sel=null;detay();[].forEach.call(this.children,function(c){c.setAttribute("aria-pressed",+c.getAttribute("data-s")===d.sek)});ciz()};
  q("liste").onclick=function(e){var b=e.target.closest(".khr-sat");if(!b)return;var a=b.getAttribute("data-il");if(a!=null){ilAc(+a);return}var i=+b.getAttribute("data-i");if(!pinler.some(function(p){return p.i===i}))ilAc(V[i].il);sec(i,true)};
  q("liste").addEventListener("pointerover",function(e){var b=e.target.closest(".khr-sat"),a=b&&b.getAttribute("data-i"),i=a!=null?+a:-1;if(i!==vur){vur=i;olcek()}});
  q("liste").addEventListener("pointerleave",function(){if(vur!==-1){vur=-1;olcek()}});
  q("serit").onclick=function(e){var b=e.target.closest(".khr-yk");if(b)recAc(+b.getAttribute("data-i"))};
  q("dk").onclick=function(e){if(e.target.closest(".khr-kapat")){sec(null);return}var g=e.target.closest(".khr-git");if(g){var i=d.sel;ilAc(+g.getAttribute("data-il"));sec(i,true);return}
    var b=e.target.closest(".khr-dg button");if(b){var r=V[d.sel];dg=(dg+(b.className==="ar"?1:r.g.length-1))%r.g.length;q("dg").firstChild.src=gorsel(r.g[dg],"b")}};
  q("kopya").onclick=function(){var b=this,u=location.href.split("#")[0]+"#"+slug(H.iller[d.il].ad);function y(t){b.textContent=t;setTimeout(function(){b.textContent="Bağlantıyı kopyala"},1600)}try{navigator.clipboard.writeText(u).then(function(){y("Kopyalandı")},function(){y("Kopyalanamadı")})}catch(e){y("Kopyalanamadı")}};
  window.addEventListener("hashchange",hashOku);
  if(window.ResizeObserver)new ResizeObserver(function(){uygula()}).observe(svg);else window.addEventListener("resize",uygula);
  view=sigdir([0,0,W,HH],10);uygula();ciz();hashOku();
  window.KHR={veri:V,durum:d,ilAc:ilAc};
}
function hepsi(){[].forEach.call(document.querySelectorAll((AYAR.secici||'.stil-ks-harita-yer,[data-referans-haritasi],[class*="stil-ks-hs-"]')),kur)}
if(document.readyState!=="loading")hepsi();else document.addEventListener("DOMContentLoaded",hepsi);
})();
