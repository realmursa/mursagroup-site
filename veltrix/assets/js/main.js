{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RM=()=>false;
const rot=()=>((Math.random()*6-3).toFixed(1))+'deg';

/* Menu */
const bg=$('vp-burger'),dr=$('vp-drawer');
bg.addEventListener('click',()=>{const o=bg.getAttribute('aria-expanded')==='true';bg.setAttribute('aria-expanded',String(!o));o?dr.removeAttribute('data-open'):dr.setAttribute('data-open','')});
dr.addEventListener('click',e=>{if(e.target.closest('a')){bg.setAttribute('aria-expanded','false');dr.removeAttribute('data-open')}});

/* Adesivos arrastáveis */
const board=$('vp-board');
board.querySelectorAll('.vp-stk').forEach(s=>{let sx,sy,ox,oy,id=null;
 s.addEventListener('pointerdown',e=>{id=e.pointerId;s.setPointerCapture(id);const r=s.getBoundingClientRect(),b=board.getBoundingClientRect();ox=r.left-b.left;oy=r.top-b.top;sx=e.clientX;sy=e.clientY;s.style.left=ox+'px';s.style.top=oy+'px';s.style.right='auto';s.style.bottom='auto';s.classList.add('vp-drag')});
 s.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const b=board.getBoundingClientRect();s.style.left=Math.max(-20,Math.min(b.width-s.offsetWidth+20,ox+e.clientX-sx))+'px';s.style.top=Math.max(-20,Math.min(b.height-s.offsetHeight+20,oy+e.clientY-sy))+'px'});
 const up=()=>{id=null;s.classList.remove('vp-drag')};s.addEventListener('pointerup',up);s.addEventListener('pointercancel',up);
 s.addEventListener('keydown',e=>{const k={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[e.key];if(!k)return;e.preventDefault();const b=board.getBoundingClientRect(),r=s.getBoundingClientRect();s.style.right='auto';s.style.bottom='auto';s.style.left=(r.left-b.left+k[0])+'px';s.style.top=(r.top-b.top+k[1])+'px'})});

/* Marquee entorta com a velocidade da rolagem */
const mq=$('vp-mq');let lastY=scrollY,skew=0;
const sk=()=>{const v=scrollY-lastY;lastY=scrollY;skew+=(Math.max(-14,Math.min(14,v*.6))-skew)*.15;mq.style.transform=`rotate(-1.5deg) skewX(${skew.toFixed(2)}deg)`;requestAnimationFrame(sk)};sk();

