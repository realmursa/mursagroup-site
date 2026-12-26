{
/* ===== CONFIGURAÇÃO: cole aqui o link do perfil do Discord da Elevats ===== */
const DISCORD_URL='https://discord.com/users/1581136382871601352';
/* ===== CONFIGURAÇÃO DO FORMULÁRIO DE ORÇAMENTO =====
   Endereço que recebe as respostas (o visitante NÃO sai do site).
   Exemplos que funcionam sem servidor próprio:
   - FormSubmit: 'https://formsubmit.co/ajax/SEU-EMAIL@gmail.com'
   - Formspree:  'https://formspree.io/f/SEU-CODIGO'
   Vazio = o site mostra o resumo pronto pra pessoa copiar. */
const FORM_ENDPOINT='https://formsubmit.co/ajax/mursagroup@gmail.com';
/* ======================================================================== */

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const root=document.documentElement;
const LOGO='<svg viewBox="0 0 120 120"><path d="M30 84 60 56l30 28" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 56 60 28l30 28" fill="none" stroke="#ff5b3a" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* animations toggle */
let still=false;try{still=localStorage.getItem('elevats-anim')==='off'}catch(e){}
const aB=$('#anim');
function setA(){root.classList.toggle('still',still);aB.textContent='Animações: '+(still?'desligadas':'ligadas')}
aB.onclick=()=>{still=!still;try{localStorage.setItem('elevats-anim',still?'off':'on')}catch(e){}setA()};setA();

/* toast + discord */
const toast=$('#toast');let tt;
function say(t){toast.textContent=t;toast.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove('on'),2800)}
function openDC(){if(DISCORD_URL)window.open(DISCORD_URL,'_blank');else say('O perfil da Elevats no Discord chega em breve!')}
$$('.dc').forEach(a=>{a.href='#orcamento';a.dataset.go='orcamento';a.removeAttribute('target')});
$$('.dcx').forEach(a=>{if(DISCORD_URL)a.href=DISCORD_URL;else a.addEventListener('click',e=>{e.preventDefault();openDC()})});

/* times */
const now=new Date(),hm=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
$$('.tm').forEach(t=>t.textContent='Hoje às '+hm);

/* channels */
const CH=[['COMEÇA AQUI',[['boas-vindas','boas-vindas'],['o-que-e','o-que-é']]],['TUA SITUAÇÃO',[['a-real','a-real'],['funil','funil']]],['O QUE A GENTE FAZ',[['servicos','serviços'],['metodo','método'],['nichos','nichos']]],['PAPO RETO',[['sem-milagre','sem-milagre'],['duvidas','dúvidas']]],['BORA',[['diagnostico','diagnóstico'],['bora','bora']]]];
$('#chs').innerHTML=CH.map(c=>'<div class="cat">'+c[0]+'</div>'+c[1].map(x=>'<button class="chl" type="button" data-go="'+x[0]+'"><i>#</i>'+x[1]+(x[0]=='diagnostico'?'<span class="nw">NOVO</span>':'')+'</button>').join('')).join('');
const side=$('#side'),scrim=$('#scrim');
function drawer(o){side.classList.toggle('open',o);scrim.classList.toggle('open',o)}
$('#menu').onclick=()=>drawer(true);scrim.onclick=()=>drawer(false);
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(!g)return;e.preventDefault();drawer(false);document.getElementById(g.dataset.go).scrollIntoView({behavior:still?'auto':'smooth'})});

/* scroll bar + glow */
const bar=$('#bar'),cur=$('#cur');
addEventListener('scroll',()=>{bar.style.width=(root.scrollTop/(root.scrollHeight-root.clientHeight)*100)+'%'},{passive:true});
let mx=-500,my=-500,cx=-500,cy=-500;addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY});
(function lp(){cx+=(mx-cx)*.12;cy+=(my-cy)*.12;cur.style.transform='translate('+(cx-130)+'px,'+(cy-130)+'px)';requestAnimationFrame(lp)})();

/* hero words */
const h1=$('#h1');h1.querySelector('.hl').outerHTML="§carteira§";let wi=0;
h1.innerHTML=h1.innerHTML.split(' ').map(w=>{const hl=w.includes('§');w=w.replace(/§/g,'');return '<span class="wd'+(hl?' hl':'')+'" style="animation-delay:'+(.2+wi++*.08)+'s">'+w+'</span>'}).join(' ');
const t0=Date.now();setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);$('#clk').textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')},1000);

/* reactions */
const RX={hero:[['🔥',12],['🚀',8],['👀',5]],oque:[['💯',9],['🤝',6]],real:[['✅',14],['🙏',7]]};
[].slice.call([]).forEach(el=>el.innerHTML=RX[el.dataset.rx].map(r=>'<button type="button" data-c="'+r[1]+'">'+r[0]+' <span>'+r[1]+'</span></button>').join(''));
document.addEventListener('click',e=>{const b=e.target.closest('.rx button');if(!b)return;const on=b.classList.toggle('on');b.querySelector('span').textContent=+b.dataset.c+(on?1:0)});

