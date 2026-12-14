/* あとで読む保存：ブラウザ内（localStorage）だけに保存します。外部送信はありません。 */
(function(){
"use strict";
var KEY="fukushuto.readLater.v1";
function load(){try{var v=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(v)?v:[];}catch(e){return[];}}
function save(v){try{localStorage.setItem(KEY,JSON.stringify(v));}catch(e){}}
function inAssets(){return /\/assets\//.test(location.pathname);}
function listUrl(){return inAssets()?"read-later.html":"assets/read-later.html";}
function pageTitle(){
  var hs=document.querySelectorAll("main .page-band-title, main h1");var h=hs.length?hs[hs.length-1]:null;
  var t=(h&&h.textContent.trim())||document.title.replace(/｜大阪副首都構想 応援サイト$/,"")||location.href;
  return t.replace(/\s+/g," ").slice(0,120);
}
function isSaved(url){return load().some(function(x){return x.url===url;});}
function toggle(url,title){
  var v=load();
  if(v.some(function(x){return x.url===url;})){v=v.filter(function(x){return x.url!==url;});save(v);return false;}
  v.unshift({url:url,title:title,ts:Date.now()});save(v);return true;
}
window.FukushutoReadLater={load:load,save:save,toggle:toggle,isSaved:isSaved};
function init(){
  if(document.querySelector('meta[http-equiv="refresh" i]'))return;
  if(/read-later\.html$/.test(location.pathname))return;
  if(document.getElementById("read-later-bar"))return;
  var bar=document.createElement("div");
  bar.id="read-later-bar";
  bar.style.cssText="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0";
  var btn=document.createElement("button");
  btn.type="button";btn.id="read-later-btn";
  btn.style.cssText="font:inherit;font-weight:700;border:1.5px solid var(--green,#0f5132);background:var(--surface,#fff);color:var(--ink,#222);border-radius:999px;padding:9px 16px;cursor:pointer;min-height:44px";
  var link=document.createElement("a");
  link.href=listUrl();
  link.style.cssText="font-weight:700;padding:9px 6px";
  function label(){
    var on=isSaved(location.href);
    btn.textContent=on?"🔖 保存済み（押すと解除）":"🔖 あとで読むに保存";
    btn.setAttribute("aria-pressed",on?"true":"false");
    link.textContent="保存一覧（"+load().length+"件）";
  }
  btn.addEventListener("click",function(){toggle(location.href,pageTitle());label();});
  bar.appendChild(btn);bar.appendChild(link);label();
  var anchor=document.querySelector(".page-band")||document.querySelector("h1")||document.querySelector("main");
  if(anchor&&anchor.parentNode){anchor.parentNode.insertBefore(bar,anchor.nextSibling);}
  else if(document.body){document.body.insertBefore(bar,document.body.firstChild);}
}
if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",init);}else{init();}
})();