/* Capas */
const covers=[
 {k:'EDIÇÃO MOBILE',n:'Apps pra celular',h:'no bolso de todo mundo',c:'#FFE600',d:'Android, iPhone ou os dois com um projeto só. Telas lindas, rápidas e fáceis de usar.',l:['Delivery','Apps comerciais','Relacionamento com clientes','Gerenciamento','Organização','Multiplataforma'],s:'<svg viewBox="0 0 100 100"><rect x="28" y="6" width="44" height="88" rx="12" fill="#111"/><rect x="33" y="14" width="34" height="70" rx="7" fill="#FF2E93"/></svg>'},
 {k:'EDIÇÃO DESKTOP',n:'Programas pra PC',h:'Windows, macOS e Linux',c:'#00D98B',d:'Softwares que automatizam tarefas, organizam o trampo e aumentam a produtividade.',l:['Sistemas administrativos','Gestão financeira','Estoque e vendas','Automação','Produtividade','Desktop sob medida'],s:'<svg viewBox="0 0 100 100"><rect x="8" y="18" width="84" height="54" rx="8" fill="#111"/><rect x="14" y="24" width="72" height="42" rx="4" fill="#FFE600"/><rect x="38" y="74" width="24" height="10" fill="#111"/></svg>'},
 {k:'EDIÇÃO NEGÓCIOS',n:'Sistemas e plataformas',h:'tudo conectado num lugar',c:'#fff',d:'A base digital do negócio: painéis, cadastros, vendas, pagamentos e agendamentos.',l:['ERP','CRM','SaaS','Marketplaces','Pagamentos','Reservas e agendamentos','Login e cadastro','Painéis administrativos'],s:'<svg viewBox="0 0 100 100"><rect x="8" y="8" width="38" height="38" rx="8" fill="#1F3DFF"/><rect x="54" y="8" width="38" height="38" rx="19" fill="#FF2E93"/><rect x="8" y="54" width="38" height="38" rx="19" fill="#00D98B"/><rect x="54" y="54" width="38" height="38" rx="8" fill="#111"/></svg>'},
 {k:'EDIÇÃO FUTURO',n:'IA e automação',h:'o sistema trabalha por você',c:'#FF2E93',d:'Inteligência artificial, automação de processos e integrações entre sistemas.',l:['IA integrada','Automação de processos','Integrações','Análise de dados','APIs','Nuvem','Bancos de dados personalizados'],s:'<svg viewBox="0 0 100 100"><path d="M50 4C56 36 64 44 96 50 64 56 56 64 50 96 44 64 36 56 4 50 36 44 44 36 50 4Z" fill="#FFE600" stroke="#111" stroke-width="4"/></svg>'}
];
let cv=0;const rots=['-4deg','3deg','-2deg','4deg'];
$('vp-covers').innerHTML=covers.map((o,i)=>`<button class="vp-cover" style="background:${o.c};--r:${rots[i]}" aria-pressed="${i===cv}" data-i="${i}"><small><span>${esc(o.k)}</span><span>VELTRIX</span></small>${o.s}<span><b>${esc(o.n)}</b><i>${esc(o.h)}</i></span></button>`).join('');
const drawCv=()=>{const o=covers[cv];$('vp-cv').innerHTML=`<div><h3>${esc(o.n)}</h3><p>${esc(o.d)}</p></div><ul>${o.l.map((x,i)=>`<li style="animation-delay:${i*60}ms;transform:rotate(${rot()})">${esc(x)}</li>`).join('')}</ul>`};
$('vp-covers').addEventListener('click',e=>{const b=e.target.closest('.vp-cover');if(!b)return;cv=+b.dataset.i;$('vp-covers').querySelectorAll('.vp-cover').forEach((x,i)=>x.setAttribute('aria-pressed',String(i===cv)));drawCv()});
drawCv();

/* Combo */
const plats=[{id:'cel',n:'Celular',st:['Flutter (Dart)','Firebase'],w:'Flutter cria o app pra Android e iPhone com um código só; Firebase cuida de login, dados e notificações.'},{id:'pc',n:'Computador',st:['C# + .NET','SQLite'],w:'C# com .NET dá programas rápidos e estáveis; SQLite guarda dados no próprio PC, leve e sem instalação extra.'},{id:'web',n:'Web / SaaS',st:['Next.js (TypeScript)','PostgreSQL'],w:'Next.js com TypeScript gera plataformas rápidas e fáceis de manter; PostgreSQL aguenta muitos usuários e dados importantes.'}];
const goals=[{id:'loja',n:'Vender'},{id:'agenda',n:'Agendar horários'},{id:'gestao',n:'Gerir a empresa'},{id:'comun',n:'Falar com clientes'}];
const extras=[{id:'ia',n:'IA',t:'Python + IA'},{id:'pag',n:'Pagamentos',t:'API de pagamentos'},{id:'not',n:'Notificações',t:'Push e lembretes'},{id:'adm',n:'Painel admin',t:'Painel com permissões'},{id:'login',n:'Login seguro',t:'Autenticação segura'}];
const st={p:'cel',g:'agenda',x:new Set(['not'])};
const opt=(list,k,sel)=>list.map(o=>`<button class="vp-opt" data-k="${k}" data-v="${o.id}" aria-pressed="${sel(o.id)}">${esc(o.n)}</button>`).join('');
const drawOpts=()=>{$('vp-o1').innerHTML=opt(plats,'p',v=>st.p===v);$('vp-o2').innerHTML=opt(goals,'g',v=>st.g===v);$('vp-o3').innerHTML=opt(extras,'x',v=>st.x.has(v))};
const drawRec=(anim)=>{const p=plats.find(x=>x.id===st.p),g=goals.find(x=>x.id===st.g),xs=extras.filter(x=>st.x.has(x.id));const d=new Date();const pad=n=>String(n).padStart(2,'0');
 const r=$('vp-receipt');r.innerHTML=`<h4>VELTRIX</h4><p class="vp-c">comanda do seu projeto · ${pad(d.getDate())}/${pad(d.getMonth()+1)} ${pad(d.getHours())}:${pad(d.getMinutes())}</p><hr><div class="vp-line"><span>Plataforma</span><b>${esc(p.n)}</b></div><div class="vp-line"><span>Objetivo</span><b>${esc(g.n)}</b></div>${xs.map(x=>`<div class="vp-line"><span>+ ${esc(x.n)}</span><b>${esc(x.t)}</b></div>`).join('')}<hr><p><b>Stack sugerida:</b> ${[...p.st,...xs.map(x=>x.t)].map(esc).join(' · ')}</p><p style="margin-top:8px">${esc(p.w)}</p><hr><div class="vp-line vp-total"><span>TOTAL</span><b>proposta sob medida</b></div><span class="vp-stamp">BORA!</span><small>Sugestão inicial. A tecnologia final é definida no planejamento, conforme requisitos, orçamento e plataformas.</small>`;
 if(anim&&!RM()){r.classList.remove('vp-print');void r.offsetWidth;r.classList.add('vp-print')}};