/* mock */
const S={A:{n:'loja do zé 🔥🔥',c:[['c','GERAL'],['','#geral'],['','#chat-2'],['x','#avisos-velhos'],['x','#precos-ATUALIZADO-v3'],['x','#precos-novo'],['x','#compra-aqui???'],['','#regras'],['','#memes']],
  m:[['Visitante','alguém sabe o preço do logo?'],['Visitante','qual canal compra??'],['Dono','vê no #precos-novo (ou no outro kkk)']],s:'<span>Muita gente entrando</span><span>· <b>quase ninguém</b> comprando</span>'},
 B:{n:'Zé Design Studio',c:[['c','COMECE AQUI'],['h','#boas-vindas'],['','#como-comprar'],['c','LOJA'],['h','#catálogo'],['','#preços'],['','#portfólio'],['c','CONFIANÇA'],['','#avaliações']],
  m:[['Bot da loja','Chegou agora? Começa pelo #catálogo']],k:1,s:'<span>Caminho de compra claro</span><span>· produto <b>bem apresentado</b></span>'}};
function mock(k){const d=S[k];
  $('#ms').innerHTML='<div class="mn">'+d.n+'</div>'+d.c.map((c,i)=>'<div class="mc '+c[0]+'" style="animation-delay:'+i*.04+'s">'+c[1]+'</div>').join('');
  $('#mch').innerHTML=d.m.map((m,i)=>'<div class="mm" style="animation-delay:'+i*.3+'s"><span class="a" style="background:'+(k=='B'?'#2140ff':'#3a3d6b')+'"></span><div><b>'+m[0]+'</b><p>'+m[1]+'</p></div></div>').join('')+(d.k?'<div class="mcard"><strong>Pacote Identidade Visual</strong>Logo + banner + ícones do servidor.<br><span>Abrir ticket de compra</span></div>':'');
  $('#mst').innerHTML=d.s;$('#bA').classList.toggle('on',k=='A');$('#bB').classList.toggle('on',k=='B')}
let auto=true,mk='A';$('#bA').onclick=()=>{auto=false;mock('A')};$('#bB').onclick=()=>{auto=false;mock('B')};mock('A');
setInterval(()=>{if(auto&&!still){mk=mk=='A'?'B':'A';mock(mk)}},4500);
const mkEl=$('#mk');
$('#boas-vindas').addEventListener('pointermove',e=>{if(still)return;const r=mkEl.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;mkEl.style.transform='rotateY('+(x*12)+'deg) rotateX('+(-y*9)+'deg)'});
$('#boas-vindas').addEventListener('pointerleave',()=>mkEl.style.transform='');

/* pains */
const P=[['Lu_Designs','#ff9f6b','entra gente no meu servidor mas quase ninguém compra'],['ZéDaLoja','#7186ff','meus canais tão um labirinto, o povo se perde'],['kaique.rp','#a3e635','minha tabela de preço confunde mais do que ajuda'],['bia_cursos','#f472b6','divulgo e chega gente que não tem nada a ver'],['dudu.edits','#22d3ee','não sei qual produto vende mais nem em que dia'],['marimakes','#fbbf24','meus anúncios são todos iguais e ninguém clica'],['rafa_store','#c4b5fd','o cliente compra uma vez e some pra sempre'],['gabi.art','#ff9f6b','faço tudo sozinha: arte, texto, atendimento, venda'],['vitin_rp','#7186ff','minhas vendas caíram e não sei o porquê'],['nina.shop','#a3e635','meu servidor não passa confiança pra quem chega']];
$('#pains').innerHTML=P.map((p,i)=>'<button type="button" class="um ap" aria-pressed="false" style="animation-delay:'+i*.04+'s"><span class="bx"></span>'+p[2].charAt(0).toUpperCase()+p[2].slice(1)+'</button>').join('');
const PM=[[0,'Toca nas frases que combinam contigo.'],[1,'Já tem <strong>venda escapando</strong>. Pouquinho, mas tá saindo.'],[3,'Teu servidor tá <strong>perdendo cliente toda semana</strong>. Não é falta de esforço, é falta de estrutura.'],[6,'Sendo direto: <strong>tem muito dinheiro ficando na mesa</strong>. Tu trabalha dobrado pra vender metade.'],[9,'Alerta vermelho. <strong>Antes de gastar mais um real com divulgação, teu negócio precisa de estrutura.</strong>']];
function pm(){const n=$$('.um.hit').length;$('#pbar').style.width=n*10+'%';$('#pnum').textContent=n+'/10';let t=PM[0][1];for(const m of PM)if(n>=m[0])t=m[1];$('#ptxt').innerHTML=t}
$('#pains').addEventListener('click',e=>{const b=e.target.closest('.um');if(!b)return;const on=b.classList.toggle('hit');b.setAttribute('aria-pressed',on);pm()});pm();

