/* Habilia — protótipo navegável, sem back-end. O estado fica apenas neste navegador. */
(() => {
const KEY = 'Habilia-v1';
const $ = s => document.querySelector(s);
const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hoje = () => new Date().toLocaleDateString('pt-BR');
const dataBR = (dias, hora) => { const d = new Date(Date.now() + dias * 864e5); return d.toLocaleDateString('pt-BR') + (hora ? ' às ' + hora : ''); };

const ICONS = {
  home:'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', search:'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4',
  star:'M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2-5.6-3.2L6.4 20l1.3-6.2L3 9.500l6.3-.7z', swap:'M4 8h14l-4-4M20 16H6l4 4',
  wallet:'M4 7h15a1 1 0 011 1v11H5a2 2 0 01-2-2V6a2 2 0 012-2h12M16 13h.01', user:'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c1-5 15-5 16 0',
  shield:'M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-5', gear:'M4 7h16M4 17h16M9 4v6M15 14v6',
  out:'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10', menu:'M4 7h16M4 12h16M4 17h16', check:'M5 12l5 5L19 7'
};
const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;
const coin = '<span class="coin" aria-hidden="true">S</span>';
const NAV = [['inicio','home','Início'],['explorar','search','Explorar'],['recomendacoes','star','Recomendações'],['trocas','swap','Minhas trocas'],['carteira','wallet','Minha carteira'],['perfil','user','Meu perfil'],['skillverify','shield','SkillVerify'],['configuracoes','gear','Configurações']];

/* ---------- estado ---------- */
function contaDemo() {
  return {
    logado:true, novo:false,
    user:{nome:'Marina Costa',email:'marina@exemplo.com',desc:'Analista administrativa. Ensino Excel e quero destravar o inglês.',foto:'',
      ensina:[['Excel','Avançado'],['Oratória','Intermediário']], aprende:['Inglês','Figma','Violão']},
    mov:[
      {d:dataBR(-20),t:'Bônus de boas-vindas',v:2,tipo:'bonus'},
      {d:dataBR(-12),t:'Aula de Excel para Camila Nogueira',v:1},
      {d:dataBR(-9),t:'Aula de Inglês com Bruno Tavares',v:-1},
      {d:dataBR(-5),t:'Aula de Excel para Ana Beatriz Lima',v:1}
    ],
    trocas:[
      {id:1,p:'felipe',skill:'Excel',papel:'ensinar',status:'recebida',quando:dataBR(4,'19h')},
      {id:2,p:'ana',skill:'Figma',papel:'aprender',status:'agendada',quando:dataBR(2,'18h30')},
      {id:3,p:'bruno',skill:'Inglês',papel:'aprender',status:'concluida',quando:dataBR(-9)},
      {id:4,p:'camila',skill:'Excel',papel:'ensinar',status:'concluida',quando:dataBR(-12)}
    ],
    certs:[{skill:'Excel',arquivo:'certificado-excel-avancado.pdf',status:'Verificado',d:dataBR(-15)}],
    notif:{email:true,lembrete:true}, tema:''
  };
}
let st = null;
try { st = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
if (!st || !st.user) st = {...contaDemo(), logado:false};
const salvar = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };

const saldo = () => st.mov.reduce((s, m) => s + m.v, 0);
const pessoa = id => PESSOAS.find(p => p.id === id);
const verificada = s => st.certs.some(c => c.skill === s && c.status === 'Verificado');
const iniciais = n => n.split(' ').filter(Boolean).slice(0, 2).map(x => x[0].toUpperCase()).join('');
const avatar = (p, extra = '') => p.foto
  ? `<img class="avatar ${extra}" src="${p.foto}" alt="Foto de ${esc(p.nome)}">`
  : `<span class="avatar ${['','c','g'][p.nome.length % 3]} ${extra}" aria-hidden="true">${esc(iniciais(p.nome))}</span>`;
const selo = v => v ? `<span class="tag">${icon('shield')}Certificado verificado</span>` : '<span class="tag plain">Declarado</span>';
const primeiroNome = () => st.user.nome.split(' ')[0];

/* Compatibilidade: o que a pessoa ensina x o que você quer aprender, e vice-versa */
const compat = p => {
  const meEnsina = p.oferece.map(o => o[0]).filter(s => st.user.aprende.includes(s));
  const querDeMim = p.deseja.filter(s => st.user.ensina.some(e => e[0] === s));
  return {meEnsina, querDeMim, pontos: meEnsina.length * 2 + querDeMim.length};
};
const compativeis = () => PESSOAS.filter(p => compat(p).pontos).sort((a, b) => compat(b).pontos - compat(a).pontos);

/* ---------- componentes ---------- */
function cardPessoa(p, skill) {
  const c = compat(p);
  const foco = skill || c.meEnsina[0] || p.oferece[0][0];
  const o = p.oferece.find(x => x[0] === foco);
  return `<article class="card stack">
    <div class="person">${avatar(p)}<div><a class="link" href="#perfil-${p.id}">${p.nome}</a><div class="muted small">★ ${p.nota.toFixed(1)} · ${p.cidade}</div></div></div>
    <div><h3>${foco}</h3><div class="muted small">${HABILIDADES[foco]} · Nível ${o[1].toLowerCase()}</div></div>
    <div class="chips">${selo(o[2])}${c.querDeMim.length ? `<span class="tag coral">${icon('swap')}Quer aprender ${c.querDeMim[0]}</span>` : ''}</div>
    <div class="row" style="margin-top:auto"><button class="btn sm" data-a="pedir" data-p="${p.id}" data-s="${foco}">Solicitar · 1 SkillCoin</button><a class="btn ghost sm" href="#perfil-${p.id}">Ver perfil</a></div>
  </article>`;
}
const titulo = (t, sub) => `<header><h1>${t}</h1><p class="muted">${sub}</p></header>`;
const vazio = (t, link) => `<p class="muted">${t}${link ? ` <a href="#${link[0]}">${link[1]}</a>` : ''}</p>`;
const itemMov = m => `<li><div><strong>${esc(m.t)}</strong> ${m.tipo === 'bonus' ? '<span class="tag gold">Bônus inicial</span>' : ''}<div class="muted small">${m.d}</div></div><span class="num ${m.v > 0 ? 'pos' : 'neg'}">${m.v > 0 ? '+' : '−'}${Math.abs(m.v)} SC</span></li>`;

/* ---------- páginas do app ---------- */
const PAGINAS = {
  inicio() {
    const rec = [...new Set([...st.user.aprende, ...Object.keys(HABILIDADES)])].filter(s => !st.user.ensina.some(e => e[0] === s)).slice(0, 6);
    const comp = compativeis().slice(0, 3);
    return `${titulo(`Olá, ${esc(primeiroNome())}!`, 'Veja o que dá para aprender e ensinar hoje.')}
    <section class="card hero-bal"><div><div>Saldo atual</div><div class="big num">${coin}${saldo()} <span style="font-size:1.1rem">SkillCoins</span></div></div><a class="btn" href="#carteira">Abrir carteira</a></section>
    <nav class="quick" aria-label="Acesso rápido">${[['explorar','search','Explorar habilidades'],['trocas','swap','Minhas trocas'],['skillverify','shield','Verificar habilidade'],['perfil','user','Meu perfil']].map(q => `<a class="card" href="#${q[0]}">${icon(q[1])}${q[2]}</a>`).join('')}</nav>
    <section class="stack"><h2>Habilidades recomendadas</h2><div class="chips">${rec.map(s => `<button class="chip" data-a="ver-skill" data-s="${s}">${s}</button>`).join('')}</div></section>
    <section class="stack"><div class="row between"><h2>Pessoas compatíveis com você</h2><a href="#recomendacoes">Ver todas</a></div><div class="grid">${comp.map(p => cardPessoa(p)).join('') || vazio('Ainda não há combinações para os seus interesses.', ['explorar','Explorar o catálogo'])}</div></section>
    <section class="card stack"><h2>Atividades recentes</h2><ul class="list">${st.mov.slice(-4).reverse().map(itemMov).join('')}</ul></section>`;
  },
  explorar() {
    return `${titulo('Explorar habilidades', 'Busque por habilidade, pessoa ou cidade.')}
    <div class="search">${icon('search')}<input id="busca" type="text" aria-label="Pesquisar" placeholder="Ex.: inglês, Figma, Diego" value="${esc(filtro.q)}"></div>
    <div class="chips" role="group" aria-label="Categorias">${['Todas', ...CATEGORIAS].map(c => `<button class="chip" data-a="cat" data-c="${c}" aria-pressed="${filtro.cat === c}">${c}</button>`).join('')}</div>
    <div id="resultados">${resultados()}</div>`;
  },
  recomendacoes() {
    return `${titulo('Recomendações', 'Pessoas que ensinam o que você quer aprender ou procuram o que você ensina.')}
    <div class="chips">${st.user.aprende.map(s => `<span class="tag">Quero aprender: ${s}</span>`).join('')}</div>
    <div class="grid">${compativeis().map(p => cardPessoa(p)).join('') || vazio('Nenhuma combinação encontrada.', ['explorar','Explorar o catálogo'])}</div>`;
  },
  trocas() {
    const lista = f => st.trocas.filter(f);
    const bloco = (t, itens, msg) => `<section class="card stack"><h2>${t}</h2>${itens.length ? `<ul class="list">${itens.map(linhaTroca).join('')}</ul>` : vazio(msg)}</section>`;
    return `${titulo('Minhas trocas', 'Solicitações, aulas agendadas e histórico.')}
    ${bloco('Solicitações recebidas', lista(t => t.status === 'recebida'), 'Nenhum pedido aguardando você.')}
    ${bloco('Solicitações enviadas', lista(t => t.status === 'enviada'), 'Você não tem pedidos pendentes.')}
    ${bloco('Atividades agendadas', lista(t => t.status === 'agendada'), 'Nada agendado por enquanto.')}
    ${bloco('Histórico de trocas concluídas', lista(t => t.status === 'concluida'), 'As trocas concluídas aparecerão aqui.')}`;
  },
  carteira() {
    const ent = st.mov.filter(m => m.v > 0).reduce((s, m) => s + m.v, 0);
    const sai = -st.mov.filter(m => m.v < 0).reduce((s, m) => s + m.v, 0);
    return `${titulo('Minha carteira', '1 SkillCoin equivale a 1 hora de aula. São créditos virtuais, sem valor em dinheiro.')}
    <section class="card hero-bal"><div><div>Saldo disponível</div><div class="big num">${coin}${saldo()} <span style="font-size:1.1rem">SkillCoins</span></div></div><a class="btn" href="#explorar">Usar meus créditos</a></section>
    <div class="grid"><div class="card"><div class="muted">Créditos recebidos</div><div class="big num pos">+${ent}</div></div><div class="card"><div class="muted">Créditos utilizados ou reservados</div><div class="big num neg">−${sai}</div></div></div>
    <section class="card stack"><h2>Histórico de movimentações</h2>
      <div class="chips" role="group" aria-label="Filtrar">${[['todas','Todas'],['in','Recebidos'],['out','Utilizados']].map(f => `<button class="chip" data-a="fmov" data-f="${f[0]}" aria-pressed="${filtro.mov === f[0]}">${f[1]}</button>`).join('')}</div>
      <ul class="list">${[...st.mov].reverse().filter(m => filtro.mov === 'todas' || (filtro.mov === 'in') === (m.v > 0)).map(itemMov).join('') || '<li class="muted">Nenhuma movimentação neste filtro.</li>'}</ul></section>`;
  },
  perfil(id) {
    if (id && pessoa(id)) {
      const p = pessoa(id);
      return `<a href="#explorar">← Voltar ao catálogo</a>
      <section class="card row">${avatar(p, 'lg')}<div style="flex:1;min-width:200px"><h1>${p.nome}</h1><p class="muted">${p.cidade} · ★ ${p.nota.toFixed(1)}</p><p>${p.desc}</p></div></section>
      <div class="cols"><section class="card stack"><h2>Ensina</h2><ul class="list">${p.oferece.map(o => `<li><div><strong>${o[0]}</strong><div class="muted small">Nível ${o[1].toLowerCase()}</div></div><div class="row">${selo(o[2])}<button class="btn sm" data-a="pedir" data-p="${p.id}" data-s="${o[0]}">Solicitar</button></div></li>`).join('')}</ul></section>
      <div class="stack"><section class="card stack"><h2>Quer aprender</h2><div class="chips">${p.deseja.map(s => `<span class="tag coral">${s}</span>`).join('')}</div></section>
      <section class="card stack"><h2>Avaliações</h2><ul class="list">${p.avaliacoes.map(a => `<li><div><strong>${a[0]}</strong> <span aria-label="${a[1]} de 5">${'★'.repeat(a[1])}</span><div class="muted">${a[2]}</div></div></li>`).join('')}</ul></section></div></div>`;
    }
    const u = st.user;
    return `<section class="card row">${avatar(u, 'lg')}<div style="flex:1;min-width:200px"><h1>${esc(u.nome)}</h1><p class="muted">${esc(u.email)}</p><p>${esc(u.desc)}</p></div><a class="btn ghost" href="#configuracoes">Editar perfil</a></section>
    <div class="cols"><section class="card stack"><h2>Habilidades que ofereço</h2><ul class="list">${u.ensina.map(e => `<li><div><strong>${e[0]}</strong><div class="muted small">Nível ${e[1].toLowerCase()}</div></div>${selo(verificada(e[0]))}</li>`).join('')}</ul><a href="#skillverify">Comprovar uma habilidade</a></section>
    <div class="stack"><section class="card stack"><h2>Quero aprender</h2><div class="chips">${u.aprende.map(s => `<span class="tag coral">${s}</span>`).join('')}</div></section>
    <section class="card stack"><h2>Avaliações</h2>${st.novo ? vazio('Você receberá avaliações depois da primeira troca.') : '<ul class="list"><li><div><strong>Camila N.</strong> ★★★★★<div class="muted">Aprendi a montar minha planilha de custos.</div></div></li><li><div><strong>Ana B.</strong> ★★★★★<div class="muted">Didática excelente.</div></div></li></ul>'}</section></div></div>`;
  },
  skillverify() {
    const ok = st.user.ensina.filter(e => verificada(e[0]));
    return `${titulo('SkillVerify', 'Envie comprovantes para mostrar o selo de certificado verificado.')}
    <div class="cols"><form class="card stack" id="form-cert"><h2>Enviar certificado</h2>
      <label>Habilidade<select name="skill">${st.user.ensina.map(e => `<option>${e[0]}</option>`).join('')}</select></label>
      <label>Arquivo (PDF ou imagem)<input type="file" name="arq" accept=".pdf,image/*"></label>
      <p class="muted small">Demonstração: o arquivo não é enviado a nenhum servidor. Só o nome aparece na lista.</p>
      <p class="error" id="erro" hidden></p><button class="btn">Enviar para análise</button></form>
    <div class="stack"><section class="card stack"><h2>Habilidades comprovadas</h2><div class="chips">${ok.map(e => `<span class="tag">${icon('shield')}${e[0]}</span>`).join('') || vazio('Nenhuma ainda.')}</div></section>
    <section class="card stack"><h2>Status das verificações</h2><ul class="list">${st.certs.map((c, i) => `<li><div><strong>${c.skill}</strong><div class="muted small">${esc(c.arquivo)} · ${c.d}</div></div><div class="row"><span class="tag ${c.status === 'Verificado' ? '' : 'gold'}">${c.status}</span>${c.status === 'Em análise' ? `<button class="btn ghost sm" data-a="aprovar" data-i="${i}">Simular aprovação</button>` : ''}</div></li>`).join('') || '<li class="muted">Nenhum certificado enviado.</li>'}</ul></section></div></div>`;
  },
  configuracoes() {
    const u = st.user;
    return `${titulo('Configurações', 'Ajuste seu perfil e a aparência.')}
    <div class="cols"><form class="card stack" id="form-perfil"><h2>Dados do perfil</h2>
      <label>Nome<input type="text" name="nome" required value="${esc(u.nome)}"></label>
      <label>Descrição<textarea name="desc" rows="3">${esc(u.desc)}</textarea></label>
      <label>Foto (fica só neste navegador)<input type="file" name="foto" accept="image/*"></label>
      <button class="btn">Salvar alterações</button></form>
    <div class="stack"><section class="card stack"><h2>Preferências</h2>
      <label>Tema<select id="tema">${[['','Do sistema'],['light','Claro'],['dark','Escuro']].map(t => `<option value="${t[0]}" ${st.tema === t[0] ? 'selected' : ''}>${t[1]}</option>`).join('')}</select></label>
      <label class="check"><input type="checkbox" data-n="email" ${st.notif.email ? 'checked' : ''}>Avisos por e-mail (ilustrativo)</label>
      <label class="check"><input type="checkbox" data-n="lembrete" ${st.notif.lembrete ? 'checked' : ''}>Lembrete de aulas (ilustrativo)</label></section>
    <section class="card stack"><h2>Demonstração</h2><p class="muted">Apaga as alterações feitas neste navegador e volta à tela inicial.</p><button class="btn ghost" data-a="reset">Reiniciar protótipo</button></section></div></div>`;
  }
};

const filtro = {q:'', cat:'Todas', mov:'todas'};
const semAcento = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
function resultados() {
  const q = semAcento(filtro.q.trim());
  const itens = PESSOAS.flatMap(p => p.oferece.map(o => [p, o[0]]))
    .filter(([p, s]) => (filtro.cat === 'Todas' || HABILIDADES[s] === filtro.cat) && semAcento(`${s} ${p.nome} ${p.cidade}`).includes(q));
  return itens.length ? `<p class="muted small" style="margin-bottom:10px">${itens.length} ${itens.length === 1 ? 'oferta' : 'ofertas'}</p><div class="grid">${itens.map(([p, s]) => cardPessoa(p, s)).join('')}</div>`
    : vazio('Nenhuma oferta encontrada. Tente outro termo ou categoria.');
}
function linhaTroca(t) {
  const p = pessoa(t.p);
  const acoes = {
    recebida:`<button class="btn sm" data-a="aceitar" data-i="${t.id}">Aceitar</button><button class="btn ghost sm" data-a="recusar" data-i="${t.id}">Recusar</button>`,
    enviada:`<span class="tag gold">Aguardando resposta</span><button class="btn ghost sm" data-a="simular-aceite" data-i="${t.id}">Simular aceite</button><button class="btn ghost sm" data-a="cancelar" data-i="${t.id}">Cancelar</button>`,
    agendada:`<button class="btn sm" data-a="concluir" data-i="${t.id}">Marcar como concluída</button><button class="btn ghost sm" data-a="cancelar" data-i="${t.id}">Cancelar</button>`,
    concluida:`<span class="tag">${icon('check')}Concluída</span>`
  }[t.status];
  return `<li><div class="person">${avatar(p)}<div><strong>${t.skill}</strong> <span class="tag ${t.papel === 'ensinar' ? 'coral' : ''}">${t.papel === 'ensinar' ? 'Você ensina' : 'Você aprende'}</span><div class="muted small">com <a href="#perfil-${p.id}">${p.nome}</a> · ${t.quando}</div></div></div><div class="row">${acoes}</div></li>`;
}

/* ---------- páginas públicas ---------- */
const logo = `<div class="logo"><b>${icon('swap')}</b>Habilia</div>`;
function boasVindas() {
  return `<main class="public"><header class="row between">${logo}<div class="row"><a class="btn ghost sm" href="#entrar">Entrar</a><a class="btn sm" href="#cadastro">Criar conta</a></div></header>
  <section class="hero"><div class="stack" style="gap:20px"><h1>Conhecimento compartilhado, <em>oportunidades multiplicadas</em></h1>
    <p class="lead">No Habilia você ensina o que domina, ganha SkillCoins e usa esses créditos para aprender com outras pessoas.</p>
    <div class="row"><a class="btn" href="#cadastro">Criar conta e ganhar 2 SkillCoins</a><a class="btn ghost" href="#entrar">Entrar</a></div></div>
    <div class="swap" aria-label="Exemplo de troca">
      <div class="card person">${avatar({nome:'Marina Costa'})}<div><strong>Marina ensina Excel</strong><div class="muted small">e ganha 1 SkillCoin</div></div></div>
      <div class="mid">${coin} 1 hora = 1 SkillCoin ${icon('swap')}</div>
      <div class="card person">${avatar(pessoa('bruno'))}<div><strong>Bruno ensina Inglês</strong><div class="muted small">e Marina usa o crédito para aprender</div></div></div></div></section>
  <section class="stack"><h2>Como funciona</h2><div class="grid steps">
    <div class="card"><h3>Crie seu perfil</h3><p class="muted">Diga o que sabe ensinar e o que quer aprender. Você começa com 2 SkillCoins.</p></div>
    <div class="card"><h3>Encontre pessoas</h3><p class="muted">Busque no catálogo ou siga as recomendações compatíveis.</p></div>
    <div class="card"><h3>Troque conhecimento</h3><p class="muted">Agende uma aula. Quem ensina recebe o crédito quando ela é concluída.</p></div></div></section></main>`;
}
function entrar() {
  return `<main class="public"><a class="link" href="#boas-vindas">${logo}</a><form class="card stack narrow" id="form-login"><h1>Entrar</h1>
  <p class="muted">Acesso demonstrativo: não há autenticação. Qualquer senha abre a conta de exemplo.</p>
  <label>E-mail<input type="email" name="email" required value="${esc(st.user.email)}"></label>
  <label>Senha<input type="password" name="senha" required value="demonstracao"></label>
  <button class="btn">Entrar</button><p>Ainda não tem conta? <a href="#cadastro">Criar conta</a></p></form></main>`;
}
function cadastro() {
  const opcoes = n => `<div class="chips">${Object.keys(HABILIDADES).map(s => `<label class="chip check"><input type="checkbox" name="${n}" value="${s}">${s}</label>`).join('')}</div>`;
  return `<main class="public"><a class="link" href="#boas-vindas">${logo}</a><form class="card stack narrow" id="form-cadastro" autocomplete="off"><h1>Criar conta</h1>
  <p class="muted">Protótipo: use dados fictícios. A senha não é guardada.</p>
  <label>Nome<input type="text" name="nome" required maxlength="60"></label>
  <label>E-mail<input type="email" name="email" required></label>
  <label>Senha (mínimo de 6 caracteres)<input type="password" name="senha" required minlength="6" autocomplete="new-password"></label>
  <fieldset><legend>Quero ensinar</legend>${opcoes('ensina')}</fieldset>
  <fieldset><legend>Quero aprender</legend>${opcoes('aprende')}</fieldset>
  <p class="error" id="erro" role="alert" hidden></p><button class="btn">Finalizar cadastro</button></form></main>`;
}

/* ---------- navegação ---------- */
let atual = '', pendente = '';
const rota = () => location.hash.slice(1) || atual || 'boas-vindas';
function ir(h) { if (location.hash === '#' + h) render(); else location.hash = h; }
function render() {
  if (st.tema) document.documentElement.dataset.theme = st.tema;
  let r = rota();
  const publicas = {'boas-vindas':boasVindas, entrar, cadastro};
  const [base, ...resto] = r.split('-');
  const interna = Object.hasOwn(PAGINAS, base);
  if (!Object.hasOwn(publicas, r) && !(interna && st.logado)) r = st.logado ? 'inicio' : 'boas-vindas';
  const mudou = r !== atual; atual = r;
  if (publicas[r]) $('#app').innerHTML = publicas[r]();
  else {
    const pg = Object.hasOwn(PAGINAS, base) && r !== 'inicio' ? base : r;
    const ativo = pg === 'perfil' && resto.length ? 'explorar' : pg;
    $('#app').innerHTML = `<div class="shell" id="shell"><div class="top">${logo}<button data-a="menu" aria-label="Abrir menu">${icon('menu')}</button></div>
    <div class="scrim" data-a="menu"></div>
    <nav class="side" aria-label="Menu principal">${logo}${NAV.map(n => `<a href="#${n[0]}" ${ativo === n[0] ? 'aria-current="page"' : ''}>${icon(n[1])}${n[2]}</a>`).join('')}<span class="sep"></span><button data-a="sair">${icon('out')}Sair</button></nav>
    <main class="main">${PAGINAS[pg](resto[0])}</main></div>`;
  }
  if (mudou) { window.scrollTo(0, 0); fecharModal(); }
  if (pendente) { modal(pendente); pendente = ''; }
}

/* ---------- interações ---------- */
let tToast;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(tToast); tToast = setTimeout(() => t.hidden = true, 3500); }
function modal(html) { const m = $('#modal'); m.innerHTML = `<div class="card stack" role="dialog" aria-modal="true">${html}</div>`; m.hidden = false; m.querySelector('input,button').focus(); }
function fecharModal() { $('#modal').hidden = true; $('#modal').innerHTML = ''; }
function atualizar(msg) { salvar(); render(); if (msg) toast(msg); }
const troca = id => st.trocas.find(t => t.id === +id);

const ACOES = {
  menu: () => $('#shell').classList.toggle('open'),
  fechar: fecharModal,
  sair: () => { st.logado = false; salvar(); ir('boas-vindas'); },
  reset: () => { try { localStorage.removeItem(KEY); } catch (e) {} st = {...contaDemo(), logado:false}; delete document.documentElement.dataset.theme; ir('boas-vindas'); },
  'ver-skill': d => { filtro.q = d.s; filtro.cat = 'Todas'; ir('explorar'); },
  cat: d => { filtro.cat = d.c; render(); },
  fmov: d => { filtro.mov = d.f; render(); },
  pedir: d => {
    const p = pessoa(d.p);
    if (saldo() < 1) return modal(`<h2>Saldo insuficiente</h2><p>Você precisa de 1 SkillCoin. Ensine uma habilidade para ganhar créditos.</p><button class="btn" data-a="fechar">Entendi</button>`);
    modal(`<h2>Solicitar aula de ${d.s}</h2><p>Com ${p.nome}. 1 SkillCoin fica reservado até a conclusão e volta se você cancelar.</p>
      <form class="stack" id="form-pedido" data-p="${p.id}" data-s="${d.s}"><label>Data e horário sugeridos<input type="datetime-local" name="quando" required></label>
      <div class="row"><button class="btn">Enviar solicitação</button><button type="button" class="btn ghost" data-a="fechar">Voltar</button></div></form>`);
  },
  aceitar: d => { troca(d.i).status = 'agendada'; atualizar('Pedido aceito. A aula está agendada.'); },
  recusar: d => { st.trocas = st.trocas.filter(t => t.id !== +d.i); atualizar('Pedido recusado.'); },
  'simular-aceite': d => { troca(d.i).status = 'agendada'; atualizar('Aceite simulado. A aula está agendada.'); },
  cancelar: d => {
    const t = troca(d.i);
    if (t.papel === 'aprender') st.mov.push({d:hoje(), t:`Devolução: aula de ${t.skill} cancelada`, v:1});
    st.trocas = st.trocas.filter(x => x !== t);
    atualizar(t.papel === 'aprender' ? 'Cancelada. 1 SkillCoin voltou ao seu saldo.' : 'Aula cancelada.');
  },
  concluir: d => {
    const t = troca(d.i); t.status = 'concluida'; t.quando = hoje();
    if (t.papel === 'ensinar') st.mov.push({d:hoje(), t:`Aula de ${t.skill} para ${pessoa(t.p).nome}`, v:1});
    atualizar(t.papel === 'ensinar' ? 'Troca concluída. Você ganhou 1 SkillCoin.' : 'Troca concluída.');
  },
  aprovar: d => { st.certs[d.i].status = 'Verificado'; atualizar('Certificado verificado (simulação).'); }
};

document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (b) ACOES[b.dataset.a](b.dataset);
  else if (e.target.id === 'modal') fecharModal();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { fecharModal(); $('#shell')?.classList.remove('open'); } });