$('combo').addEventListener('click',e=>{const b=e.target.closest('.vp-opt');if(!b)return;const k=b.dataset.k,v=b.dataset.v;if(k==='x'){st.x.has(v)?st.x.delete(v):st.x.add(v)}else st[k]=v;drawOpts();drawRec(true);$('combo').querySelector(`.vp-opt[data-k="${k}"][data-v="${v}"]`).focus()});
drawOpts();drawRec(false);

/* Passos */
const passos=[['Análise e planejamento','A gente entende a ideia, os problemas e os objetivos.'],['Arquitetura','Tecnologias, banco de dados e estrutura definidos.'],['Design e experiência','Telas modernas, intuitivas e responsivas.'],['Desenvolvimento','Código organizado, reutilizável e com boas práticas.'],['Testes e qualidade','Funcionamento, integração, desempenho, segurança e compatibilidade.'],['Otimização','Menos memória, menos processamento, zero gargalo.'],['Entrega','Instalado, publicado nas lojas ou no ar na nuvem.'],['Suporte e evolução','Manutenção, atualizações e novas funções.']];
const tc=['#FFE600','#00D98B','#FF2E93','#fff'];
$('vp-tickets').innerHTML=passos.map((p,i)=>`<li class="vp-ticket vp-rv" style="--c:${tc[i%4]};transition-delay:${(i%2)*90}ms"><span class="vp-ticket-n">${i+1}</span><div><h3>${esc(p[0])}</h3><p>${esc(p[1])}</p></div></li>`).join('');

/* Desempenho */
$('vp-perf-tags').innerHTML=['Menos RAM','Menos CPU','Carregamento inteligente','Recursos comprimidos','Processamento assíncrono','Consultas otimizadas','Qualquer tela','Testes em hardwares diferentes'].map(t=>`<li style="--r:${rot()}">${esc(t)}</li>`).join('');

