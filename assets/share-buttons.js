
;(function(){"use strict";
if(window.__fukushutoShareButtons)return;window.__fukushutoShareButtons=1;
var CSS=".media-share-bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:8px 0 14px;max-width:100%}"
+".media-share-bar .msb-label{font-size:.85rem;font-weight:700;color:var(--green-d,#0b5d3b)}"
+".media-share-bar a,.media-share-bar button{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:6px 14px;border-radius:999px;border:1.5px solid var(--green-d,#0b5d3b);background:var(--surface,#fff);color:var(--green-d,#0b5d3b);font:inherit;font-size:.9rem;font-weight:700;text-decoration:none;cursor:pointer;box-sizing:border-box}"
+".media-share-bar a:hover,.media-share-bar button:hover{background:var(--green-d,#0b5d3b);color:#fff}"
+".media-share-bar .msb-done{background:var(--green-d,#0b5d3b)!important;color:#fff!important}";
function injectCss(){if(document.getElementById("media-share-css"))return;var s=document.createElement("style");s.id="media-share-css";s.textContent=CSS;(document.head||document.documentElement).appendChild(s)}
var MEDIA_RE=/\.(?:jpe?g|png|webp|gif|mp3|m4a|wav|ogg|mp4|webm|mov)(?:[?#]|$)/i;
function abs(u){try{return new URL(u,location.href).href}catch(e){return u}}
function clean(t){return (t||"").replace(/\s+/g," ").trim().slice(0,80)}
function titleFor(el,container){
 var t=clean(el.getAttribute&& (el.getAttribute("alt")||el.getAttribute("aria-label")||el.getAttribute("title")));
 if(t&&t.length>=4)return t;
 var scope=container||el.parentElement;
 for(var i=0;scope&&i<4;i++,scope=scope.parentElement){
  var h=scope.querySelector&&scope.querySelector("h1,h2,h3,h4,.card-title,.item-title,.title");
  if(h&&clean(h.textContent).length>=4)return clean(h.textContent);
 }
 return clean(document.title.replace(/[|｜].*$/,""))||"大阪副首都構想 応援サイト";
}
function shareUrlFor(el,container){
 var scope=container||el.parentElement;
 for(var i=0;scope&&i<4;i++,scope=scope.parentElement){
  var stub=scope.querySelector&&scope.querySelector('a[href*="-pages/"],a[href*="share-"],a[data-share-url]');
  if(stub)return abs(stub.getAttribute("data-share-url")||stub.getAttribute("href"));
  if(scope.id&&/^(video|podcast|blog|manga|onepage|shimbun|gif|claim|qa|flyer|rebuttal|tool|poster)/i.test(scope.id)){
   return location.href.split("#")[0]+"#"+scope.id;
  }
 }
 var a=el.closest&&el.closest("a[href]");
 if(a&&!MEDIA_RE.test(a.getAttribute("href")||""))return abs(a.getAttribute("href"));
 return location.href;
}
function hasExistingShare(container){
 if(!container||!container.querySelector)return false;
 return !!container.querySelector('a[href*="intent/tweet"],a[href*="lineit/share"],a[href*="line.me/R/msg"],.share-btn,.share-buttons,.media-share-bar,[data-share-existing]');
}
var GURURIN_URL="https://ryonaidn.github.io/osaka-fukushuto-ouen/assets/video.html";
function gururinScope(el,container){
 if(el&&el.closest){var s=el.closest("#gururin-sensei,#video-gururin-sensei");if(s)return s}
 if(container&&/gururin-sensei/.test(container.id||""))return container;
 if(el&&(el.id==="gs-video"||/video-gururin-/.test(el.currentSrc||el.src||(el.getAttribute&&(el.getAttribute("src")||el.getAttribute("href")))||""))){
  return (el.ownerDocument&&el.ownerDocument.body)||container||null;
 }
 return null;
}
function isGururin(el,container){
 if(!el)return false;
 var src=el.currentSrc||el.src||(el.getAttribute&&(el.getAttribute("src")||el.getAttribute("href")))||"";
 return el.id==="gs-video"||/video-gururin-/.test(src)||!!gururinScope(el,container);
}
function gururinTitle(el,container,title){
 var scope=gururinScope(el,container);
 if(scope){
  var sel=scope.querySelector('.gs-item[aria-pressed="true"]');
  if(sel&&clean(sel.getAttribute("data-title")))return clean(sel.getAttribute("data-title"));
  var now=scope.querySelector(".gs-now");
  if(now&&clean(now.textContent))return clean(now.textContent);
 }
 return title;
}
function makeBar(title,url,el,container){
 var gururin=isGururin(el,container);
 var text="🏯「"+title+"」転載可・拡散歓迎です！ #大阪副首都構想 #都構想 #大阪";
 function payload(){
  if(gururin)return "🏯ぐるりん先生「"+gururinTitle(el,container,title)+"」\n\n※転載可・拡散歓迎です！\n#大阪副首都構想 #都構想 #大阪 "+GURURIN_URL;
  return text+"\n"+url;
 }
 var bar=document.createElement("div");bar.className="media-share-bar";bar.setAttribute("data-media-share","1");
 var label=document.createElement("span");label.className="msb-label";label.textContent="拡散：";bar.appendChild(label);
 var x=document.createElement("a");x.textContent="Xで拡散";x.target="_blank";x.rel="noopener";bar.appendChild(x);
 var line=document.createElement("a");line.textContent="LINEで拡散";line.target="_blank";line.rel="noopener";bar.appendChild(line);
 var copy=document.createElement("button");copy.type="button";copy.textContent="リンクをコピー";bar.appendChild(copy);
 function refresh(){
  var name=gururin?gururinTitle(el,container,title):title;
  if(gururin){
   x.href="https://twitter.com/intent/tweet?text="+encodeURIComponent(payload());
   line.href="https://social-plugins.line.me/lineit/share?url="+encodeURIComponent(GURURIN_URL)+"&text="+encodeURIComponent(payload().replace(" "+GURURIN_URL,""));
  }else{
   x.href="https://twitter.com/intent/tweet?text="+encodeURIComponent(text)+"&url="+encodeURIComponent(url);
   line.href="https://social-plugins.line.me/lineit/share?url="+encodeURIComponent(url)+"&text="+encodeURIComponent(text);
  }
  x.setAttribute("aria-label",name+"をXで拡散");
  line.setAttribute("aria-label",name+"をLINEで拡散");
  copy.setAttribute("aria-label",name+"のリンクをコピー");
 }
 refresh();
 if(gururin){
  var scope=gururinScope(el,container);
  if(scope)scope.addEventListener("click",function(e){if(e.target.closest&&e.target.closest(".gs-item"))setTimeout(refresh,0)});
 }
 copy.addEventListener("click",function(){
  var payloadText=payload();
  function done(){copy.textContent="コピーしました";copy.classList.add("msb-done");setTimeout(function(){copy.textContent="リンクをコピー";copy.classList.remove("msb-done")},2000)}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(payloadText).then(done).catch(function(){fallback()})}
  else fallback();
  function fallback(){var ta=document.createElement("textarea");ta.value=payloadText;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();try{document.execCommand("copy")}catch(e){}ta.remove();done()}
 });
 return bar;
}
function containerFor(el){
 return el.closest("figure,article,li,.card,.item,.media-item,.video-item,.podcast-item,.manga-item,.onepage-item,.poster-item,.tool-block,section")||el.parentElement;
}
function eligible(el){
 if(el.dataset&&el.dataset.shareDone)return false;
 if(el.closest("header,footer,nav,.site-header,.footer-nav,.update-history,script,style"))return false;
 var src=el.currentSrc||el.src||el.getAttribute("src")||"";
 if(el.tagName==="VIDEO"||el.tagName==="AUDIO"){
   if(!src){var so=el.querySelector("source[src]");src=so?so.getAttribute("src"):""}
   return !!src;
 }
 if(el.tagName==="IMG"){
   if(!src||src.indexOf("data:")===0)return false;
   if(!MEDIA_RE.test(src))return false;
   var alt=(el.getAttribute("alt")||"")+" "+(el.className||"")+" "+src;
   if(/icon|logo|favicon|apple-touch|emblem|char-|avatar|gururin/i.test(alt)&&!(el.closest("figure,.card,.item")))return false;
   var r=el.getBoundingClientRect();
   if(r.width&&r.width<72)return false; if(!r.width)return false;
   return true;
 }
 return false;
}
function process(root){
 injectCss();
 var els=(root||document).querySelectorAll("img,video,audio");
 var seen=new Set();
 els.forEach(function(el){
  if(!eligible(el))return;
  var container=containerFor(el);
  var src=abs(el.currentSrc||el.src||el.getAttribute("src")||"");
  var key=src+"|"+(container?container.className:"");
  // 同じ素材が同じ入れ物に複数ある場合だけ重複を避ける
  if(container&&container.querySelector&&container.querySelector(":scope > .media-share-bar")){el.dataset.shareDone="1";return}
  if(seen.has(key))return;seen.add(key);
  if(hasExistingShare(container)&&container!==document.body){
    // 既存の共有があるカードには重ねない。ただし入れ物が大きすぎる場合は付ける
    var r=container.getBoundingClientRect?container.getBoundingClientRect():{height:0};
    if(r.height<1600){el.dataset.shareDone="1";return}
  }
  var title=titleFor(el,container);
  var url=shareUrlFor(el,container);
  var bar=makeBar(title,url,el,container);
  var anchor=el.closest("figure")||el;
  // 保存ボタンが直後にある場合はその隣に並べる
  var next=anchor.nextElementSibling;
  if(next&&next.classList&&next.classList.contains("save-btn")){
    next.insertAdjacentElement("afterend",bar);
  }else if(next&&/保存|ダウンロード/.test(next.textContent||"")&&next.querySelectorAll("a,button").length<=3){
    next.insertAdjacentElement("afterend",bar);
  }else{
    anchor.insertAdjacentElement("afterend",bar);
  }
  el.dataset.shareDone="1";
 });
 // メディアファイルへの直リンクにも付ける
 (root||document).querySelectorAll('a[href]:not([data-share-done])').forEach(function(a){
  var href=a.href||"";
  if(!MEDIA_RE.test(href))return;
  if(a.querySelector("img,video,audio"))return;
  if(a.closest("header,footer,nav,.site-header"))return;
  a.dataset.shareDone="1";
  var container=containerFor(a);
  if(hasExistingShare(container)){var r2=container.getBoundingClientRect?container.getBoundingClientRect():{height:0};if(r2.height<1600)return}
  var bar2=makeBar(titleFor(a,container),shareUrlFor(a,container),a,container);
  var nx=a.nextElementSibling;
  if(nx&&nx.classList&&nx.classList.contains("save-btn"))nx.insertAdjacentElement("afterend",bar2);
  else a.insertAdjacentElement("afterend",bar2);
 });
}
function start(){
 process(document);
 if(window.MutationObserver){
  var timer=null;
  var mo=new MutationObserver(function(muts){
   var need=false;
   for(var i=0;i<muts.length;i++){if(muts[i].addedNodes&&muts[i].addedNodes.length){need=true;break}}
   if(!need)return;
   clearTimeout(timer);timer=setTimeout(function(){process(document)},400);
  });
  mo.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["src","class","style","hidden","open"]});
  setTimeout(function(){mo.disconnect()},120000);
 }
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();window.addEventListener("load",function(){setTimeout(function(){process(document)},300)});
})();