/* funnel */
const F={A:[[100,'#3a3d6b','Muita gente'],[36,'#3a3d6b','Pouca gente olha'],[6,'#ff5b3a','Quase ninguém']],B:[[72,'#2140ff','Gente certa'],[54,'#2140ff','Olham a loja'],[26,'#ff5b3a','Compram e voltam']]};
$('#fn').innerHTML=['Chega no servidor','Vê o produto','Vira cliente'].map((l,i)=>'<div class="fr"><span>'+l+'</span><div class="ft"><div class="ff" id="ff'+i+'"></div><span class="flab" id="fl'+i+'"></span></div></div>').join('');
function fun(k){F[k].forEach((f,i)=>{const e=$('#ff'+i),t=$('#fl'+i);e.style.width=f[0]+'%';e.style.background=f[1];t.textContent=f[2];const out=f[0]<30;t.style.left=out?'calc('+f[0]+'% + 14px)':'16px';t.style.color=out?(f[1]=='#ff5b3a'?'#ff8a70':'var(--ink)'):'#fff'});$('#fA').classList.toggle('on',k=='A');$('#fB').classList.toggle('on',k=='B')}
$('#fA').onclick=()=>fun('A');$('#fB').onclick=()=>fun('B');

/* services */
const ic=d=>'<svg viewBox="0 0 48 48" fill="none" stroke="#ff5b3a" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>';
const SV=[['Arrumar teu servidor','Teu Discord organizado pra vender.',['Canais organizados','Regras, anúncios e termos','Tabela de preços e loja','Visual e caminho de compra'],'<rect x="6" y="8" width="36" height="32" rx="6"/><path d="M6 18h36M16 18v22"/>'],
 ['Plano de marketing','Calendário com cabeça, não post aleatório.',['Plano semanal e mensal','Campanhas de data especial','Estratégia de lançamento','Plano de crescimento'],'<rect x="8" y="10" width="32" height="30" rx="5"/><path d="M8 20h32M17 6v8M31 6v8"/>'],
 ['Design que vende','Arte bonita com objetivo.',['Banners e flyers','Artes de produto e promo','Design de loja','Visual do servidor'],'<circle cx="24" cy="24" r="16"/><circle cx="18" cy="19" r="3"/><circle cx="29" cy="18" r="3"/><circle cx="31" cy="29" r="3"/>'],
 ['Texto que converte','Mensagem que faz clicar e comprar.',['Lançamentos e promoções','Campanhas relâmpago','Anúncio de parcerias','Recuperar interesse'],'<path d="M10 12h28M10 22h22M10 32h16"/><path d="M34 30l6 6-6 6"/>'],
 ['Trazer clientes','Gente certa chegando no teu servidor.',['Parcerias com servidores','Criadores de conteúdo','Programas de indicação','Tráfego, quando fizer sentido'],'<circle cx="18" cy="18" r="7"/><path d="M6 40c0-7 5-12 12-12s12 5 12 12"/><path d="M34 16v12M28 22h12"/>'],
 ['Sites e landing pages','Teu negócio existindo fora do Discord.',['Landing pages','Sites institucionais','Catálogos de produtos','Páginas de campanha'],'<rect x="6" y="9" width="36" height="28" rx="4"/><path d="M18 43h12M24 37v6"/>'],
 ['Olhar os números','A gente mede e ajusta a rota.',['Resultado de cada campanha','Melhores dias e horários','O que bomba e o que flopa','Relatórios fáceis'],'<path d="M6 40h36"/><path d="M10 32l9-10 7 6 12-14"/>'],
 ['Resgatar vendas','Vendas caíram? Calma, tem diagnóstico.',['Diagnóstico comercial','Revisão de ofertas e textos','Achar o que tá travando','Plano de recuperação'],'<path d="M38 24a14 14 0 1 1-4-10"/><path d="M38 8v8h-8"/>']];
const sg=$('#sg');
sg.innerHTML=SV.map(s=>'<button class="sv" type="button" aria-pressed="false"><div class="fc"><div class="fa"><span class="ico">'+ic(s[3])+'</span><h3>'+s[0]+'</h3><p>'+s[1]+'</p><span class="hint">Toca pra virar ↻</span></div><div class="bk"><b>O que vem dentro</b><ul>'+s[2].map(x=>'<li>'+x+'</li>').join('')+'</ul></div></div></button>').join('');
sg.addEventListener('click',e=>{const b=e.target.closest('.sv');if(b)b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!='true')});
sg.addEventListener('pointermove',e=>{const b=e.target.closest('.sv');if(!b)return;const r=b.getBoundingClientRect();b.style.setProperty('--x',(e.clientX-r.left)+'px');b.style.setProperty('--y',(e.clientY-r.top)+'px')});

/* method */
const M=[['Diagnosticar','Primeiro a gente entende teu negócio.',['Nicho, público e concorrência','Produtos, serviços e preços','Como tá teu servidor hoje','Teus números e objetivos']],
 ['Planejar','O diagnóstico vira plano com prioridade e prazo.',['Objetivos e prioridades','Estratégias e campanhas','O que vai ser entregue e quando','Como a gente vai medir']],
 ['Implementar','Mão na massa, só com o que tu aprovou.',['Execução das ações aprovadas','Dentro do combinado','No prazo certo']],
 ['Medir','Tudo que roda é acompanhado.',['Desempenho de cada ação','Registro dos resultados','Clareza do que dá pra medir']],
 ['Otimizar','O que não funcionou é ajustado. E o ciclo recomeça.',['Oportunidades de melhoria','Ajuste da estratégia','Próximos passos no relatório']]];
