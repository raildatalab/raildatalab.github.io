(function(){
"use strict";
/* ハッシュ経路とタグ検索。記事の一覧は js/data.js（build.py が生成） */
var D=window.SITE_DATA, app=document.getElementById("app");
var FACETS=[["region","地域"],["operator","事業者"],["line","路線"],["theme","テーマ"],["series","シリーズ"]];

function h(tag,attrs,kids){var e=document.createElement(tag);
  for(var k in (attrs||{})){var v=attrs[k]; if(v==null||v===false)continue;
    if(k==="class")e.className=v; else if(k==="text")e.textContent=v; else if(k.slice(0,2)==="on")e.addEventListener(k.slice(2),v); else e.setAttribute(k,v===true?"":v);}
  (kids||[]).forEach(function(c){ if(c==null)return; e.appendChild(typeof c==="string"?document.createTextNode(c):c);});
  return e;}
function jp(d){if(!d)return "";var p=d.split("-");return p[0]+"年"+(+p[1])+"月"+(+p[2])+"日";}
function seriesById(id){return D.series.filter(function(x){return x.id===id;})[0];}
function facetValues(a,f){if(f==="series"){var s=a.series&&seriesById(a.series);return s?[s.title]:[];}return (a.tags&&a.tags[f])||[];}
function chips(a){var c=h("div",{class:"chips"});FACETS.forEach(function(f){facetValues(a,f[0]).forEach(function(v){c.appendChild(h("span",{class:"chip",text:v}));});});return c;}
function url(a){return "articles/"+a.id+"/index.html";}
function card(a){return h("li",{class:"card",style:"--c:"+a.color},[
  h("h3",{},[h("a",{href:url(a),text:a.title})]),h("p",{text:a.summary}),chips(a),h("p",{text:"更新日："+jp(a.updated)})]);}
function cards(list){return h("ul",{class:list.length===1?"cards one":"cards"},list.map(card));}
function empty(t){return h("div",{class:"empty",text:t});}
function sh(title,href,label){return h("div",{class:"sh"},[h("h2",{text:title}),href?h("a",{class:"more",href:href,text:label}):null]);}
function sec(cls,kids){return h("section",{class:cls||""},[h("div",{class:"w"},kids)]);}
function page(title,kids){return h("div",{"data-title":title,class:"w page"},[h("h1",{text:title})].concat(kids));}
function phrase(text){return text.split(/(?<=[、。は])/).map(function(t){return h("span",{class:"ph",text:t});});}

function stopMap(d){var list=h("ol",{class:"stops",id:"stops"},d.stations.map(function(n){
    var add=d.added.indexOf(n)>=0, ex=d.express.indexOf(n)>=0;
    return h("li",{class:ex||add?"":"pass"},[h("span",{class:"seg"},[h("span",{class:"dot"+(add?" n":ex?" e":""),role:"img","aria-label":add?"2027年3月13日から急行停車":ex?"急行停車":"急行通過"})]),h("span",{class:"vn"+(ex||add?" b":""),text:n})]);}));
  var btn=h("button",{class:"btn ghost mapbtn",type:"button","aria-expanded":"false","aria-controls":"stops",text:"全"+d.stations.length+"駅を表示",onclick:function(){var o=list.classList.toggle("all");btn.setAttribute("aria-expanded",o?"true":"false");btn.textContent=o?"急行停車駅だけを表示":"全"+d.stations.length+"駅を表示";}});
  return h("section",{class:"map","aria-label":"都営新宿線の急行停車駅"},[h("div",{class:"w"},[h("p",{text:d.caption}),list,btn])]);}

function home(){var list=D.articles, a=list[0], out=[];
  if(!a)return h("div",{},[sec("",[h("h1",{text:D.site.tagline}),empty("掲載できる記事はまだありません。")])]);
  out.push(sec("",[h("div",{class:"feature",style:"--c:"+a.color},[h("p",{class:"kick",text:"最新の記事｜"+a.label+"｜更新日："+jp(a.updated)}),h("h1",{},[h("a",{href:url(a)},phrase(a.title))]),h("p",{class:"dek",text:a.summary}),h("a",{class:"btn",href:url(a),text:"記事を読む"})])]));
  if(a.diagram)out.push(stopMap(a.diagram));
  out.push(sec("",[sh("記事","#/articles","記事一覧（"+list.length+"本）"),cards(list.slice(0,6))]));
  out.push(sec("soft",[sh("シリーズ","#/series","シリーズの一覧"),seriesCards()]));
  var groups=FACETS.slice(0,4).map(function(f){var seen={};list.forEach(function(x){facetValues(x,f[0]).forEach(function(v){seen[v]=1;});});
    return h("div",{class:"tagbar"},[h("span",{text:f[1]})].concat(Object.keys(seen).map(function(v){return h("a",{class:"tagbtn",href:"#/articles?"+f[0]+"="+encodeURIComponent(v),text:v});})));});
  out.push(sec("",[sh("地域・路線・テーマから探す")].concat([h("div",{class:"filters plain"},groups)])));
  return h("div",{},out);}

function seriesCards(){return h("ul",{class:D.series.length===1?"cards one":"cards"},D.series.map(function(s){var n=D.articles.filter(function(a){return a.series===s.id;}).length;
  return h("li",{class:"card"},[h("h3",{},[h("a",{href:"#/series/"+encodeURIComponent(s.id),text:s.title})]),h("p",{text:s.description}),h("p",{text:"記事 "+n+" 本"})]);}));}

function parse(){var raw=location.hash.replace(/^#\/?/,""),i=raw.indexOf("?"),path=i<0?raw:raw.slice(0,i),qs=i<0?"":raw.slice(i+1);
  function dec(s){try{return decodeURIComponent(s);}catch(e){return s;}}
  var params={};qs.split("&").forEach(function(p){if(!p)return;var k=p.split("=");params[dec(k[0])]=dec((k[1]||"").replace(/\+/g," "));});
  return {seg:path.split("/").map(dec),params:params};}

function articles(r){
  var sel={};FACETS.forEach(function(f){sel[f[0]]=(r.params[f[0]]||"").split(",").filter(Boolean);});
  var q=r.params.q||"", all=D.articles;
  function matches(a){
    if(q){var vals=FACETS.reduce(function(acc,f){return acc.concat(facetValues(a,f[0]));},[]);var syn=vals.reduce(function(acc,v){return acc.concat(D.synonyms[v]||[]);},[]);
      var hay=[a.title,a.summary,a.label].concat(a.keywords||[],vals,syn).join(" ").toLowerCase();
      if(!q.toLowerCase().split(/\s+/).every(function(t){return hay.indexOf(t)>=0;}))return false;}
    return FACETS.every(function(f){var s=sel[f[0]];if(!s.length)return true;var v=facetValues(a,f[0]);return s.some(function(x){return v.indexOf(x)>=0;});});}
  function go(n){var p=[];if(n.q)p.push("q="+encodeURIComponent(n.q));FACETS.forEach(function(f){if(n[f[0]]&&n[f[0]].length)p.push(f[0]+"="+encodeURIComponent(n[f[0]].join(",")));});
    var next="#/articles"+(p.length?"?"+p.join("&"):"");if(location.hash===next)render();else location.hash=next;}
  function cur(){var n={q:input.value.trim()};FACETS.forEach(function(f){n[f[0]]=sel[f[0]].slice();});return n;}
  var input=h("input",{type:"search",id:"q",value:q,placeholder:"例：新宿線"});
  var form=h("form",{class:"filters",role:"search","aria-label":"記事の絞り込み",onsubmit:function(e){e.preventDefault();go(cur());}},[
    h("div",{class:"row"},[h("label",{},["キーワード",input]),h("button",{class:"btn",type:"submit",text:"検索"}),h("button",{class:"btn ghost",type:"button",text:"条件をすべて解除",onclick:function(){go({});}})])]);
  FACETS.forEach(function(f){var vals={};all.forEach(function(a){facetValues(a,f[0]).forEach(function(v){vals[v]=1;});});var names=Object.keys(vals);if(!names.length)return;
    var bar=h("div",{class:"tagbar",role:"group","aria-label":f[1]},[h("span",{text:f[1]})]);
    names.forEach(function(v){var on=sel[f[0]].indexOf(v)>=0;bar.appendChild(h("button",{class:"tagbtn",type:"button","aria-pressed":on?"true":"false",text:v,onclick:function(){var n=cur(),i=n[f[0]].indexOf(v);if(i>=0)n[f[0]].splice(i,1);else n[f[0]].push(v);go(n);}}));});
    form.appendChild(bar);});
  var hit=all.filter(matches);
  return page("記事一覧",[h("p",{class:"prose",text:"同じ項目の中はいずれか、項目をまたぐとすべてに当てはまる記事を表示します。"}),form,h("p",{"aria-live":"polite",text:hit.length+"本 / 全"+all.length+"本"}),
    hit.length?cards(hit):empty("条件に合う記事がありません。条件を減らすか、別の言葉で探してください。")]);}

function seriesView(r){
  if(r.seg[1]){var s=seriesById(r.seg[1]);if(!s)return notFound();var list=D.articles.filter(function(a){return a.series===s.id;});
    return page(s.title,[h("p",{class:"prose",text:s.description}),list.length?cards(list):empty("このシリーズの記事はまだありません。"),h("p",{},[h("a",{class:"more",href:"#/series",text:"シリーズの一覧へ"})])]);}
  return page("シリーズ",[seriesCards()]);}
function about(){return page("このサイトについて",[h("div",{class:"prose"},[h("p",{},[h("strong",{text:D.site.tagline})])].concat(D.site.about.map(function(t){return h("p",{text:t});}),[h("p",{text:D.site.disclaimer})]))]);}
function corrections(){var es=D.corrections.slice().sort(function(a,b){return a.date<b.date?1:-1;});
  var body=es.length?h("div",{style:"overflow-x:auto"},[h("table",{},[h("thead",{},[h("tr",{},["日付","記事","内容","理由"].map(function(x){return h("th",{text:x});}))]),
    h("tbody",{},es.map(function(c){var a=D.articles.filter(function(x){return x.id===c.article;})[0];return h("tr",{},[c.date,a?a.title:"",c.note,c.reason].map(function(x){return h("td",{text:x||""});}));}))])]):empty("訂正・更新の履歴はまだありません。");
  return page("訂正・更新履歴",[h("p",{class:"prose",text:"公開後に記事を訂正・更新した場合は、ここに記録します。"}),body]);}
function notFound(){return page("ページが見つかりません",[h("p",{},[h("a",{class:"more",href:"#/",text:"トップへ戻る"})])]);}

var booted=false;
function render(){var r=parse(),s=r.seg[0]||"home";
  if(s==="app")return; /* 本文へのスキップリンク */
  var map={home:home,articles:articles,series:seriesView,about:about,corrections:corrections};
  var view=(map[s]||notFound)(r);app.replaceChildren(view);
  document.querySelectorAll(".hd nav a").forEach(function(a){a.removeAttribute("aria-current");if(a.getAttribute("href")==="#/"+s)a.setAttribute("aria-current","page");});
  document.title=(view.dataset.title?view.dataset.title+"｜":"")+D.site.name;
  document.getElementById("hq").value=s==="articles"?(r.params.q||""):"";
  if(booted)window.scrollTo(0,0);booted=true;}
document.getElementById("hsearch").addEventListener("submit",function(e){e.preventDefault();var v=document.getElementById("hq").value.trim();var next="#/articles"+(v?"?q="+encodeURIComponent(v):"");if(location.hash===next)render();else location.hash=next;});
document.querySelector(".skip").addEventListener("click",function(e){e.preventDefault();app.focus();});
window.addEventListener("hashchange",render);render();
})();
