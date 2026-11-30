/**
 * Inline head script: redirect bare EN slugs when saved locale is not EN (path SSOT).
 */
export const BARE_SLUG_LOCALE_REDIRECT_SCRIPT = `(function(){
var ua=navigator.userAgent||'';
if(navigator.webdriver||/bot|crawl|spider|slurp|preview|facebookexternalhit|linkedinbot|whatsapp|slack|twitterbot/i.test(ua))return;
try{
var q=new URLSearchParams(location.search).get('lang');
if(q&&['en','de','fr','it'].indexOf(q)>=0)return;
}catch(e){return;}
var path=location.pathname,segments=path.split('/').filter(Boolean),baseSeg=segments[0]==='zuraio'?1:0;
var locSeg=segments[baseSeg];
if(locSeg==='de'||locSeg==='fr'||locSeg==='it'||locSeg==='en')return;
var stored;
try{
stored=localStorage.getItem('zuraio-locale')||localStorage.getItem('language');
if(stored==='en'||!stored||['de','fr','it'].indexOf(stored)<0)return;
if(localStorage.getItem('language')&&!localStorage.getItem('zuraio-locale')){
localStorage.setItem('zuraio-locale',stored);localStorage.removeItem('language');
}
}catch(e){return;}
var rest=segments.slice(baseSeg),file;
if(!rest.length){file='index.html';}
else{
file=rest[rest.length-1];
if(file!=='index.html'&&file.indexOf('.html')<0)file=file+'.html';
}
var siteBase=segments[0]==='zuraio'?'/zuraio':'';
var suffix=(location.search||'')+(location.hash||'');
var target;
if(file==='index.html'){
target=(siteBase||'')+'/'+stored+'/'+suffix;
}else{
target=(siteBase||'')+'/'+stored+'/'+file+suffix;
}
if(target!==path+suffix){location.replace(target);}
})();`;

export function injectBareSlugLocaleRedirectEarly(html, locale) {
  if (locale !== 'en') return html;
  if (html.includes('data-zuraio-bare-slug-locale-redirect')) return html;
  const tag = `<script data-zuraio-bare-slug-locale-redirect>${BARE_SLUG_LOCALE_REDIRECT_SCRIPT}</script>`;
  return html.replace(/<head([^>]*)>/i, `<head$1>\n${tag}`);
}