const th=$('#thread');let ms=0,mt;
th.innerHTML=M.map((m,i)=>'<button class="sp" type="button" data-i="'+i+'"><span class="n">'+(i+1)+'</span><span><b>'+m[0]+'</b><span class="d">'+m[1]+'<ul>'+m[2].map(x=>'<li>'+x+'</li>').join('')+'</ul></span></span></button>').join('');
function step(i){ms=i;$$('.sp').forEach((s,j)=>{s.classList.toggle('on',j==i);s.classList.toggle('dn',j<i)})}
th.addEventListener('click',e=>{const s=e.target.closest('.sp');if(!s)return;clearInterval(mt);step(+s.dataset.i)});
step(0);

/* niches as roles */
const NC=[['Games e RP','#7186ff',['GTA RP','FiveM','RedM','Minecraft','Roblox','Free Fire','Fortnite','Valorant','CS2','League of Legends','Rust','ARK','DayZ','Tibia e MMOs','Pixelmon','Rocket League','Times de eSports','Torneios','Coaching de jogos','Mods e scripts']],
 ['Criadores','#22d3ee',['Streamers','YouTubers','TikTokers','VTubers','Podcasts','Músicos e beatmakers','Artistas','Fotógrafos','Influenciadores','Fã-clubes']],
 ['+18','#ff5b3a',['Venda de packs','Plaquinhas','Serviços de XCAM','Criadores +18','Assinaturas +18','Lojas de produtos adultos']],
 ['Educação','#a3e635',['Cursos de design','Cursos de ScreenShare','Edição de vídeo','Programação','Idiomas','Finanças e investimentos','Mentorias','Concursos e vestibular','Profissionalizantes','Marketing digital','Produção musical','Grupos de estudo']],
 ['Criativos','#f472b6',['Logos','Banners e flyers','Identidade visual','Design de servidores','Thumbnails','Overlays de stream','Motion design','Modelagem 3D','Editores freelancer','Ilustração e emotes']],
 ['Tech','#fbbf24',['Bots de Discord','Criação de sites','Scripts e plugins','Hospedagem e VPS','Automações','Apps e SaaS','Ferramentas com IA','Suporte técnico']],
 ['Lojas','#34d399',['Streetwear','Sneakers','Perfumes','Acessórios e joias','Eletrônicos','Periféricos gamer','Produtos digitais','Infoprodutos','Colecionáveis','Gift cards']],
 ['Comunidades','#c4b5fd',['Anime e mangá','K-pop','Futebol e esportes','Fitness e treino','RPG de mesa','Social media','Freelancers','Consultorias','Agências pequenas','Eventos e festas']]];
const ALL=NC.flatMap(c=>c[2].map(n=>({n,c:c[0],col:c[1]})));let cat='Todos';
$('#cats').innerHTML=['Todos',...NC.map(c=>c[0])].map(c=>'<button type="button" class="'+(c=='+18'?'x':'')+(c=='Todos'?' on':'')+'">'+c+'</button>').join('');
let showAll=false;const picked=new Set();
function roles(){const q=$('#nqi').value.trim().toLowerCase();
  let L=ALL.filter(x=>(cat=='Todos'||x.c==cat)&&(!q||x.n.toLowerCase().includes(q)||x.c.toLowerCase().includes(q)));
  const cut=cat=='Todos'&&!q&&!showAll&&L.length>24;const tot=L.length;if(cut)L=L.filter((x,i)=>i%Math.ceil(tot/24)==0).slice(0,24);
  $('#roles').innerHTML=(L.length?L.map((x,i)=>'<button type="button" class="role'+(picked.has(x.n)?' on':'')+'" aria-pressed="'+picked.has(x.n)+'" style="--c:'+x.col+';animation-delay:'+Math.min(i*.012,.5)+'s"><i></i>'+x.n+'</button>').join(''):'<p class="note">Não achou? Teu nicho também entra: conta no formulário de orçamento que a gente avalia.</p>')+(cut?'<button type="button" class="morebtn" id="nall">Ver todos os '+tot+' nichos</button>':'');const na=$('#nall');if(na)na.onclick=()=>{showAll=true;roles()}}
$('#cats').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cat=b.textContent;$$('#cats button').forEach(x=>x.classList.toggle('on',x==b));roles()});
$('#nqi').addEventListener('input',roles);roles();
const colOf=n=>(ALL.find(x=>x.n==n)||{}).col||'#7186ff';
function rolecta(n){const box=$('#pickcta');
  if(!n){box.innerHTML='';return}
  if(!box.firstChild){
    box.innerHTML='<div class="pbox"><div class="pmain"><b class="pbt" id="pbt"></b><div class="pchips" id="pchips"></div></div><div class="pact"><a class="cta p" id="rolecta" href="#orcamento" data-go="orcamento">Pedir orçamento <span class="free">grátis</span></a><span class="psub">✓ Sem compromisso. Teus cargos já vão pro formulário.</span></div></div>';
    $('#rolecta').addEventListener('click',()=>{efFill({msg:'Cargos que peguei no site: '+[...picked].join(', ')+'.'});say('Teus cargos já foram pro formulário!')});
    $('#pchips').addEventListener('click',e=>{const b=e.target.closest('[data-rm]');if(!b)return;picked.delete(b.dataset.rm);roles();pickMsg()})}
  $('#pbt').textContent=n==1?'Pegou teu cargo? Agora fala com a gente.':'Pegou '+n+' cargos? Agora fala com a gente.';
  $('#pchips').innerHTML=[...picked].map(x=>'<span class="pchip"><i style="background:'+colOf(x)+'"></i>'+x+'<button type="button" data-rm="'+x+'" aria-label="Tirar '+x+'">×</button></span>').join('')}