document.addEventListener('input', e => { if (e.target.id === 'busca') { filtro.q = e.target.value; $('#resultados').innerHTML = resultados(); } });
document.addEventListener('change', e => {
  if (e.target.id === 'tema') { st.tema = e.target.value; if (!st.tema) delete document.documentElement.dataset.theme; atualizar(); }
  if (e.target.dataset.n) { st.notif[e.target.dataset.n] = e.target.checked; salvar(); }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, fd = new FormData(f);
  const erro = m => { const p = f.querySelector('#erro'); p.textContent = m; p.hidden = false; };
  if (f.id === 'form-login') { st.logado = true; salvar(); ir('inicio'); }
  if (f.id === 'form-cadastro') {
    const nome = fd.get('nome').trim(), ensina = fd.getAll('ensina'), aprende = fd.getAll('aprende');
    if (!nome) return erro('Informe seu nome.');
    if (!ensina.length || !aprende.length) return erro('Escolha ao menos uma habilidade para ensinar e uma para aprender.');
    st = {logado:true, novo:true, tema:st.tema, notif:st.notif, trocas:[], certs:[],
      user:{nome, email:fd.get('email'), desc:'Novo no Habilia.', foto:'', ensina:ensina.map(s => [s, 'Intermediário']), aprende},
      mov:[{d:hoje(), t:'Bônus de boas-vindas', v:2, tipo:'bonus'}]};
    salvar();
    pendente = `<div class="big">${coin}+2</div><h2>Boas-vindas, ${esc(primeiroNome())}!</h2><p>Você recebeu seus 2 SkillCoins de boas-vindas.</p><button class="btn" data-a="fechar">Começar</button>`;
    ir('inicio');
  }
  if (f.id === 'form-pedido') {
    const {p, s} = f.dataset;
    st.trocas.push({id:Date.now(), p, skill:s, papel:'aprender', status:'enviada', quando:new Date(fd.get('quando')).toLocaleString('pt-BR', {dateStyle:'short', timeStyle:'short'})});
    st.mov.push({d:hoje(), t:`Reserva: aula de ${s} com ${pessoa(p).nome}`, v:-1});
    fecharModal(); atualizar('Solicitação enviada. Veja em Minhas trocas.');
  }
  if (f.id === 'form-cert') {
    const arq = fd.get('arq');
    if (!arq || !arq.name) return erro('Escolha um arquivo antes de enviar.');
    st.certs.push({skill:fd.get('skill'), arquivo:arq.name, status:'Em análise', d:hoje()});
    atualizar('Certificado enviado para análise.');
  }
  if (f.id === 'form-perfil') {
    const nome = fd.get('nome').trim();
    if (!nome) return toast('Informe seu nome.');
    st.user.nome = nome; st.user.desc = fd.get('desc').trim();
    const foto = fd.get('foto');
    if (foto && foto.size) {
      if (!foto.type.startsWith('image/') || foto.size > 1e6) return toast('Use uma imagem de até 1 MB.');
      const r = new FileReader(); r.onload = () => { st.user.foto = r.result; atualizar('Perfil salvo.'); }; r.readAsDataURL(foto);
    } else atualizar('Perfil salvo.');
  }
});
window.addEventListener('hashchange', render);
render();
})();
