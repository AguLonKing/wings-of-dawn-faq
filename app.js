const $=s=>document.querySelector(s),main=$('main'),search=$('input'),modal=$('dialog'),{sections,dragonTable:dragons,glossary}=book
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const paras=a=>a.map(p=>'<p>'+esc(p)+'</p>').join('')
function table(cols,rows){
 const row=(cells,t)=>'<tr>'+cells.map(x=>'<'+t+'>'+esc(x)+'</'+t+'>').join('')+'</tr>'
 return '<div class="scroll"><table><thead>'+row(cols,'th')+'</thead><tbody>'+rows.map(r=>row(r,'td')).join('')+'</tbody></table></div>'
}
const blocks=a=>a.map(b=>b.type=='table'?'<h4>'+esc(b.title)+'</h4>'+table(b.columns,b.rows)+esc(b.note):b.type=='h'?'<h4>'+esc(b.text)+'</h4>':'<p>'+esc(b.text).replace(/https?:\/\/[^\s<]+/g,'<a href="$&" target="_blank" rel="noopener">$&</a>')+'</p>').join('')
const qa=q=>'<details class="qa"><summary>'+esc(q.q)+'</summary><div class="answer">'+blocks(q.answer)+'</div></details>'
const heading=(en,zh,btn='')=>'<div class="kicker">'+en+'</div><div class="row rule"><h2>'+zh+'</h2>'+btn+'</div>'
const expand='<button id="expand">全部展开 ＋</button>'
const tabs=(arr,current)=>'<div class="tabs">'+arr.map(([id,t])=>'<a class="'+(id===current?'active':'')+'" href="#'+id+'">'+t+'</a>').join('')+'</div>'
function chapter(id){
 let [num,group]=id.split('_'),s=sections.find(x=>x.id==num)||sections[0]
 let side=sections.map((x,i)=>'<a class="'+(s===x?'active':'')+'" href="#'+x.id+'"><b>0'+(i+1)+'</b>'+x.title+'<small>'+x.questionCount+'</small></a>').join('')
 let links=s.groups.map((g,i)=>[s.id+'_'+i,g.title])
 let body=s.groups.map((g,i)=>group!=null&&group!=i?'':(links.length>1?'<h3>'+g.num+' '+g.title+'</h3>':'')+(g.references.length?'<div class="prose"><div class="kicker">资料描述</div>'+blocks(g.references)+'</div><h3>相关问答</h3>':'')+g.questions.map(qa).join('')).join('')
 return '<div class="layout"><aside><div><div class="cap">问答目录<span>INDEX</span></div>'+side+'</div></aside><section style="min-width:0">'+heading('CHAPTER 0'+s.num+'　 /　'+s.titleEn.toUpperCase(),s.title,expand)+(links.length>1?tabs([[s.id,'全部'],...links],id):'')+body+'</section></div>'
}
const img=d=>d.source.replace('.png','.webp')
function grid(arr){return '<div class="grid">'+arr.map(d=>'<button data-id="'+dragons.indexOf(d)+'"><img src="'+img(d)+'" alt="'+d.zh+'设定图">'+d.zh+'　<small>'+d.en+' · '+d.element+'</small></button>').join('')+'</div>'}
function show(d){
 const l=d.lore
 $('article').innerHTML='<a href="'+img(d)+'" target="_blank" rel="noopener"><img src="'+img(d)+'" alt="'+d.zh+'">查看完整原图 ↗</a><div>'+heading(d.en,d.zh)+'<h3>基础资料</h3>'+table(['项目','资料'],[['学名',l.scientificName],['体型',l.size],['元素',l.element],['形态',l.form],['食性',l.diet]])+'<h3>物种描述</h3>'+paras(l.description)+(l.ability.length?'<h3>特殊能力</h3>'+paras(l.ability):'')+'</div>'
 modal.showModal();modal.scrollTop=0
}
const terms=a=>table(['英文','中文'],a.map(x=>[x.en,x.zh]))
function results(key){
 const has=x=>JSON.stringify(x).toLowerCase().includes(key.toLowerCase())
 let ds=dragons.filter(d=>has([d.zh,d.en,d.lore])),ts=glossary.filter(has),n=0,out=''
 for(let s of sections)for(let g of s.groups){
 let qs=g.questions.filter(q=>has([q.q,q.answer.map(b=>b.text||b.rows)])),ref=g.references.length&&has(g.references)
 if(qs.length||ref){n+=qs.length;out+='<h3><a href="#'+s.id+'_'+s.groups.indexOf(g)+'">'+s.title+' · '+g.title+' ↗</a></h3>'+(ref?blocks(g.references):'')+qs.map(qa).join('')}
 }
 return heading('SEARCH','搜索结果',n?expand:'')+(has(book.intro.paragraphs)?'<h3><a href="#intro">游戏简介 ↗</a></h3>':'')+(ds.length?'<h3>龙族图鉴 · '+ds.length+'</h3>'+grid(ds):'')+(ts.length?'<h3>术语表 · '+ts.length+'</h3>'+terms(ts):'')+(n?'<h3>问答 · '+n+'</h3>':'')+out+(!out&&!ds.length&&!ts.length&&!has(book.intro.paragraphs)?'<p>没有匹配的条目，请换个关键词。</p>':'')
}
function render(){
 const id=decodeURIComponent(location.hash.slice(1)),[page,filter]=id.split('_'),key=search.value.trim()
 let active=['intro','dragons','glossary','disclaimer','contact'].includes(page)?page:'faq'
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',!key&&a.hash=='#'+active))
 if(key)main.innerHTML=results(key)
 else if(page==='contact')main.replaceChildren($('#people').content.cloneNode(true))
 else if(page==='intro')main.innerHTML='<div class="prose">'+heading('THE WORLD OF ARELERI','游戏简介')+paras(book.intro.paragraphs)+'<a href="#dragons">浏览龙族图鉴 →</a></div>'
 else if(page==='dragons')main.innerHTML=heading('BESTIARY','龙族图鉴')+tabs([['dragons','全部'],...Array.from('火冰水酸雷',x=>['dragons_'+x,x+'元素'])],id)+grid(dragons.filter(d=>!filter||d.element==filter))
 else if(page==='glossary')main.innerHTML=heading('GLOSSARY','术语表')+terms(glossary)
 else if(page==='disclaimer')main.innerHTML='<div class="prose">'+heading('SOURCES','资料来源与声明')+paras(book.disclaimer)+'<h3>社区汉化</h3><a href="'+book.source+'">'+book.title+' ↗</a>　<a href="https://agulonking.github.io/wings-of-dawn-faq/">参考站 ↗</a>'+paras([book.status,book.imageCredit,book.loreCredit,'光织龙英文名依照设定图采用 Lumanira，百科文档写作 Lunamira。','本站为非官方社区汉化资料站，内容版权归原作者与汉化者所有。'])+'<h3>Discord 原帖目录</h3>'+book.links.slice(1).map((x,i)=>'<a href="'+x.url+'">'+sections.flatMap(s=>s.groups.map(g=>s.title+' · '+g.title))[i]+' ↗</a><br>').join('')+'</div>'
 else main.innerHTML=chapter(id)
}
function switchChapter(a){
 const panel=$('.layout section'), side=$('aside')
 const top=panel.getBoundingClientRect().top
 const offset=Math.max(0,$('header').getBoundingClientRect().bottom+22-top)
 const fragment=document.createElement('template')
 fragment.innerHTML=chapter(a.hash.slice(1))
 const next=fragment.content
 side.querySelectorAll('a').forEach(link=>link.classList.toggle('active',link.hash===next.querySelector('aside a.active').hash))
 // Keep the directory stationary, even after scrolling far into a long chapter.
 panel.style.paddingTop=offset+'px'
 panel.style.minHeight=Math.ceil(innerHeight-top)+'px'
 panel.replaceChildren(...next.querySelector('section').childNodes)
 if(a.closest('aside') && side.firstElementChild.scrollWidth>side.clientWidth){
  const strip=side.firstElementChild
  strip.scrollLeft+=a.getBoundingClientRect().left-strip.getBoundingClientRect().left+(a.offsetWidth-strip.clientWidth)/2
 }
 if(a.hash!==location.hash)history.pushState(null,'',a.hash)
}
window.addEventListener('scroll',()=>{
 const panel=$('.layout section')
 if(!panel?.style.minHeight)return
 const top=panel.getBoundingClientRect().top
 panel.style.paddingTop=Math.min(parseFloat(panel.style.paddingTop),Math.max(0,$('header').getBoundingClientRect().bottom+22-top))+'px'
 panel.style.minHeight=Math.min(parseFloat(panel.style.minHeight),Math.ceil(innerHeight-top))+'px'
},{passive:true})
function go(){search.value='';render();if(!location.hash||location.hash=='#home')scrollTo(0,0);else if(location.hash!=='#contact'||main.getBoundingClientRect().top<0)main.scrollIntoView();$('aside .active')?.scrollIntoView({block:'nearest',inline:'nearest'})}
window.onhashchange=go
document.onclick=e=>{
 const a=e.target.closest('a')
 if(a?.matches('.layout aside a, .layout .tabs a')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
  e.preventDefault()
  switchChapter(a)
  return
 }
 if(a?.hash&&a.hash===location.hash&&a.origin===location.origin){e.preventDefault();go()}
 const b=e.target.closest('[data-id]')
 if(b)show(dragons[b.dataset.id])
 if(e.target.id==='expand'){let open=Array.from(document.querySelectorAll('.qa')).some(d=>!d.open);document.querySelectorAll('.qa').forEach(d=>d.open=open);e.target.textContent=open?'全部收起 −':'全部展开 ＋'}
 if(e.target===modal||e.target.id==='close')modal.close()
}
search.oninput=render
search.onkeydown=e=>{if(e.key==='Enter'){search.blur();main.scrollIntoView()}}
document.onkeydown=e=>{if(e.key==='/'&&document.activeElement!==search&&!modal.open){e.preventDefault();search.focus();search.scrollIntoView({block:'center'})}}
go()
modal.onclose=()=>{if(!modal.open) modal.querySelector('article').replaceChildren()}