function pickMsg(){const n=picked.size,el=$('#pick');rolecta(n);el.hidden=n>0;
  if(!n)el.textContent='Toca nos cargos pra pegar. Pode pegar quantos quiser.'}
$('#roles').addEventListener('click',e=>{const r=e.target.closest('.role');if(!r)return;const n=r.textContent.trim();
  if(picked.has(n))picked.delete(n);else picked.add(n);
  const on=picked.has(n);r.classList.toggle('on',on);r.setAttribute('aria-pressed',on);pickMsg()});
pickMsg();
const nc=$('#ncount');nc.textContent=ALL.length;
function countUp(){if(still||nc.dataset.d)return;nc.dataset.d=1;let v=0;const iv=setInterval(()=>{v+=2;if(v>=ALL.length){v=ALL.length;clearInterval(iv)}nc.textContent=v},22)}

/* compare */
const CP=[['Divulga teu servidor',1,1,1],['Arruma a estrutura de vendas',0,0,1],['Arte com objetivo comercial',0,1,1],['Plano personalizado',0,0,1],['Mede e ajusta resultados',0,0,1],['Fala a língua do teu nicho',0,0,1]];
const ck=v=>v?'<span class="ck">✓</span>':'<span class="xx">–</span>';
$('#cmp').innerHTML='<div class="cr h"><span>O que entrega</span><span>Divulga e some</span><span>Só designer</span><span>Elevats</span></div>'+CP.map(r=>'<div class="cr"><span>'+r[0]+'</span><span>'+ck(r[1])+'</span><span>'+ck(r[2])+'</span><span>'+ck(r[3])+'</span></div>').join('');

/* quiz */
const Q=[['Qual é o teu nicho?',['Games e GTA RP','Cursos','Design e criativos','Conteúdo +18','Loja ou produto','Outro']],
 ['Qual é a maior dor agora?',['Pouca gente chegando','Gente chega mas não compra','As vendas caíram','Servidor bagunçado']],
 ['Como tu cuida do marketing hoje?',['Faço tudo sozinho','Tenho alguém, mas sem estratégia','Ainda não faço nada']],
 ['O que tu quer da Elevats?',['Gestão mensal completa','Um projeto pontual','Primeiro, um diagnóstico']]];
const REC={'Pouca gente chegando':['Trazer clientes','Parcerias, divulgação no lugar certo e campanhas pra levar o público ideal pro teu servidor.'],
 'Gente chega mas não compra':['Arrumar o servidor + texto que converte','Reorganizar canais, preços e mensagens pra destravar a compra.'],
 'As vendas caíram':['Resgatar vendas','Diagnóstico comercial e plano de recuperação antes de gastar mais com divulgação.'],
 'Servidor bagunçado':['Arrumar teu servidor','Canais, regras, loja e visual organizados pra passar confiança logo de cara.']};
const qz=$('#qz');let qi=0,ans=[];
function quiz(){const pr='<div class="qp">'+Q.map((_,i)=>'<i class="'+(i<qi?'on':'')+'"></i>').join('')+'</div>';
  if(qi<Q.length){const q=Q[qi];
    qz.innerHTML=pr+'<div class="qq">'+q[0]+'</div><div class="qo">'+q[1].map((o,i)=>'<button type="button" style="animation-delay:'+i*.05+'s">'+o+'</button>').join('')+'</div>'+(qi?'<button class="back" type="button" id="qb">← Voltar</button>':'');
    qz.querySelectorAll('.qo button').forEach(b=>b.onclick=()=>{ans[qi]=b.textContent;qi++;quiz()});
    const qb=$('#qb');if(qb)qb.onclick=()=>{qi--;quiz()};return}
  const r=REC[ans[1]];
  const txt='Oi, Elevats! Fiz o pré-diagnóstico no site.\n\nNicho: '+ans[0]+(picked.size?'\nCargos que peguei no site: '+[...picked].join(', '):'')+'\nMaior dor: '+ans[1]+'\nMarketing hoje: '+ans[2]+'\nO que eu quero: '+ans[3]+'\nServiço indicado: '+r[0]+'\n\nQuero meu orçamento grátis.';
  qz.innerHTML=pr+'<div class="res"><span class="pk">Teu ponto de partida</span><h3>'+r[0]+'</h3><p style="color:#c6c9e6">'+r[1]+' Tudo começa com o diagnóstico completo do teu servidor.</p><label for="msgx" style="font-weight:800">Teu resumo (vai junto no formulário):</label><textarea id="msgx"></textarea><p class="free-note">✓ O orçamento é grátis e sem compromisso. Tu só paga se fechar o projeto.</p><div class="actions"><a class="cta p" id="cp" href="#orcamento" data-go="orcamento">Levar pro formulário <span class="free">grátis</span></a><button class="cta g" type="button" id="rs">Refazer</button></div></div>';
  $('#msgx').value=txt;burst();
  $('#cp').addEventListener('click',()=>{efFill({nicho:NQ[ans[0]],dor:ans[1],msg:$('#msgx').value.replace(/^Oi, Elevats! /,'').replace(/\n\nQuero meu orçamento grátis\.$/,'')});say('Teu diagnóstico já foi pro formulário!')});
  $('#rs').onclick=()=>{qi=0;ans=[];quiz()}}
