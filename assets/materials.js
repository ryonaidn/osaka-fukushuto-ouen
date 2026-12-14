
(function(){
"use strict";
var SITE="https://ryonaidn.github.io/osaka-fukushuto-ouen/";
function fname(url){try{return decodeURIComponent(url.split("/").pop().split("?")[0])||"material";}catch(e){return "material";}}
window.matSave=function(url){
  return fetch(url).then(function(r){if(!r.ok)throw new Error(r.status);return r.blob();}).then(function(b){
    var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=fname(url);
    document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},2000);
  }).catch(function(){window.open(url,"_blank","noopener");});
};
window.matShareText=function(title,page){
  return "🏯 "+title+"\n"+SITE+"assets/"+(page||"onepage.html")+"\n#大阪副首都構想 #都構想 #大阪";
};
window.matButtons=function(m){
  var wrap=document.createElement("span");wrap.className="mat-btns";
  var b1=document.createElement("button");b1.type="button";b1.className="feat-chip mat-save";b1.textContent="💾 保存";
  b1.addEventListener("click",function(){b1.textContent="保存中…";window.matSave(m.url).then(function(){b1.textContent="💾 保存";});});
  var a1=document.createElement("a");a1.className="feat-chip mat-share";a1.target="_blank";a1.rel="noopener";a1.textContent="📣 Xで拡散";
  a1.href="https://twitter.com/intent/tweet?text="+encodeURIComponent(window.matShareText(m.title,m.page));
  var b2=document.createElement("button");b2.type="button";b2.className="feat-chip mat-copy";b2.textContent="🔗 コピー";
  b2.addEventListener("click",function(){
    var t=window.matShareText(m.title,m.page);
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(function(){b2.textContent="コピー済み";setTimeout(function(){b2.textContent="🔗 コピー";},2000);});}
  });
  wrap.appendChild(b1);wrap.appendChild(a1);wrap.appendChild(b2);
  return wrap;
};
// ZIP (store, no compression) with CRC32
var CRC=null;
function crc32(buf){
  if(!CRC){CRC=[];for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1);CRC[n]=c>>>0;}}
  var crc=0xFFFFFFFF;for(var i=0;i<buf.length;i++)crc=CRC[(crc^buf[i])&0xFF]^(crc>>>8);
  return (crc^0xFFFFFFFF)>>>0;
}
window.matZip=function(files){
  // files: [{name, blob}]
  return Promise.all(files.map(function(f){return f.blob.arrayBuffer().then(function(ab){return{name:f.name,data:new Uint8Array(ab)};});}))
  .then(function(entries){
    var enc=new TextEncoder(),parts=[],central=[],offset=0;
    entries.forEach(function(e){
      var nameB=enc.encode(e.name),crc=crc32(e.data),size=e.data.length;
      var h=new DataView(new ArrayBuffer(30));
      h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);
      h.setUint16(8,0,true);h.setUint32(14,crc,true);h.setUint32(18,size,true);h.setUint32(22,size,true);
      h.setUint16(26,nameB.length,true);
      parts.push(new Uint8Array(h.buffer),nameB,e.data);
      var c=new DataView(new ArrayBuffer(46));
      c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);
      c.setUint32(16,crc,true);c.setUint32(20,size,true);c.setUint32(24,size,true);
      c.setUint16(28,nameB.length,true);c.setUint32(42,offset,true);
      central.push(new Uint8Array(c.buffer),nameB);
      offset+=30+nameB.length+size;
    });
    var centralSize=central.reduce(function(a,b){return a+b.length;},0);
    var end=new DataView(new ArrayBuffer(22));
    end.setUint32(0,0x06054b50,true);end.setUint16(8,entries.length,true);end.setUint16(10,entries.length,true);
    end.setUint32(12,centralSize,true);end.setUint32(16,offset,true);
    return new Blob(parts.concat(central,[new Uint8Array(end.buffer)]),{type:"application/zip"});
  });
};
window.matDownloadBlob=function(blob,name){
  var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;
  document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},2000);
};
// share-kit: add save/share to existing kit-cards
document.addEventListener("DOMContentLoaded",function(){
  document.querySelectorAll(".kit-card").forEach(function(card){
    if(card.querySelector(".mat-btns"))return;
    var img=card.querySelector("img"),h=card.querySelector("h3");
    if(!img)return;
    var p=document.createElement("p");
    p.appendChild(window.matButtons({title:h?h.textContent:"素材",url:img.src,page:"share-kit.html"}));
    card.appendChild(p);
  });
});
})();