/* Carimbos */
const chk=[['Login seguro','Autenticação protegida desde o início.'],['Criptografia','Dados sensíveis protegidos quando necessário.'],['Níveis de acesso','Cada um vê só o que precisa.'],['Backups','Estratégias de recuperação, sem perrengue.'],['Validação de dados','Entradas checadas e sanitizadas.'],['LGPD','Adequação quando aplicável.'],['Navegação intuitiva','Ninguém se perde nas telas.'],['Responsivo e acessível','Funciona em qualquer tela, pra todo mundo.']];
$('vp-checks').innerHTML=chk.map(([h,p],i)=>`<div class="vp-chk vp-rv" style="--r:${rot()};transition-delay:${(i%4)*80}ms"><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('');

/* Tecnologias em faixas */
const cats=[
 ['Linguagens','#FF2E93','#111114','40s',[['Python','Automações, inteligência artificial, sistemas e back-end.'],['JavaScript','Aplicações web, sistemas interativos e full-stack.'],['TypeScript','Aplicações robustas e escaláveis.'],['Java','Sistemas empresariais e Android.'],['Kotlin','Android nativo.'],['Swift','Apps nativos para iPhone e macOS.'],['C#','Programas Windows e sistemas empresariais com .NET.'],['C++','Alto desempenho e controle de recursos.'],['Dart','Apps multiplataforma com Flutter.'],['PHP','Sistemas web e aplicações empresariais.']]],
 ['Frameworks','#FFE600','#111114','48s',[['React','Interfaces web rápidas e interativas.'],['Next.js','Sites e plataformas web completas.'],['React Native','Apps Android e iOS com JavaScript.'],['Flutter','Apps multiplataforma com visual caprichado.'],['Electron','Programas desktop com tecnologias web.'],['.NET','Sistemas robustos em C#.'],['Node.js','Back-end e APIs em JavaScript.'],['Django','Back-end completo em Python.'],['FastAPI','APIs rápidas em Python.'],['Spring Boot','Sistemas empresariais em Java.'],['Qt','Programas desktop de alto desempenho.']]],
 ['Bancos de dados','#00D98B','#111114','34s',[['PostgreSQL','Dados importantes e muitos usuários.'],['MySQL','Sistemas web e empresariais.'],['MongoDB','Dados flexíveis, sem tabela fixa.'],['SQLite','Banco leve direto no aparelho.'],['Firebase','Login, dados e notificações em tempo real.'],['Redis','Cache e respostas instantâneas.']]],
 ['Nuvem e infra','#1F3DFF','#ffffff','42s',[['AWS','Nuvem escalável.'],['Azure','Nuvem da Microsoft.'],['Google Cloud','Nuvem do Google.'],['Docker','Mesmo ambiente do teste ao lançamento.'],['Kubernetes','Escala automática de serviços.'],['Git e GitHub','Versionamento e trabalho em equipe.'],['CI/CD','Testes e deploy automáticos.']]]
];
let tsel='Python';
const tset=(c,copy)=>`<div class="vp-row-set"${copy?' aria-hidden="true"':''}>${c[4].map(([n])=>`<button class="vp-tc" style="--c:${c[1]};--fc:${c[2]}" data-n="${esc(n)}" aria-pressed="${n===tsel}"${copy?' tabindex="-1"':''}>${esc(n)}</button>`).join('')}</div>`;
$('vp-rows').innerHTML=cats.map(c=>`<div class="vp-row" role="group" aria-label="${esc(c[0])}"><div class="vp-row-in" style="--d:${parseInt(c[3])*2}s">${tset(c,0)}${tset(c,1)}${tset(c,1)}${tset(c,1)}</div></div>`).join('');
const tdet=()=>{const c=cats.find(c=>c[4].some(x=>x[0]===tsel)),t=c[4].find(x=>x[0]===tsel);const d=$('vp-tdet');d.style.setProperty('--c',c[1]);d.style.setProperty('--fc',c[2]);d.innerHTML=`<small>${esc(c[0])}</small><strong>${esc(t[0])}</strong><p>${esc(t[1])}</p>`;d.style.animation='none';void d.offsetWidth;d.style.animation=''};
$('vp-rows').addEventListener('click',e=>{const b=e.target.closest('.vp-tc');if(!b)return;tsel=b.dataset.n;$('vp-rows').querySelectorAll('.vp-tc').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.n===tsel)));tdet()});
tdet();

/* Chat */
const faq=[['Preciso saber programar?','Nada! Você traz a ideia e o objetivo; a gente organiza as funcionalidades, escolhe as tecnologias e explica tudo de um jeito simples.'],['Fazem app pra Android e iPhone?','Sim. Nativo pra cada sistema ou multiplataforma, atendendo os dois com um projeto só. Depende do que o app faz, do prazo e do orçamento.'],['E programa pra PC?','Também: Windows, macOS e Linux, com a configuração mínima definida antes de começar.'],['Quanto custa?','Depende das funcionalidades, plataformas e integrações. Cada projeto ganha uma proposta própria depois que a gente entende a ideia.'],['Quanto tempo leva?','Varia com o tamanho do projeto. O prazo sai no planejamento e vem na proposta.'],['Roda em celular simples?','É o nosso diferencial: otimizamos pra configurações diferentes, inclusive as mais simples, sempre que tecnicamente possível.'],['Dá pra crescer depois?','Dá. A arquitetura nasce pronta pra crescer, e tem manutenção e evolução depois da entrega.']];
const chat=$('vp-chat'),qs=$('vp-qs');
chat.innerHTML='<div class="vp-msg vp-them">Oii! Aqui é a VELTRIX. Pode perguntar o que quiser.</div>';
qs.innerHTML=faq.map(([q],i)=>`<button class="vp-q" data-i="${i}">${esc(q)}</button>`).join('');
qs.addEventListener('click',e=>{const b=e.target.closest('.vp-q');if(!b||b.disabled)return;b.disabled=true;const [q,a]=faq[+b.dataset.i];
 chat.insertAdjacentHTML('beforeend',`<div class="vp-msg vp-me">${esc(q)}</div><div class="vp-msg vp-them vp-wait"><span class="vp-typing" aria-label="digitando"><i></i><i></i><i></i></span></div>`);chat.scrollTop=chat.scrollHeight;
 setTimeout(()=>{const w=chat.querySelector('.vp-wait');w.classList.remove('vp-wait');w.textContent=a;chat.scrollTop=chat.scrollHeight},RM()?0:900)});

/* Título final em onda */
const mh=$('vp-manda-h');let ci=0;mh.innerHTML=mh.textContent.split(' ').map(w=>`<span style="display:inline-block;white-space:nowrap;animation:none">${[...w].map(c=>`<span style="animation-delay:${(ci++)*90}ms">${esc(c)}</span>`).join('')}</span>`).join(' ');

/* Explosão de formas nos botões finais */
const shapes=['★','●','■','▲','✦'],cols=['#FFE600','#00D98B','#1F3DFF','#fff','#111'];
document.querySelectorAll('[data-burst]').forEach(b=>b.addEventListener('click',e=>{if(RM())return;for(let i=0;i<18;i++){const s=document.createElement('span');s.className='vp-burst';s.textContent=shapes[i%5];s.style.color=cols[i%5];s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';const a=Math.random()*Math.PI*2,d=80+Math.random()*140;s.style.setProperty('--dx',Math.cos(a)*d+'px');s.style.setProperty('--dy',Math.sin(a)*d+'px');s.style.setProperty('--dr',(Math.random()*720-360)+'deg');document.body.appendChild(s);setTimeout(()=>s.remove(),1000)}}));

/* Revelar */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('vp-in');io.unobserve(e.target)}}),{threshold:.2});
document.querySelectorAll('.vp-rv,.vp-chk').forEach(el=>io.observe(el));
}

/* Formulário de contato: validação, máscara e envio para mursagroup@gmail.com pelo FormSubmit */
{
const $=id=>document.getElementById(id);
const form=$('vp-form');
if(form){
const ENDPOINT='https://formsubmit.co/ajax/mursagroup@gmail.com';
const whats=$('vp-whats'),desc=$('vp-desc'),count=$('vp-desc-count'),status=$('vp-status'),send=$('vp-send'),done=$('vp-done');
const checked=name=>[...form.querySelectorAll(`input[name="${name}"]`)].some(i=>i.checked);
const rules=[
 ['vp-nome',()=>$('vp-nome').value.trim().length>=2,'Escreva seu nome.'],
 ['vp-whats',()=>{const d=whats.value.replace(/\D/g,'');return d.length===10||d.length===11},'Informe um WhatsApp com DDD, como (11) 91234-5678.'],
 ['vp-email',()=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test($('vp-email').value.trim()),'Informe um e-mail válido, como voce@email.com.'],
 ['vp-tipo',()=>!!$('vp-tipo').value,'Escolha o que você quer criar.'],
 ['vp-plat',()=>checked('Plataformas'),'Marque pelo menos uma opção.'],
 ['vp-desc',()=>desc.value.trim().length>=20,'Conte um pouco mais sobre a ideia (pelo menos 20 caracteres).'],
 ['vp-etapa',()=>checked('Fase do projeto'),'Escolha a fase do projeto.'],
 ['vp-idade',()=>$('vp-idade').checked,'É preciso ter 18 anos ou mais para contratar.'],
 ['vp-lgpd',()=>$('vp-lgpd').checked,'É preciso aceitar o uso dos dados para enviar.']
];
const target=id=>id==='vp-plat'?$('vp-plat'):id==='vp-etapa'?form.querySelector('input[name="Fase do projeto"]').closest('.vp-f-chips'):$(id);
rules.forEach(([id])=>{const t=target(id),err=id+'-err';if(t.tagName==='DIV')t.setAttribute('aria-describedby',err);else t.setAttribute('aria-describedby',err)});
const show=(id,ok,msg)=>{const t=target(id);$(id+'-err').textContent=ok?'':msg;if(t.tagName==='DIV')t.dataset.invalid=String(!ok);else t.setAttribute('aria-invalid',String(!ok));return ok};
const check=id=>{const r=rules.find(x=>x[0]===id);return show(id,r[1](),r[2])};
const touched=new Set();
form.addEventListener('input',e=>{const f=e.target.closest('.vp-f-field,.vp-f-check');const r=rules.find(([id])=>{const t=target(id);return t===e.target||t.contains(e.target)});if(r&&touched.has(r[0]))check(r[0])});
form.addEventListener('change',e=>{const r=rules.find(([id])=>{const t=target(id);return t===e.target||t.contains(e.target)});if(r){touched.add(r[0]);check(r[0])}});
form.addEventListener('focusout',e=>{const r=rules.find(([id])=>$(id)===e.target);if(r&&e.target.value){touched.add(r[0]);check(r[0])}});
/* Máscara do WhatsApp: (11) 91234-5678 */
whats.addEventListener('input',()=>{let d=whats.value.replace(/\D/g,'').slice(0,11);let v=d;if(d.length>2)v=`(${d.slice(0,2)}) ${d.slice(2)}`;if(d.length>6)v=`(${d.slice(0,2)}) ${d.slice(2,d.length===11?7:6)}-${d.slice(d.length===11?7:6)}`;whats.value=v});
/* Contador da descrição */
const upd=()=>{count.textContent=`${desc.value.length} / 3000`};desc.addEventListener('input',upd);upd();
/* Envio */
form.addEventListener('submit',async e=>{
 e.preventDefault();status.textContent='';
 const bad=rules.filter(([id])=>!check(id));rules.forEach(([id])=>touched.add(id));
 if(bad.length){status.textContent=bad.length===1?'Falta 1 campo para enviar.':`Faltam ${bad.length} campos para enviar.`;const t=target(bad[0][0]);(t.tagName==='DIV'?t.querySelector('input'):t).focus();return}
 const fd=new FormData(form);
 if(fd.get('_honey')){form.hidden=true;done.hidden=false;return}
 send.disabled=true;send.textContent='Enviando…';
 try{
  const res=await fetch(ENDPOINT,{method:'POST',headers:{Accept:'application/json'},body:fd});
  const j=await res.json().catch(()=>({}));
  if(!res.ok||String(j.success)!=='true')throw new Error(j.message||'falha');
  form.hidden=true;done.hidden=false;done.focus();form.reset();upd();touched.clear();
 }catch(err){
  /* Se o envio em segundo plano falhar, envia pelo modo normal do FormSubmit */
  status.textContent='Enviando pelo modo alternativo…';
  HTMLFormElement.prototype.submit.call(form);
 }finally{send.disabled=false;send.textContent='Enviar meu projeto →'}
});
$('vp-again').addEventListener('click',()=>{done.hidden=true;form.hidden=false;status.textContent='';rules.forEach(([id])=>show(id,true,''));$('vp-nome').focus()});
/* "Pedir minha proposta" do combo já preenche o formulário */
const cta=$('vp-receipt-cta');
if(cta)cta.addEventListener('click',()=>{
 const p=document.querySelector('#vp-o1 .vp-opt[aria-pressed=true]')?.textContent.trim();
 const g=document.querySelector('#vp-o2 .vp-opt[aria-pressed=true]')?.textContent.trim();
 const xs=[...document.querySelectorAll('#vp-o3 .vp-opt[aria-pressed=true]')].map(b=>b.textContent.trim());
 const map={'Celular':['Aplicativo para celular',['Android','iPhone (iOS)']],'Computador':['Programa para computador',['Windows']],'Web / SaaS':['Plataforma web ou SaaS',['Navegador (web)']]};
 const m=map[p];
 if(m){$('vp-tipo').value=m[0];form.querySelectorAll('input[name="Plataformas"]').forEach(i=>{i.checked=m[1].includes(i.value)})}
 if(!desc.value.trim()&&g){desc.value=`Montei no combo do site: ${p} para ${g.toLowerCase()}${xs.length?`, com ${xs.join(', ').toLowerCase()}`:''}. `;upd()}
 setTimeout(()=>$('vp-nome').focus({preventScroll:true}),700);
});
}
}