quiz();

/* confetti */
const cf=$('#conf'),cc=cf.getContext('2d');let bits=[];
function burst(){if(still)return;cf.width=innerWidth;cf.height=innerHeight;
  bits=Array.from({length:150},()=>({x:innerWidth/2,y:innerHeight*.6,vx:(Math.random()-.5)*16,vy:-Math.random()*16-6,s:5+Math.random()*7,r:Math.random()*6,c:['#ff5b3a','#2140ff','#ffffff','#7186ff'][Math.floor(Math.random()*4)]}));
  (function go(){cc.clearRect(0,0,cf.width,cf.height);bits.forEach(b=>{b.vy+=.45;b.x+=b.vx;b.y+=b.vy;b.r+=.2;cc.save();cc.translate(b.x,b.y);cc.rotate(b.r);cc.fillStyle=b.c;cc.fillRect(-b.s/2,-b.s/4,b.s,b.s/2);cc.restore()});
    bits=bits.filter(b=>b.y<cf.height+40);if(bits.length)requestAnimationFrame(go);else cc.clearRect(0,0,cf.width,cf.height)})()}

/* faq */
const FQ=[['Vocês garantem que eu vou vender mais?','Não, e desconfia de quem garante. A gente garante um processo sério: diagnóstico, plano, execução e ajuste com base nos números.'],
 ['Preciso contratar tudo de uma vez?','Não. Dá pra começar com um serviço só, um projeto pontual ou ir direto pra gestão mensal.'],
 ['Meu servidor é pequeno. Vale a pena?','A Elevats foi feita pra pequenos negócios que vendem no Discord. O diagnóstico mostra o que faz sentido pro teu tamanho.'],
 ['Vocês atendem meu nicho?','Games, criadores, cursos, design, lojas, tech, conteúdo +18 legal e muito mais. Dá uma olhada no #nichos.'],
 ['Vocês precisam de acesso ao meu servidor?','Só o necessário pra fazer o combinado, com permissões controladas e sigilo.'],
 ['Quanto custa?','O orçamento é grátis e sem compromisso. O valor do projeto depende do que teu negócio precisa e sai na proposta, depois do diagnóstico.'],
 ['Como eu começo?','Preenche o formulário de orçamento no #bora. É grátis e a gente te responde no WhatsApp.']];
$('#fq').innerHTML=FQ.map(f=>'<details><summary>'+f[0]+'</summary><p>'+f[1]+'</p></details>').join('');

/* compose box bot */
const cmp2=$('#compose'),ask=$('#ask');
ask.onclick=()=>{cmp2.classList.add('open');ask.style.display='none';setTimeout(()=>$('#cmsg').focus(),50)};
$('#cclose').onclick=()=>{cmp2.classList.remove('open');ask.style.display=''};
document.addEventListener('click',e=>{if(e.target.closest('#dock [data-go]')){cmp2.classList.remove('open');ask.style.display=''}});
const dock=$('#dock');
const BOTR=[[/pre[cç]o|custa|valor|quanto/,'O orçamento é grátis e sem compromisso! O valor do projeto depende do que teu negócio precisa. Bora fazer o #diagnóstico?','diagnostico'],
 [/nicho|atende|\+18|adulto|gta|rp|curso|loja|design/,'A gente atende todo tipo de negócio no Discord. Pega teu cargo no #nichos!','nichos'],
 [/servi[cç]o|faz|fazem/,'Arrumar servidor, marketing, design, texto, trazer cliente, sites e mais. Vê no #serviços.','servicos'],
 [/contato|discord|falar|chamar|fechar|contratar/,'Bora! É só preencher o formulário de orçamento no #bora. É grátis e sem compromisso!','orcamento'],
 [/garant|promet|funciona/,'Promessa de milagre a gente não faz. Olha o #sem-milagre pra entender o porquê.','sem-milagre']];
function add(html){const d=document.createElement('div');d.innerHTML=html;dock.appendChild(d.firstChild);while(dock.children.length>8)dock.firstChild.remove();dock.scrollTop=dock.scrollHeight}
$('#cform').addEventListener('submit',e=>{e.preventDefault();const v=$('#cmsg').value.trim();if(!v)return;$('#cmsg').value='';
  const esc=v.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  add('<div class="m"><div class="av">TU</div><div class="mb"><div class="mh"><b>Visitante</b></div><p style="margin:0">'+esc+'</p></div></div>');
  add('<div class="typing" id="tp"><span><i></i><i></i><i></i></span>Elevats está digitando…</div>');
  const l=v.toLowerCase();let r=['Boa pergunta! Faz o #diagnóstico que em 4 cliques a gente te mostra o melhor caminho.','diagnostico'];for(const b of BOTR)if(b[0].test(l)){r=[b[1],b[2]];break}
  setTimeout(()=>{const t=$('#tp');if(t)t.remove();add('<div class="m"><div class="av elv">'+LOGO+'</div><div class="mb"><div class="mh"><b>Elevats</b><span class="bot">BOT</span></div><p style="margin:0 0 8px">'+r[0]+'</p><button class="cta b" type="button" data-go="'+r[1]+'" style="min-height:38px;font-size:14px">Ir pro canal</button></div></div>')},still?0:1100)});

/* scramble channel titles */
const SC='ABCDEFGHIJKLMNOPQRSTUVWXYZ#@$%&';
function scr(el){if(still||el.dataset.d)return;el.dataset.d=1;const fin=el.textContent;let f=0;
  const iv=setInterval(()=>{el.textContent=fin.split('').map((c,i)=>c==' '||i<f?c:SC[Math.floor(Math.random()*SC.length)]).join('');f+=Math.max(1,fin.length/20);if(f>=fin.length){clearInterval(iv);el.textContent=fin}},35)}

/* active channel */
const secs=$$('.chan');
const co=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const s=e.target;
  $('#hname').textContent=s.dataset.n;$('#htopic').textContent=s.dataset.t;
  $$('.chl').forEach(c=>c.classList.toggle('on',c.dataset.go==s.id));
  const h=s.querySelector('.ch-h h2');if(h&&s.id!='boas-vindas')scr(h);
  if(s.id=='funil'&&!s.dataset.done){s.dataset.done=1;setTimeout(()=>fun('A'),200)}
  if(s.id=='nichos')countUp();
  if(s.id=='sem-milagre')$('#cmp').classList.add('go')}),{rootMargin:'-40% 0px -55% 0px'});
secs.forEach(s=>co.observe(s));
setTimeout(()=>{if(!$('#funil').dataset.done)fun('A')},4000);

/* reveal: transform only, text always visible */
const ro=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('lo');ro.unobserve(e.target)}}),{threshold:.06});
$$('.w').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight&&!still){el.classList.add('lo');ro.observe(el)}});
/* ===== formulário de orçamento ===== */
const NQ={'Games e GTA RP':'Games e GTA RP','Cursos':'Cursos e mentorias','Design e criativos':'Design e criativos','Conteúdo +18':'Conteúdo +18','Loja ou produto':'Loja ou produto','Outro':'Outro'};
const ef=$('#ef'),efSt=$('#ef-status');
function efFill(o){if(!ef)return;
  if(o.nicho){$('#ef-nicho').value=o.nicho;efAdult()}
  if(o.dor){const c=ef.querySelector('input[name=dores][value="'+o.dor+'"]');if(c)c.checked=true}
  if(o.msg){const m=$('#ef-msg');if(!m.value.includes(o.msg))m.value=(m.value?m.value+'\n\n':'')+o.msg}}
function efAdult(){}
const efMask=v=>{let d=v.replace(/\D/g,'');if(d.startsWith('55')&&d.length>11)d=d.slice(2);d=d.slice(0,11);
  if(d.length<=2)return d?'('+d:'';if(d.length<=6)return '('+d.slice(0,2)+') '+d.slice(2);
  if(d.length<=10)return '('+d.slice(0,2)+') '+d.slice(2,6)+'-'+d.slice(6);return '('+d.slice(0,2)+') '+d.slice(2,7)+'-'+d.slice(7)};
function efErr(el,msg){const f=el.closest('.ef-f'),s=el.id=='ef-ok'?$('.ef-err-ok'):el.id=='ef-18'?$('.ef-err-18'):f&&f.querySelector('.ef-err');if(f)f.classList.toggle('bad',!!msg);if(s)s.textContent=msg||'';
  if(el.setAttribute)el.setAttribute('aria-invalid',msg?'true':'false')}
function efCheck(){let first=null;const bad=(el,m)=>{efErr(el,m);if(m&&!first)first=el};
  const n=$('#ef-nome'),em=$('#ef-email'),w=$('#ef-whats'),ni=$('#ef-nicho'),ok=$('#ef-ok');
  bad(n,n.value.trim().length<2?'Escreve teu nome.':'');
  bad(em,!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value.trim())?'Coloca um e-mail válido.':'');
  const wd=w.value.replace(/\D/g,'');bad(w,wd.length<10||wd.length>11?'Coloca teu WhatsApp com DDD.':'');
  bad(ni,!ni.value?'Escolhe teu nicho.':'');
  bad($('#ef-18'),!$('#ef-18').checked?'Confirma que tu tem 18 anos ou mais.':'');
    bad(ok,!ok.checked?'Precisa aceitar pra gente poder te responder.':'');
  return first}
function efData(){const fd=new FormData(ef),o={};
  for(const [k,v] of fd.entries()){if(k=='_honey')continue;const t=String(v).trim();if(!t)continue;o[k]=o[k]?o[k]+', '+t:t}
  o.maior18=o.maior18?'Sim':undefined;o.aceite=o.aceite?'Sim':undefined;Object.keys(o).forEach(k=>o[k]===undefined&&delete o[k]);return o}
const EFL={nome:'Nome',email:'E-mail',whatsapp:'WhatsApp',discord:'Discord',nicho:'Nicho',membros:'Membros',servidor:'Servidor',maior18:'Maior de 18',vende:'Já vende',dores:'Maior dor',servicos:'Quer',investimento:'Investimento por mês',inicio:'Quer começar',mensagem:'Mensagem',aceite:'Aceitou o uso dos dados'};
const efTxt=o=>'Pedido de orçamento — Elevats\n\n'+Object.keys(EFL).filter(k=>o[k]).map(k=>EFL[k]+': '+o[k]).join('\n');
if(ef){
  $('#ef-whats').addEventListener('input',e=>{e.target.value=efMask(e.target.value)});
  $('#ef-nicho').addEventListener('change',efAdult);
  ef.addEventListener('input',e=>{const f=e.target.closest('.ef-f');if(f&&f.classList.contains('bad'))efCheck()});
  ef.addEventListener('change',e=>{const f=e.target.closest('.ef-f');if((f&&f.classList.contains('bad'))||(e.target.id=='ef-ok'&&$('.ef-err-ok').textContent)||(e.target.id=='ef-18'&&$('.ef-err-18').textContent))efCheck()});
  ef.addEventListener('submit',async e=>{e.preventDefault();efSt.textContent='';efSt.className='ef-status';
    if(ef.elements._honey.value)return;
    const first=efCheck();if(first){efSt.textContent='Confere os campos marcados em vermelho.';efSt.classList.add('bad');(first.type=='checkbox'?first:first).focus();return}
    const o=efData(),btn=$('#ef-btn');
    if(!FORM_ENDPOINT){efDone(o,false);return}
    btn.disabled=true;btn.firstChild.textContent='Enviando… ';
    let sent=false;
    for(let i=0;i<2&&!sent;i++){try{const r=await fetch(FORM_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(Object.assign({_subject:'Novo pedido de orçamento — '+o.nome,_template:'table',_captcha:'false'},o))});let j={};try{j=await r.json()}catch(x){}sent=r.ok&&String(j.success)!=='false'}catch(err){}}
    btn.disabled=false;btn.firstChild.textContent='Quero meu orçamento ';
    if(sent)efDone(o,true);
    else{efSt.innerHTML='Não deu pra enviar agora. Tenta de novo em instantes ou <button type="button" class="ef-link" id="ef-copy">copia o resumo</button> e manda no Discord.';efSt.classList.add('bad');
      $('#ef-copy').onclick=()=>{try{navigator.clipboard.writeText(efTxt(o)).then(()=>say('Resumo copiado!'))}catch(err){}}}});
  function efDone(o,sent){ef.hidden=true;const d=$('#ef-done');d.hidden=false;
    const by='WhatsApp';d.querySelector('h3').textContent=sent?'Recebido! Teu orçamento tá a caminho.':'Quase lá! Falta só um passo.';d.querySelector('.ef-ok').textContent=sent?'✓':'1';
    $('#ef-done-t').innerHTML=sent?'Valeu, '+o.nome.split(' ')[0].replace(/[<>&"]/g,'')+'! A Elevats vai te chamar no <b>'+by+'</b> em breve. Fica de olho.'
      :'Teu pedido tá pronto. Copia o resumo e manda pra Elevats no Discord que a gente te responde no <b>'+by+'</b>.<textarea class="ef-sum" readonly>'+efTxt(o).replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]))+'</textarea><span class="ef-acts"><button type="button" class="cta p" id="ef-cp">Copiar resumo</button><a class="cta b" href="'+(DISCORD_URL||'#')+'" target="_blank" rel="noopener">Abrir o Discord</a></span>';
    const cpb=$('#ef-cp');if(cpb)cpb.onclick=()=>{try{navigator.clipboard.writeText(efTxt(o)).then(()=>say('Resumo copiado! Cola na DM da Elevats.'),()=>{d.querySelector('.ef-sum').select();say('Copia o resumo e cola na DM.')})}catch(err){d.querySelector('.ef-sum').select()}};
    if(sent)burst();d.focus({preventScroll:true});$('#orcamento').scrollIntoView({behavior:still?'auto':'smooth',block:'start'})}
  $('#ef-new').onclick=()=>{ef.reset();efAdult();ef.querySelectorAll('.bad').forEach(x=>x.classList.remove('bad'));ef.querySelectorAll('.ef-err').forEach(x=>x.textContent='');$('#ef-done').hidden=true;ef.hidden=false;$('#ef-nome').focus()};
}
}

/* botão "Pergunta pro bot" some quando o rodapé aparece, pra não cobrir os links e as redes da Mursa */
{const ft=document.querySelector('.mursa-footer'),ak=document.getElementById('ask');
 if(ft&&ak&&'IntersectionObserver' in window){const fo2=new IntersectionObserver(es=>es.forEach(e=>ak.classList.toggle('nearfoot',e.isIntersecting)));fo2.observe(ft)}}

/* botão "Pergunta pro bot" só aparece depois que a pessoa começa a rolar, pra não cobrir a abertura no celular */
{const ak=document.getElementById('ask');if(ak){const upd=()=>ak.classList.toggle('away',window.scrollY<320&&!document.getElementById('compose').classList.contains('open'));upd();addEventListener('scroll',upd,{passive:true})}}
