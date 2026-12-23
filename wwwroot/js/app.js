
/* Habilia — protótipo navegável, sem back-end. O estado fica apenas neste navegador. */
(() => {
const KEY = 'Habilia-v1';
const $ = s => document.querySelector(s);
const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CONTATO_TIPOS = {
  email:     { label: 'E-mail',    ph: 'Ex.: seuemail@exemplo.com', ico: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>' },
  whatsapp:  { label: 'WhatsApp',  ph: 'Ex.: (71) 99999-0000',      ico: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>' },
  instagram: { label: 'Instagram', ph: 'Ex.: @seuusuario',          ico: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg>' },
  telefone:  { label: 'Telefone',  ph: 'Ex.: (71) 3333-0000',       ico: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>' }
};
function detectarTipoContato(val) {
  const v = (val || '').trim();
  if (v.includes('@') && v.includes('.')) return 'email';
  if (v.startsWith('@')) return 'instagram';
  return 'whatsapp';
}
function parseContatos(raw) {
  if (!raw) return [];
  return String(raw).split('|').map(s => s.trim()).filter(Boolean).map(part => {
    const m = part.match(/^(email|whatsapp|instagram|telefone):(.*)$/i);
    if (m) return { tipo: m[1].toLowerCase(), valor: m[2].trim() };
    return { tipo: detectarTipoContato(part), valor: part };
  }).filter(x => x.valor);
}
function renderContatosForm(raw) {
  const lista = parseContatos(raw);
  const itens = lista.length ? lista : [{ tipo: 'email', valor: '' }];
  return `<div class="stack" data-contatos-wrap style="gap:8px">
    <div class="stack" data-contatos-list style="gap:8px">${itens.map(it => contatoRowHtml(it.tipo, it.valor)).join('')}</div>
    <button type="button" class="btn ghost sm" data-a="add-contato" style="align-self:flex-start">+ Adicionar contato</button>
  </div>`;
}
function contatoRowHtml(tipo = 'email', valor = '') {
  const cfg = CONTATO_TIPOS[tipo] || CONTATO_TIPOS.email;
  const opts = Object.entries(CONTATO_TIPOS).map(([k, v]) => `<option value="${k}"${k === tipo ? ' selected' : ''}>${v.label}</option>`).join('');
  return `<div class="row" data-contato-row style="gap:6px;align-items:center">
    <span class="muted" data-contato-ico style="display:flex;align-items:center">${cfg.ico}</span>
    <select name="contatoTipo" style="width:125px" onchange="const r=this.closest('[data-contato-row]');const c=CONTATO_TIPOS[this.value];r.querySelector('[data-contato-ico]').innerHTML=c.ico;r.querySelector('input').placeholder=c.ph;">${opts}</select>
    <input type="text" name="contatoValor" maxlength="100" value="${esc(valor)}" placeholder="${cfg.ph}" style="flex:1" oninput="if(this.value.startsWith('@')&&!this.value.includes('.')){const s=this.closest('[data-contato-row]').querySelector('select');if(s.value!=='instagram'){s.value='instagram';s.dispatchEvent(new Event('change'));}}else if(this.value.includes('@')&&this.value.includes('.')){const s=this.closest('[data-contato-row]').querySelector('select');if(s.value!=='email'){s.value='email';s.dispatchEvent(new Event('change'));}}">
    <button type="button" class="btn ghost sm" data-a="rem-contato" title="Remover" aria-label="Remover contato" style="padding:4px 8px">×</button>
  </div>`;
}
function coletarContatos(form) {
  const rows = [...form.querySelectorAll('[data-contato-row]')];
  if (!rows.length) {
    const fd = new FormData(form);
    return (fd.get('contato') || '').trim() || null;
  }
  const vals = rows.map(r => {
    const tipo = r.querySelector('select')?.value || 'email';
    const valor = (r.querySelector('input')?.value || '').trim();
    return valor ? `${tipo}:${valor}` : '';
  }).filter(Boolean);
  return vals.length ? vals.join(' | ').slice(0, 150) : null;
}
function renderContatosView(raw) {
  const lista = parseContatos(raw);
  if (!lista.length) return `<div class="muted small">Disponível após solicitar a troca</div>`;
  return `<div class="stack" style="gap:6px">${lista.map(({tipo, valor}) => {
    const cfg = CONTATO_TIPOS[tipo] || CONTATO_TIPOS.email;
    const digits = valor.replace(/\D/g, '');
    let href = '';
    if (tipo === 'email') href = `mailto:${encodeURIComponent(valor)}`;
    else if (tipo === 'whatsapp' && digits) href = `https://wa.me/${digits.length <= 11 ? '55' + digits : digits}`;
    else if (tipo === 'instagram') href = `https://instagram.com/${encodeURIComponent(valor.replace(/^@/, ''))}`;
    else if (tipo === 'telefone' && digits) href = `tel:${digits}`;
    const txt = href ? `<a class="link" href="${href}" target="_blank" rel="noopener"><strong>${esc(valor)}</strong></a>` : `<strong>${esc(valor)}</strong>`;
    return `<div class="row" style="gap:8px;align-items:center"><span class="muted" style="display:flex;align-items:center">${cfg.ico}</span><div class="small"><span class="muted">${cfg.label}:</span> ${txt}</div></div>`;
  }).join('')}</div>`;
}

const hoje = () => new Date().toLocaleDateString('pt-BR');
const dataBR = (dias, hora) => { const d = new Date(Date.now() + dias * 864e5); return d.toLocaleDateString('pt-BR') + (hora ? ' às ' + hora : ''); };

const ICONS = {
  home:'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', search:'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4',
  star:'M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2-5.6-3.2L6.4 20l1.3-6.2L3 9.500l6.3-.7z', swap:'M4 8h14l-4-4M20 16H6l4 4',
  wallet:'M4 7h15a1 1 0 011 1v11H5a2 2 0 01-2-2V6a2 2 0 012-2h12M16 13h.01', user:'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c1-5 15-5 16 0',
  users:'M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM22 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75',
  shield:'M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-5', gear:'M4 7h16M4 17h16M9 4v6M15 14v6',
  out:'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10', menu:'M4 7h16M4 12h16M4 17h16', check:'M5 12l5 5L19 7',
  close:'M6 6l12 12M18 6L6 18', grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', layers:'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5', pulse:'M3 12h4l3-8 4 16 3-8h4',
  message:'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
  users:'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20c.6-4 3-6 6.5-6s5.9 2 6.5 6M16 4.3a3.5 3.5 0 010 6.4M18 14.3c1.8.7 2.9 2.6 3.3 5.7'
};
const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;
const coin = '<span class="coin" aria-hidden="true">S</span>';
const NAV = [['inicio','home','Início'],['explorar','search','Explorar'],['recomendacoes','star','Recomendações'],['pessoas','users','Pessoas'],['minhas-atividades','layers','Minhas atividades'],['trocas','swap','Minhas trocas'],['mensagens','message','Mensagens'],['carteira','wallet','Minha carteira'],['skillverify','shield','HabiliaVerify'],['configuracoes','gear','Configurações'],['perfil','user','Meu perfil']];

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
const avatar = (p, extra = '') => {
  const nome = p.nome || 'Usuário';
  const cls = ['','c','g'][nome.length % 3];
  const ini = esc(iniciais(nome));
  const fallback = `<span class="avatar ${cls} ${extra}" aria-hidden="true">${ini}</span>`;
  if (p.foto) return `<img class="avatar ${extra}" src="${p.foto}" alt="Foto de ${esc(nome)}">`;
  const uid = p.id || p.usuarioId;
  if (uid && !isNaN(+uid)) {
    return `<img class="avatar ${extra}" src="/api/perfis/${+uid}/foto" alt="Foto de ${esc(nome)}" onerror="this.outerHTML=this.dataset.fb" data-fb='${fallback.replace(/'/g, "&#39;")}'>`;
  }
  return fallback;
};
const selo = v => v ? `<span class="tag">${icon('shield')}Certificado verificado</span>` : '<span class="tag plain">Declarado</span>';
const primeiroNome = () => st.user.nome.split(' ')[0];

/* Compatibilidade (regra 9 da documentação): o que a pessoa ensina e você quer aprender vale 2; o que ela quer aprender e você ensina vale 1.
   Trabalha com pessoas reais: {id, nome, ensina:[nomes], aprende:[nomes], atividades:[...]} montadas a partir da API. */
const compat = p => {
  const meuAprende = new Set(st.user.aprende.map(semAcento)), meuEnsina = new Set(st.user.ensina.map(e => semAcento(e[0])));
  const meEnsina = p.ensina.filter(s => meuAprende.has(semAcento(s)));
  const querDeMim = p.aprende.filter(s => meuEnsina.has(semAcento(s)));
  const pontos = meEnsina.length * 2 + querDeMim.length;
  const maxPontos = meuAprende.size * 2 + meuEnsina.size;
  const porcentagem = maxPontos > 0 ? Math.min(100, Math.round((pontos / maxPontos) * 100)) : 0;
  return {meEnsina, querDeMim, pontos, maxPontos, porcentagem};
};
/* Quem aparece aqui: pessoas com atividade publicada (só assim é possível solicitar uma aula) e perfil já carregado */
const filtroRec = { q: '', tipo: 'todos' };
const filtroPessoas = { q: '', cat: 'Todas', tipo: 'todos', verificado: false };
let PESSOAS_DIR = { lista: null, erro: false, carregando: false, timer: null };

async function carregarPessoas() {
  PESSOAS_DIR.carregando = true;
  PESSOAS_DIR.erro = false;
  const params = new URLSearchParams();
  if (filtroPessoas.q.trim()) params.set('busca', filtroPessoas.q.trim());
  if (filtroPessoas.cat && filtroPessoas.cat !== 'Todas') params.set('categoria', filtroPessoas.cat);
  if (filtroPessoas.tipo === 'ensina') params.set('tipo', 'ENSINA');
  if (filtroPessoas.tipo === 'aprende') params.set('tipo', 'APRENDE');
  if (filtroPessoas.verificado) params.set('verificado', 'true');
  try {
    const res = await api('GET', '/api/perfis' + (params.toString() ? '?' + params.toString() : ''));
    PESSOAS_DIR.lista = Array.isArray(res) ? res : [];
  } catch (e) {
    PESSOAS_DIR.erro = true;
    PESSOAS_DIR.lista = [];
  } finally {
    PESSOAS_DIR.carregando = false;
    const alvo = document.getElementById('lista-pessoas');
    if (alvo) alvo.innerHTML = renderListaPessoas();
  }
}

function avisoContatoAnterior(usuarioId) {
  if (!usuarioId || !Array.isArray(REAL.trocas)) return '';
  const jaTeveAula = REAL.trocas.some(
    t => String(t.comId) === String(usuarioId) && (t.status === 'CONCLUIDA' || t.status === 'ACEITA')
  );
  if (!jaTeveAula) return '';
  return `<span class="tag plain" style="font-size:.7rem">${icon('check')}Você já teve contato com esta pessoa</span>`;
}
function cardPessoaDiretorio(p) {
  const nome = p.nome || 'Usuário';
  const cls = ['', 'c', 'g'][nome.length % 3];
  const ini = esc(iniciais(nome));
  const fallback = `<div class="pcard-photo-fallback ${cls}" aria-hidden="true">${ini}</div>`;
  const fotoHtml = `<img class="pcard-photo-img" src="/api/perfis/${+p.id}/foto" alt="Foto de ${esc(nome)}" onerror="this.outerHTML=this.dataset.fb" data-fb='${fallback.replace(/'/g, "&#39;")}'>`;

  const qtdVerif = (p.qualificacoesVerificadas && p.qualificacoesVerificadas.length) || 0;
  const verifBadge = qtdVerif
    ? `<span class="pcard-verif" title="${qtdVerif} qualificaç${qtdVerif > 1 ? 'ões verificadas' : 'ão verificada'}" aria-label="Qualificação verificada">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="#22c55e" aria-hidden="true">
          <path d="M12 2l2.39 1.66 2.88-.36 1.24 2.63 2.63 1.24-.36 2.88L22 12l-1.22 2.45.36 2.88-2.63 1.24-1.24 2.63-2.88-.36L12 22l-2.39-1.66-2.88.36-1.24-2.63-2.63-1.24.36-2.88L2 12l1.22-2.45-.36-2.88 2.63-1.24 1.24-2.63 2.88.36L12 2z"/>
          <path d="M9.5 12.2l1.8 1.8 3.7-4" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </span>`
    : '';

  const desc = p.descricao ? esc(p.descricao) : 'Sem descrição cadastrada.';
  const qtdEnsina = (p.ensina && p.ensina.length) || 0;
  const qtdAprende = (p.aprende && p.aprende.length) || 0;

  return `<article class="pcard" onclick="if(!event.target.closest('a,button'))location.hash='#perfil-${p.id}'">
    <a href="#perfil-${p.id}" class="pcard-photo-wrap" aria-label="Ver perfil de ${esc(nome)}">
      ${fotoHtml}
    </a>
    <div class="pcard-body">
      <div class="pcard-title-row">
        <a href="#perfil-${p.id}" class="pcard-name">${esc(nome)}</a>
        ${verifBadge}
        ${avisoContatoAnterior(p.id)}
      </div>
      <p class="pcard-desc">${desc}</p>
      <div class="pcard-footer">
        <div class="pcard-stats">
          <span class="pcard-stat" title="${qtdEnsina} habilidade${qtdEnsina === 1 ? '' : 's'} que ensina">
            ${icon('check')}<strong>${qtdEnsina}</strong>
          </span>
          <span class="pcard-stat" title="${qtdAprende} habilidade${qtdAprende === 1 ? '' : 's'} que quer aprender">
            ${icon('swap')}<strong>${qtdAprende}</strong>
          </span>
        </div>
        <a href="#perfil-${p.id}" class="pcard-btn">Ver perfil <span aria-hidden="true">+</span></a>
      </div>
    </div>
  </article>`;
}

function renderListaPessoas() {
  if (PESSOAS_DIR.carregando && PESSOAS_DIR.lista === null) {
    return `<section class="card">${carregando()}</section>`;
  }
  if (PESSOAS_DIR.erro) {
    return `<section class="card">${avisoFalha('Não foi possível carregar os usuários cadastrados.')}</section>`;
  }
  const lista = PESSOAS_DIR.lista || [];
  if (!lista.length) {
    return `<section class="card">${vazio('Nenhuma pessoa encontrada com os filtros selecionados.')}</section>`;
  }
  return `<div class="muted small" style="margin-bottom:8px">${lista.length} pessoa${lista.length > 1 ? 's' : ''} encontrada${lista.length > 1 ? 's' : ''}</div>
  <div class="grid pcard-grid">${lista.map(cardPessoaDiretorio).join('')}</div>`;
}
function compativeis() {
  const meuId = REAL.eu && REAL.eu.id;
  const porPessoa = new Map();
  REAL.ativ.filter(a => !a.minha && (!meuId || a.usuarioId !== meuId)).forEach(a => porPessoa.set(a.usuarioId, [...(porPessoa.get(a.usuarioId) || []), a]));
  return [...porPessoa].map(([id, atividades]) => ({id, atividades, ...REAL.perfis.get(id)}))
    .filter(p => p.ensina && (!meuId || p.id !== meuId)) // exclui próprio perfil e perfis ainda não carregados
    .map(p => ({...p, c: compat(p)})).filter(p => p.c.pontos > 0)
    .sort((a, b) => b.c.porcentagem - a.c.porcentagem || b.c.pontos - a.c.pontos);
}
function filtrarRecomendacoes(lista) {
  const q = semAcento((filtroRec.q || '').trim());
  return lista.filter(p => {
    if (filtroRec.tipo === 'ensina' && !p.c.meEnsina.length) return false;
    if (filtroRec.tipo === 'aprende' && !p.c.querDeMim.length) return false;
    if (filtroRec.tipo === 'verificado' && !(p.qualificacoes && p.qualificacoes.length)) return false;
    if (!q) return true;
    const texto = semAcento([p.nome, ...p.ensina, ...p.aprende, ...p.atividades.map(a => a.titulo)].join(' '));
    return texto.includes(q);
  });
}
/* Atividade em destaque no card: a mais recente que menciona uma habilidade que você quer aprender (e qual é ela); senão, a mais recente */
function ofertaPara(p) {
  for (const a of p.atividades) { const s = p.c.meEnsina.find(s => textoOferta(a).includes(semAcento(s))); if (s) return {a, skill:s}; }
  return {a:p.atividades[0], skill:p.c.meEnsina[0]};
}
/* Habilidades que você quer aprender e que alguém já oferece (mesmo critério da busca em Explorar) */
const recomendadas = () => {
  const outras = REAL.ativ.filter(a => !a.minha), ensina = new Set(st.user.ensina.map(e => semAcento(e[0])));
  return st.user.aprende.filter(s => !ensina.has(semAcento(s)) && outras.some(a => textoOferta(a).includes(semAcento(s))));
};

/* ---------- componentes ---------- */
function cardPessoa(p) {
  const {a} = ofertaPara(p), c = p.c, h = a.duracaoHoras;
  const tags = [
    ...c.meEnsina.map(s => `<span class="tag">${icon('check')}Ensina ${esc(s)} · +2</span>`),
    ...c.querDeMim.map(s => `<span class="tag coral">${icon('swap')}Quer aprender ${esc(s)} · +1</span>`)
  ].join('');
  const verif = (p.qualificacoes && p.qualificacoes.length)
    ? `<span class="tag gold">${icon('shield')}${p.qualificacoes.length} qualificaç${p.qualificacoes.length > 1 ? 'ões verificadas' : 'ão verificada'}</span>`
    : '';
  return `<article class="card pessoa" style="cursor:pointer" onclick="if(!event.target.closest('button,a'))location.hash='#atividade-${a.id}'"><div class="p-in">
    <a href="#perfil-${p.id}" class="avatar-link" aria-label="Ver perfil de ${esc(p.nome)}">${avatar({id:p.id, nome:p.nome})}</a>
    <div class="p-nome">
      <div class="row between" style="gap:8px;align-items:center">
        <a href="#perfil-${p.id}" class="person-link"><strong>${esc(p.nome)}</strong></a>
        <div class="row" style="gap:6px;align-items:center;flex-wrap:wrap">
          ${avisoContatoAnterior(p.id)}
          <span class="tag compat-badge" title="${c.pontos} de ${c.maxPontos} pontos">${c.porcentagem}% compatível</span>
        </div>
      </div>
      <div class="chips" style="margin-top:6px">${tags}${verif}</div>
    </div>
    <div class="p-oferta">
      <a href="#atividade-${a.id}" class="ativ-link"><h3>${esc(a.titulo)}</h3></a>
      <div class="muted small">${esc(a.categoria)} · ${a.modalidade === 'ONLINE' ? 'Online' : 'Presencial'} · ${h} h</div>
    </div>
    <div class="p-acao">${(() => {
      const trocaAtiva = (REAL.trocas || []).find(t =>
        t.atividadeId === a.id &&
        t.papel === 'APRENDIZ' &&
        (t.status === 'SOLICITADA' || t.status === 'ACEITA'));
      if (trocaAtiva) {
        const txt = trocaAtiva.status === 'ACEITA' ? 'Troca agendada' : 'Já solicitado';
        return `<span class="tag gold">${txt}</span>`;
      }
      return `<button class="btn sm" data-a="pedir-ativ" data-id="${a.id}">Solicitar · ${h} SkillCoin${h > 1 ? 's' : ''}</button>`;
    })()}</div></div></article>`;
}
const titulo = (t, sub) => `<header><h1>${t}</h1><p class="muted">${sub}</p></header>`;
const vazio = (t, link) => `<p class="muted">${t}${link ? ` <a href="#${link[0]}">${link[1]}</a>` : ''}</p>`;
const itemMov = m => {
  const tag = m.tipo === 'bonus' ? '<span class="tag gold">Bônus</span>'
    : m.v > 0 ? '<span class="tag">Recebido</span>'
    : '<span class="tag coral">Utilizado</span>';
  const rel = m.troca ? ` · ${esc(m.troca)}` : '';
  return `<li class="mov-item"><div><div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><strong>${esc(m.t)}</strong>${tag}</div><div class="muted small">${m.d}${rel}</div></div><span class="num ${m.v > 0 ? 'pos' : 'neg'}">${m.v > 0 ? '+' : '−'}${Math.abs(m.v)} SC</span></li>`;
};
const carregando = () => '<div><p class="home-msg" role="status">Carregando…</p></div>';
const avisoFalha = t => `<p class="home-msg" role="alert">${t} <button type="button" class="link" data-a="recarregar">Tentar novamente</button></p>`;
/* Pessoas compatíveis: mesmo bloco na Início (3 primeiras) e em Recomendações (todas) */
function blocoPessoas(lista, grade) {
  const ok = REAL.ok;
  if (ok.ativ === false || ok.hab === false || REAL.perfisEstado === 'erro') return `<div>${avisoFalha('Não foi possível carregar as pessoas compatíveis.')}</div>`;
  if (ok.ativ == null || ok.hab == null || (REAL.perfisEstado !== 'ok')) return carregando();
  if (!lista.length) return `<div>${vazio('Ainda não há combinações para os seus interesses.', ['explorar','Explorar o catálogo'])}</div>`;
  return `<div class="${grade ? 'grid' : 'stack'}">${lista.map(cardPessoa).join('')}</div>`;
}

/* ---------- páginas do app ---------- */

async function carregarPerfilPublico(id) {
  const numId = +id;
  if (!numId) return;
  try {
    const [p, av] = await Promise.all([
      api('GET', `/api/perfis/${numId}`),
      api('GET', `/api/perfis/${numId}/avaliacoes`).catch(() => ({media:0, total:0, avaliacoes:[]}))
    ]);
    REAL.perfis.set(numId, {
      nome: p.nome, descricao: p.descricao, em: Date.now(),
      ensina: (p.habilidades || []).filter(h => h.tipo === 'OFERECIDA').map(h => h.nome),
      aprende: (p.habilidades || []).filter(h => h.tipo === 'DESEJADA').map(h => h.nome),
      qualificacoes: p.qualificacoesVerificadas || []
    });
    REAL.avaliacoesPublicas.set(numId, av);
    if (atual === 'perfil' && $('#modal').hidden) render();
  } catch (e) { /* silencioso se não encontrado */ }
}
function blocoAvaliacoes(av, msgVazio) {
  if (!av) return carregando();
  const total = av.total || 0, media = total > 0 ? Number(av.media || 0).toFixed(1) : '—';
  const lista = av.avaliacoes || [];
  if (!total || !lista.length) return vazio(msgVazio);
  return `<div class="row" style="gap:10px;align-items:center;margin-bottom:8px">
    <strong class="big num" style="font-size:1.3rem">★ ${media}</strong>
    <span class="muted small">${total} avaliaç${total === 1 ? 'ão' : 'ões'}</span>
  </div>
  <ul class="list">${lista.map(a => {
    const idAval = a.avaliadorId || a.AvaliadorId;
    const nomeAval = a.avaliadorNome || a.AvaliadorNome || 'Usuário';
    const avHtml = idAval ? `<span class="avaliacao-avatar">${avatar({ id: idAval, nome: nomeAval })}</span>` : '';
    const perfilHtml = idAval
      ? `<a href="#perfil-${idAval}" class="row person-link" style="gap:8px;align-items:center;text-decoration:none" aria-label="Ver perfil de ${esc(nomeAval)}">${avHtml}<strong>${esc(nomeAval)}</strong></a>`
      : `<strong>${esc(nomeAval)}</strong>`;
    return `<li><div>
    <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap">
      ${perfilHtml}
      <span aria-label="${a.nota} de 5">${'★'.repeat(a.nota)}${'☆'.repeat(Math.max(0, 5 - a.nota))}</span>
      <span class="muted small">${a.criadoEm ? fmtData(a.criadoEm) : ''}</span>
    </div>
    ${a.comentario ? `<div class="muted" style="margin-top:4px">${esc(a.comentario)}</div>` : '<div class="muted small" style="margin-top:4px">Sem comentário.</div>'}
  </div></li>`;
  }).join('')}</ul>`;
}

const PAGINAS = {
  inicio() {
    filtro.q = ''; filtro.cat = 'Todas';   // o atalho "Explorar" abre o catálogo completo, sem a busca de uma visita anterior
    const sa = REAL.carteira, ok = REAL.ok, lista = compativeis();
    const saldoHtml = sa
      ? `<div class="big num">${coin}${sa.saldo} <span class="un">${sa.saldo === 1 ? 'SkillCoin' : 'SkillCoins'}</span></div>`
      : `<div class="big num" ${ok.carteira === false ? '' : 'aria-busy="true"'}>${coin}—</div>${ok.carteira === false ? avisoFalha('Não foi possível atualizar o saldo.') : ''}`;
    const rec = ok.ativ == null || ok.hab == null ? carregando() : ok.ativ === false || ok.hab === false ? avisoFalha('Não foi possível carregar as recomendações.')
      : recomendadas().length ? `<div class="chips">${recomendadas().slice(0, 6).map(s => `<button class="chip" data-a="ver-skill" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div>`
      : `<div>${vazio('Ainda não há atividades para as habilidades que você quer aprender.', ['explorar','Explorar o catálogo'])}</div>`;
    const movs = !sa ? (ok.carteira === false ? avisoFalha('Não foi possível carregar as atividades recentes.') : carregando())
      : sa.movimentacoes.length ? `<div class="card"><ul class="list movs">${sa.movimentacoes.slice(0, 4).map(m => itemMov(movDoApi(m))).join('')}</ul></div>`
      : `<div>${vazio('Suas movimentações de SkillCoins aparecerão aqui.')}</div>`;
    return `${titulo(`Olá, ${esc(primeiroNome())}!`, 'Veja o que dá para aprender e ensinar hoje.')}
    <div class="home-top">
      <section class="card hero-bal" aria-label="Saldo de SkillCoins"><div><div>Saldo atual</div>${saldoHtml}</div><a class="btn" href="#carteira">Abrir carteira</a></section>
      <nav class="quick" aria-label="Acesso rápido">${[['explorar','search','Explorar habilidades'],['trocas','swap','Minhas trocas'],['skillverify','shield','Verificar habilidade'],['minhas-atividades','layers','Minhas atividades']].map(q => `<a class="card" href="#${q[0]}">${icon(q[1])}${q[2]}</a>`).join('')}</nav>
    </div>
    <div class="cols home-cols">
      <section class="stack h-recs"><div class="row between"><h2>Habilidades recomendadas</h2></div>${rec}</section>
      <section class="stack h-pessoas"><div class="row between"><h2>Pessoas compatíveis com você</h2>${lista.length > 3 ? '<a href="#recomendacoes">Ver todas</a>' : ''}</div>${blocoPessoas(lista.slice(0, 3))}</section>
      <section class="stack h-ativ"><div class="row between"><h2>Atividades recentes</h2></div>${movs}</section>
    </div>`;
  },
  explorar() {
    return `${titulo('Explorar habilidades', 'Busque por habilidade, pessoa ou cidade.')}
    <div class="search">${icon('search')}<input id="busca" type="text" aria-label="Pesquisar" placeholder="Ex.: inglês, Figma, Diego" value="${esc(filtro.q)}"></div>
    <div class="chips" role="group" aria-label="Categorias">${['Todas', ...CATEGORIAS].map(c => `<button class="chip" data-a="cat" data-c="${c}" aria-pressed="${filtro.cat === c}">${c}</button>`).join('')}</div>
    <div id="resultados">${resultados()}</div>`;
  },
  recomendacoes() {
    const todas = compativeis();
    const filtradas = filtrarRecomendacoes(todas);
    const filtros = [['todos','Todas'],['ensina','Ensinam o que quero'],['aprende','Querem o que ensino'],['verificado','Com certificado verificado']];
    return `${titulo('Recomendações', 'Pessoas reais compatíveis com suas habilidades oferecidas e desejadas.')}
    <div class="search">${icon('search')}<input id="busca-rec" type="text" aria-label="Pesquisar recomendações" placeholder="Buscar por nome ou habilidade…" value="${esc(filtroRec.q)}"></div>
    <div class="chips" role="group" aria-label="Filtrar recomendações">${filtros.map(([k, rot]) => `<button class="chip" data-a="filtro-rec" data-f="${k}" aria-pressed="${filtroRec.tipo === k}">${rot}</button>`).join('')}</div>
    <div class="chips">${st.user.aprende.map(s => `<span class="tag">Quero aprender: ${esc(s)}</span>`).join('')}</div>
    <div id="lista-rec">${blocoPessoas(filtradas, true)}</div>`;
  },
  pessoas() {
    if (PESSOAS_DIR.lista === null && !PESSOAS_DIR.carregando) {
      setTimeout(carregarPessoas, 0);
    }
    const extrasPadrao = ['Saúde','Educação','Esportes','Artes','Finanças','Fotografia','Comunicação','Direito','Engenharia','Redação','Marketing','Psicologia','Artesanato','Matemática','Física','Química','Biologia','História','Geografia','Moda','Beleza','Jardinagem'];
    const baseCats = [...CATEGORIAS];
    const todasCats = Array.from(new Set([...catsOficiais(), ...extrasPadrao]));
    const outrasCats = todasCats.filter(c => !baseCats.includes(c));
    const catAtivaEhExtra = filtroPessoas.cat && filtroPessoas.cat !== 'Todas' && !baseCats.includes(filtroPessoas.cat);
    const abertas = !!filtroPessoas.mais;
    return `${titulo('Pessoas', 'Conheça os participantes cadastrados no Habilia, mesmo que ainda não tenham atividades publicadas.')}
    <div class="search">${icon('search')}<input id="busca-pessoas" type="text" aria-label="Pesquisar pessoas" placeholder="Buscar por nome ou habilidade (ensina ou quer aprender)…" value="${esc(filtroPessoas.q)}"></div>
    <div class="chips chips-com-mais" role="group" aria-label="Categorias de habilidades">
      ${['Todas', ...baseCats].map(c => `<button class="chip" data-a="filtro-pes-cat" data-c="${esc(c)}" aria-pressed="${filtroPessoas.cat === c}">${esc(c)}</button>`).join('')}
      ${(catAtivaEhExtra && !abertas) ? `<button class="chip" data-a="filtro-pes-cat" data-c="${esc(filtroPessoas.cat)}" aria-pressed="true">${esc(filtroPessoas.cat)}</button>` : ''}
      <button type="button" class="chip chip-mais" data-a="toggle-pes-cats" aria-expanded="${abertas}" title="${abertas ? 'Ocultar outras categorias' : 'Ver outras categorias'}">${abertas ? '−' : '+'}</button>
    </div>
    ${abertas ? `<div class="chips chips-extras" role="group" aria-label="Outras categorias">
      ${outrasCats.map(c => `<button class="chip" data-a="filtro-pes-cat" data-c="${esc(c)}" aria-pressed="${filtroPessoas.cat === c}">${esc(c)}</button>`).join('')}
    </div>` : ''}
    <div id="lista-pessoas">${renderListaPessoas()}</div>`;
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
    const c = REAL.carteira;
    if (!c && REAL.ok.carteira === false) {
      return `${titulo('Minha carteira', '1 SkillCoin equivale a 1 hora de aula. São créditos virtuais, sem valor em dinheiro.')}
      <section class="card">${avisoFalha('Não foi possível carregar os dados da carteira.')}</section>`;
    }
    if (!c) {
      return `${titulo('Minha carteira', '1 SkillCoin equivale a 1 hora de aula. São créditos virtuais, sem valor em dinheiro.')}
      <section class="card">${carregando()}</section>`;
    }
    const movs = (c.movimentacoes || []).map(movDoApi);
    const totalSaldo = c.saldo ?? 0;
    const pendenteUsar = c.pendenteParaUsar ?? 0;
    const pendenteReceber = c.pendenteParaReceber ?? 0;
    const saldoLivre = Math.max(0, totalSaldo - pendenteUsar);
    const ent = movs.filter(m => m.v > 0).reduce((s, m) => s + m.v, 0);
    const sai = -movs.filter(m => m.v < 0).reduce((s, m) => s + m.v, 0);
    const bonus = movs.filter(m => m.tipo === 'bonus' && m.v > 0).reduce((s, m) => s + m.v, 0);
    const filtradas = movs.filter(m => {
      if (filtro.mov === 'in') return m.v > 0 && m.tipo !== 'bonus';
      if (filtro.mov === 'out') return m.v < 0;
      if (filtro.mov === 'bonus') return m.tipo === 'bonus';
      return true;
    });
    const filtros = [['todas','Todas'],['in','Recebidos'],['out','Utilizados'],['bonus','Bônus']];
    return `${titulo('Minha carteira', '1 SkillCoin equivale a 1 hora de aula. São créditos virtuais, sem valor em dinheiro.')}
    <section class="card hero-bal" aria-label="Saldo disponível">
      <div>
        <div>Saldo disponível para uso</div>
        <div class="big num">${coin}${saldoLivre} <span style="font-size:1.1rem">SkillCoin${saldoLivre === 1 ? '' : 's'}</span></div>
        <div class="small" style="opacity:.9;margin-top:4px">Saldo total em conta: <strong>${totalSaldo} SC</strong>${pendenteUsar > 0 ? ` · ${pendenteUsar} SC reservados em negociações` : ''}</div>
      </div>
      <a class="btn" href="#explorar">Usar meus créditos</a>
    </section>
    <div class="grid wallet-cards">
      <div class="card"><div class="muted small">Pendente para uso (reservado)</div><div class="big num neg">${pendenteUsar}</div><div class="muted small">Em trocas aguardando conclusão</div></div>
      <div class="card"><div class="muted small">Pendente para recebimento</div><div class="big num pos">+${pendenteReceber}</div><div class="muted small">Aulas que você vai ensinar</div></div>
      <div class="card"><div class="muted small">Total recebido</div><div class="big num pos">+${ent}</div><div class="muted small">${bonus > 0 ? `Inclui +${bonus} SC de bônus` : 'Créditos de ensino'}</div></div>
      <div class="card"><div class="muted small">Total utilizado</div><div class="big num neg">−${sai}</div><div class="muted small">Aulas concluídas como aprendiz</div></div>
    </div>
    <section class="card stack">
      <div class="row between" style="gap:8px;flex-wrap:wrap;align-items:center"><h2>Histórico de movimentações</h2><span class="muted small">${filtradas.length} ${filtradas.length === 1 ? 'registro' : 'registros'}</span></div>
      <div class="chips" role="group" aria-label="Filtrar movimentações">${filtros.map(([k, rot]) => `<button class="chip" data-a="fmov" data-f="${k}" aria-pressed="${filtro.mov === k}">${rot}</button>`).join('')}</div>
      <ul class="list movs">${filtradas.map(itemMov).join('') || '<li class="muted">Nenhuma movimentação neste filtro.</li>'}</ul>
    </section>`;
  },
  perfil(id) {
    // Perfil público de outro usuário (somente dados públicos: sem e-mail nem dados privados)
    if (id && (!REAL.eu || +id !== REAL.eu.id)) {
      const numId = +id;
      const p = REAL.perfis.get(numId);
      const av = REAL.avaliacoesPublicas.get(numId);
      if (!p || !av) carregarPerfilPublico(numId);
      if (!p) return `<a href="#pessoas">← Voltar para Pessoas</a><section class="card">${carregando()}</section>`;
      const qualifs = p.qualificacoes || [];
      return `<a href="#pessoas">← Voltar para Pessoas</a>
      <section class="card row">${avatar({id:numId, nome:p.nome}, 'lg')}<div style="flex:1;min-width:200px"><h1>${esc(p.nome)}</h1>${av && av.total ? `<p class="muted">★ ${Number(av.media).toFixed(1)} · ${av.total} avaliaç${av.total === 1 ? 'ão' : 'ões'}</p>` : '<p class="muted">Sem avaliações ainda</p>'}<p>${esc(p.descricao || 'Sem descrição informada.')}</p></div></section>
      <div class="cols">
        <section class="card stack"><h2>Habilidades oferecidas</h2>${p.ensina.length ? `<ul class="list">${p.ensina.map(s => `<li><strong>${esc(s)}</strong></li>`).join('')}</ul>` : vazio('Nenhuma habilidade oferecida informada.')}</section>
        <div class="stack">
          <section class="card stack"><h2>Habilidades desejadas</h2>${p.aprende.length ? `<div class="chips">${p.aprende.map(s => `<span class="tag coral">${esc(s)}</span>`).join('')}</div>` : vazio('Nenhuma habilidade desejada informada.')}</section>
          <section class="card stack"><h2>Qualificações verificadas</h2>${qualifs.length ? `<ul class="list">${qualifs.map(q => `<li><div><strong>${esc(q.titulo)}</strong><div class="muted small">${esc(q.instituicao)}</div></div>${selo(true)}</li>`).join('')}</ul>` : vazio('Nenhuma qualificação verificada ainda.')}</section>
          <section class="card stack"><h2>Avaliações recebidas</h2>${blocoAvaliacoes(av, 'Este usuário ainda não recebeu avaliações.')}</section>
        </div>
      </div>`;
    }
    // Meu perfil (dados reais do usuário logado)
    const u = st.user;
    const qualsVerif = (REAL.quals || []).filter(q => q.situacao === 'VERIFICADO');
    const av = REAL.avaliacoes;
    return `<section class="card row">${avatar(u, 'lg')}<div style="flex:1;min-width:200px"><h1>${esc(u.nome)}</h1><p class="muted">${esc(u.email)}${av && av.total ? ` · ★ ${Number(av.media).toFixed(1)} (${av.total})` : ''}</p><p>${esc(u.desc || 'Adicione uma descrição nas configurações para contar o que você ensina e quer aprender.')}</p></div><a class="btn ghost" href="#configuracoes">Editar perfil</a></section>
    <div class="cols">
      <div class="stack">
        <section class="card stack"><h2>Habilidades oferecidas</h2>${u.ensina.length ? `<ul class="list">${u.ensina.map(e => `<li><strong>${esc(e[0])}</strong>${selo(qualsVerif.some(q => semAcento(q.titulo).includes(semAcento(e[0]))))}</li>`).join('')}</ul>` : vazio('Nenhuma habilidade oferecida cadastrada.', ['configuracoes','Adicionar em Configurações'])}<a href="#skillverify">Comprovar uma habilidade no HabiliaVerify</a></section>
        ${(() => {
          const minhas = (REAL.ativ || []).filter(a => a.minha);
          const amostra = minhas.slice(0, 4);
          return `<section class="card stack perfil-ativ-sec">
            <div class="row between" style="align-items:center">
              <h2 style="margin:0">Minhas atividades</h2>
              <a class="link" href="#minhas-atividades">Ver todas</a>
            </div>
            ${amostra.length ? `
              <div class="perfil-ativ-track" id="perfil-ativ-track">
                ${amostra.map(a => `
                  <a class="perfil-ativ-card" href="#atividade-${a.id}">
                    <span class="tag ${a.visibilidade === 'PRIVADA' ? 'gold' : ''}" style="align-self:flex-start;font-size:.72rem">${a.visibilidade === 'PRIVADA' ? 'Privada' : 'Pública'}</span>
                    <strong>${esc(a.titulo)}</strong>
                    <span class="muted small">${esc(a.categoria || '')}${a.duracaoHoras ? ` · ${a.duracaoHoras}h` : ''}</span>
                  </a>
                `).join('')}
                <a class="perfil-ativ-card perfil-ativ-more" href="#minhas-atividades">
                  <strong>Clique aqui para ver mais</strong>
                  <span class="muted small">Abrir todas as suas atividades</span>
                </a>
              </div>
              <div class="perfil-ativ-nav">
                <button type="button" class="btn ghost sm" data-a="perfil-ativ-prev" aria-label="Anterior">←</button>
                <button type="button" class="btn ghost sm" data-a="perfil-ativ-next" aria-label="Próxima">→</button>
              </div>
            ` : vazio('Você ainda não publicou nenhuma atividade.', ['minhas-atividades', 'Ir para Minhas atividades'])}
          </section>`;
        })()}
      </div>
      <div class="stack">
        <section class="card stack"><h2>Habilidades desejadas</h2>${u.aprende.length ? `<div class="chips">${u.aprende.map(s => `<span class="tag coral">${esc(s)}</span>`).join('')}</div>` : vazio('Nenhuma habilidade desejada cadastrada.', ['configuracoes','Adicionar em Configurações'])}</section>
        <section class="card stack"><h2>Qualificações verificadas</h2>${qualsVerif.length ? `<ul class="list">${qualsVerif.map(q => `<li><div><strong>${esc(q.titulo)}</strong><div class="muted small">${esc(q.instituicao)}</div></div>${selo(true)}</li>`).join('')}</ul>` : vazio('Você ainda não possui certificados verificados.', ['skillverify','Enviar certificado'])}</section>
        <section class="card stack"><h2>Avaliações recebidas</h2>${blocoAvaliacoes(av, 'Você receberá avaliações depois da primeira troca concluída.')}</section>
      </div>
    </div>`;
  },
  skillverify() {
    const ok = st.user.ensina.filter(e => verificada(e[0]));
    return `${titulo('HabiliaVerify', 'Envie comprovantes para mostrar o selo de certificado verificado.')}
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
    carregarSelecoes();
    return `${titulo('Configurações', 'Gerencie seus dados reais de perfil, habilidades e preferências do navegador.')}
    <div class="cols"><form class="card stack profile-edit-card" id="form-perfil">
      <div class="profile-hero">
        <div class="profile-banner"${u.capa ? ` style="background-image:url('${esc(u.capa)}')"` : ''}>
          <label class="profile-banner-edit" title="Clique para alterar a imagem de capa">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/>
              <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
            <span>Alterar capa</span>
            <input type="file" name="capa" id="input-capa-perfil" accept="image/png,image/jpeg,image/webp" hidden>
          </label>
          <a class="profile-banner-pill" href="#perfil">Ver perfil +</a>
        </div>
        <div class="profile-hero-row">
          <label class="avatar-upload profile-avatar-ring" title="Clique para alterar a foto de perfil">
            ${avatar(u, 'lg')}
            <span class="avatar-overlay" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                <circle cx="12" cy="13" r="4"/>
              </svg>
            </span>
            <input type="file" name="foto" id="input-foto-perfil" accept="image/png,image/jpeg,image/webp" hidden>
          </label>

        </div>
        <div class="profile-hero-info">
          <h2>${esc(u.nome || 'Seu nome')}</h2>
          <p class="muted small">${esc(u.desc || 'Conte brevemente o que você ensina e quer aprender.')}</p>
        </div>
      </div>
      <label>Nome<input type="text" name="nome" required maxlength="100" value="${esc(u.nome)}"></label>
      <label>Descrição<textarea name="desc" rows="3" maxlength="500" placeholder="Conte brevemente o que você ensina e quer aprender.">${esc(u.desc)}</textarea></label>
      <fieldset class="auth-fieldset"><legend>Quero ensinar</legend>${campoSel('ensina')}</fieldset>
      <fieldset class="auth-fieldset"><legend>Quero aprender</legend>${campoSel('aprende')}</fieldset>
      <button class="btn">Salvar alterações</button></form>
    <div class="stack"><section class="card stack"><h2>Preferências da conta</h2>
      <label>Tema<select id="tema">${[['','Do sistema'],['light','Claro'],['dark','Escuro']].map(t => `<option value="${t[0]}" ${st.tema === t[0] ? 'selected' : ''}>${t[1]}</option>`).join('')}</select></label>
      <label class="check"><input type="checkbox" data-n="email" ${st.notif.email ? 'checked' : ''}>Avisos por e-mail (preferência local)</label>
      <label class="check"><input type="checkbox" data-n="lembrete" ${st.notif.lembrete ? 'checked' : ''}>Lembrete de aulas (preferência local)</label>
      <p class="muted small">Tema e notificações são salvos no servidor e acompanhados na sua conta em qualquer dispositivo.</p></section></div></div>`;
  }
};

const filtro = {q:'', cat:'Todas', mov:'todas'};
const semAcento = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const textoOferta = a => semAcento(`${a.titulo} ${a.descricao} ${a.professor}`);   // campos em que a busca de Explorar procura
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
const logo = `<div class="logo"><svg class="logo-svg" viewBox="0 0 100 100" width="38" height="38" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><line x1="41" y1="12" x2="45" y2="20" stroke="#0d7c82" stroke-width="4.2" stroke-linecap="round"/><line x1="50" y1="9" x2="50" y2="18" stroke="#174c49" stroke-width="4.2" stroke-linecap="round"/><line x1="59" y1="12" x2="55" y2="20" stroke="#3fa3a8" stroke-width="4.2" stroke-linecap="round"/><circle cx="31" cy="30" r="8.5" fill="#174c49"/><rect x="21" y="41" width="20" height="44" rx="10" fill="#174c49"/><circle cx="69" cy="30" r="8.5" fill="#0d7c82"/><rect x="59" y="41" width="20" height="44" rx="10" fill="#0d7c82"/><path d="M16 64C28 52 52 46 84 44C76 54 58 64 36 69C24 72 15 69 16 64Z" fill="#0b666d"/><path d="M22 61C38 51 58 47 78 46C65 55 46 62 28 65C22 66 19 63 22 61Z" fill="#3fa3a8" opacity="0.65"/></svg><span>Habilia</span></div>`;
const CONTATO = { email: 'suporte@Habilia.com.br', telefone: '(71) 99999-0000' };
function boasVindas() {
  return `<main class="public landing-v2"><div class="landing-v2-bg">
  <header class="lv2-header">
    <a class="link" href="#boas-vindas">${logo}</a>
    <nav class="lv2-nav" aria-label="Navegação inicial">
      <a href="#boas-vindas" class="active">Início</a>
      <a href="#como-funciona">Como funciona</a>
      <a href="#entrar">Entrar</a>
    </nav>
    <div class="row" style="gap:10px">
      <a class="btn ghost sm lv2-pill" href="#entrar">Entrar</a>
      <a class="btn sm lv2-pill" href="#cadastro">Cadastrar</a>
    </div>
  </header>

  <section class="lv2-hero">
    <div class="lv2-hero-copy">
      <h1>Troque conhecimentos, <em>aprenda mais!</em></h1>
      <div class="lv2-underline" aria-hidden="true"></div>
      <p class="lead">Na Habilia, você compartilha o que sabe e descobre novos conhecimentos por meio de trocas entre pessoas da nossa comunidade.</p>
      <div class="row" style="gap:12px;flex-wrap:wrap;margin-top:8px">
        <a class="btn lv2-cta" href="#cadastro">Comece agora <span aria-hidden="true">→</span></a>
        <a class="btn ghost lv2-pill" href="#entrar">Já tenho conta</a>
      </div>
    </div>

    <div class="lv2-hero-visual" aria-label="Exemplo de troca de conhecimento na comunidade">
      <div class="lv2-blob" aria-hidden="true"></div>
      <div class="lv2-float f1" aria-hidden="true">${icon('check')}</div>
      <div class="lv2-float f2" aria-hidden="true">${icon('star')}</div>
      <div class="lv2-float f3" aria-hidden="true">${icon('swap')}</div>
      <div class="lv2-showcase">
        <div class="lv2-mini-card">
          ${avatar({nome:'Marina Costa'})}
          <div>
            <strong>Marina ensina Excel</strong>
            <div class="muted small">e ganha 1 SkillCoin</div>
          </div>
        </div>
        <div class="lv2-mid-pill">${coin} 1 hora = 1 SkillCoin ${icon('swap')}</div>
        <div class="lv2-mini-card">
          ${avatar({nome:'Jonatas Argolo'})}
          <div>
            <strong>Jonatas ensina Python</strong>
            <div class="muted small">e troca por novos aprendizados</div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="lv2-features" aria-label="Benefícios da Habilia">
    <div class="lv2-feat">
      <span class="lv2-feat-ico">${icon('swap')}</span>
      <span>Compartilhe<br>suas habilidades</span>
    </div>
    <div class="lv2-feat">
      <span class="lv2-feat-ico">${icon('users')}</span>
      <span>Encontre pessoas<br>com interesses similares</span>
    </div>
    <div class="lv2-feat">
      <span class="lv2-feat-ico">${icon('check')}</span>
      <span>Realize trocas de<br>conhecimento</span>
    </div>
    <div class="lv2-feat">
      <span class="lv2-feat-ico">${icon('star')}</span>
      <span>Construa uma<br>comunidade mais forte</span>
    </div>
  </section></div>

  <section class="stack" id="como-funciona" style="margin-top:28px">
    <h2>Como funciona</h2>
    <div class="grid steps">
      <div class="card"><h3>Crie seu perfil</h3><p class="muted">Diga o que sabe ensinar e o que quer aprender. Você começa com 2 SkillCoins.</p></div>
      <div class="card"><h3>Encontre pessoas</h3><p class="muted">Busque no catálogo ou siga as recomendações compatíveis com o seu perfil.</p></div>
      <div class="card"><h3>Troque conhecimento</h3><p class="muted">Agende uma aula. Quem ensina recebe o crédito quando ela é concluída.</p></div>
    </div>
  </section>

  <footer class="pub-footer">
    <div style="display:flex;flex-direction:column;align-items:center;gap:10px">
      <div><strong>Precisa de ajuda?</strong><p class="muted small" style="margin:4px 0 0">Entre em contato com a administração da Habilia.</p></div>
      <div class="row" style="gap:20px;flex-wrap:wrap;justify-content:center">
        <a class="link small" href="mailto:${esc(CONTATO.email)}">E-mail: ${esc(CONTATO.email)}</a>
        <a class="link small" href="tel:${CONTATO.telefone.replace(/[^0-9+]/g, '')}">Telefone: ${esc(CONTATO.telefone)}</a>
      </div>
    </div>
  </footer>
</main>`;
}
function entrar() {
  return `<main class="auth-single">
  <section class="auth-single-card">
    <div class="auth-top-brand auth-center-brand">
      <a class="link" href="#boas-vindas">${logo}</a>
    </div>
    <div class="auth-heading">
      <h1>Entrar</h1>
      <p class="muted">Ainda não tem conta? <a href="#cadastro" class="auth-inline-link">Criar conta</a></p>
    </div>
    <form class="stack auth-form" id="form-login">
      <label>E-mail
        <input type="email" name="email" placeholder="seu@email.com" required>
      </label>
      <label>Senha
        <input type="password" name="senha" placeholder="Sua senha" required>
      </label>
      <p class="error" id="erro" role="alert" hidden></p>
      <button class="btn auth-submit">Entrar</button>
    </form>
  </section>
</main>`;
}
function cadastro() {
  return `<main class="auth-split">
  <section class="auth-split-left">
    <div class="auth-split-inner">
      <div class="auth-top-brand">
        <a class="link" href="#boas-vindas">${logo}</a>
      </div>
      <div class="auth-heading">
        <h1>Criar conta</h1>
        <p class="muted">Já tem uma conta? <a href="#entrar" class="auth-inline-link">Entrar</a></p>
      </div>
      <form class="stack auth-form" id="form-cadastro" autocomplete="off">
        <label>Nome
          <input type="text" name="nome" placeholder="Seu nome completo" required maxlength="60">
        </label>
        <label>E-mail
          <input type="email" name="email" placeholder="voce@exemplo.com" required>
        </label>
        <label>Senha (mínimo de 6 caracteres)
          <input type="password" name="senha" placeholder="Mínimo de 6 caracteres" required minlength="6" autocomplete="new-password">
        </label>
        <fieldset class="auth-fieldset">
          <legend>Quero ensinar</legend>
          ${campoSel('ensina')}
        </fieldset>
        <fieldset class="auth-fieldset">
          <legend>Quero aprender</legend>
          ${campoSel('aprende')}
        </fieldset>
        <p class="error" id="erro" role="alert" hidden></p>
        <button class="btn auth-submit">Finalizar cadastro</button>
      </form>
    </div>
  </section>

  <aside class="auth-split-right" aria-label="Benefícios da Habilia">
    <div class="auth-right-top">
      <a href="mailto:${esc(CONTATO.email)}" class="auth-support-link">
        ${icon('help') || ''} Suporte
      </a>
    </div>

    <div class="auth-right-center">
      <div class="auth-showcase-wrap">
        <div class="auth-showcase-card">
          <h2>Troque conhecimento e evolua mais rápido</h2>
          <p>Compartilhe o que você domina, ensine outras pessoas e use seus créditos para aprender novas habilidades na comunidade Habilia.</p>
          <a href="#boas-vindas" class="auth-showcase-btn">Saiba mais</a>
        </div>
        <div class="auth-metric-badge">
          <span class="auth-metric-ico">${coin}</span>
          <div>
            <small>Bônus inicial</small>
            <strong>+2 SkillCoins</strong>
          </div>
        </div>
      </div>

      <div class="auth-right-copy">
        <h3>Aprenda com pessoas reais</h3>
        <p>Ao concluir seu cadastro, você já começa com 2 SkillCoins para agendar suas primeiras trocas e encontrar perfis compatíveis com os seus interesses.</p>
      </div>

      <div class="auth-dots" aria-hidden="true">
        <span></span>
        <span class="active"></span>
        <span></span>
      </div>
    </div>
  </aside>
</main>`;
}

/* ---------- API (cadastro e login) ---------- */
const TOKEN = 'Habilia-token';
const lerToken = () => { try { return sessionStorage.getItem(TOKEN); } catch (e) { return null; } };
const gravarToken = t => { try { t ? sessionStorage.setItem(TOKEN, t) : sessionStorage.removeItem(TOKEN); } catch (e) {} };

async function enviar(form, url, corpo, erro, sucesso) {
  const botao = form.querySelector('button');
  botao.disabled = true;
  try {
    const r = await fetch(url, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(corpo)});
    const dados = await r.json().catch(() => ({}));
    if (r.ok) sucesso(dados);
    else erro(dados.mensagem || (r.status === 400 ? 'Confira os dados informados.' : 'Erro no servidor. Tente novamente.'));
  } catch (e) {
    erro('Não foi possível conectar à API. Execute o projeto pelo Visual Studio.');
  } finally {
    botao.disabled = false;
  }
}

/* Monta o estado com os dados do servidor. O que ainda é simulado fica só no navegador. */
function entrarCom({token, usuario}, habilidades) {
  gravarToken(token);
  limparSelecoes();   // nada do seletor da sessão anterior deve aparecer para a próxima pessoa
  limparReal();
  const salvo = st.user.email === usuario.email ? st.user : {};
  st = {logado:true, novo:true, tema:st.tema, notif:st.notif, trocas:[], certs:[],
    user:{nome:usuario.nome, email:usuario.email, desc:usuario.descricao || salvo.desc || 'Novo no Habilia.', foto:salvo.foto || '',
      ensina:salvo.ensina || [], aprende:salvo.aprende || [], ...habilidades},
    mov:usuario.movimentacoes.map(m => ({d:new Date(m.criadoEm).toLocaleDateString('pt-BR'), t:m.descricao, v:m.valor, tipo:m.promocional ? 'bonus' : ''}))};
  salvar();
  sincronizar();
}

function aplicarTema() {
  if (!st.logado || ehAdmin()) {
    document.documentElement.dataset.theme = 'light';
    return;
  }
  const pref = st.tema || '';
  if (pref === 'dark' || pref === 'light') {
    document.documentElement.dataset.theme = pref;
  } else {
    const sistemaEscuro = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.dataset.theme = sistemaEscuro ? 'dark' : 'light';
  }
}
if (window.matchMedia) {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (st.logado && !st.tema) aplicarTema();
  });
}
function sair() { gravarToken(null); st.logado = false; st.tema = ''; limparSelecoes(); limparReal(); salvar(); aplicarTema(); ir('boas-vindas'); }
function acessoRevogado() { sair(); toast('Seu acesso administrativo não está mais ativo. Entre novamente.'); }

/* Proteção das telas: sem token válido, volta para o início */
async function conferirSessao() {
  if (!st.logado) return;
  if (!lerToken()) return sair();
  try {
    const r = await fetch('/api/usuarios/me', {headers:{Authorization:'Bearer ' + lerToken()}});
    if (r.status === 401) sair();
  } catch (e) {}
}

/* ---------- navegação ---------- */
let atual = '', pendente = '';
const rota = () => location.hash.slice(1) || atual || 'boas-vindas';
function ir(h) { if (location.hash === '#' + h) render(); else location.hash = h; }
function render() {
  aplicarTema();
  let r = rota();
  const pedida = location.hash.slice(1), admin = st.logado && ehAdmin();
  const publicas = {'boas-vindas':boasVindas, entrar, cadastro};
  const exata = Object.hasOwn(PAGINAS, r);
  const [base, ...resto] = exata ? [r] : r.split('-');
  const interna = exata || Object.hasOwn(PAGINAS, base);
  // Perfis separados: o administrador só navega pelo painel; o usuário comum nunca chega a ele
  if (admin) { if (!Object.hasOwn(ADMIN_PAGINAS, r)) r = 'admin'; }
  else if (!Object.hasOwn(publicas, r) && !(interna && st.logado)) r = st.logado ? 'inicio' : 'boas-vindas';
  if (pedida !== r && (admin || /^admin(-|$)/.test(pedida))) history.replaceState(null, '', '#' + r);
  const mudou = r !== atual; atual = r;
  if (admin) renderAdmin(r);
  else if (publicas[r]) $('#app').innerHTML = publicas[r]();
  else {
    const pg = Object.hasOwn(PAGINAS, base) && r !== 'inicio' ? base : r;
    const ativo = pg === 'perfil' && resto.length ? 'explorar' : pg;
    $('#app').innerHTML = `<div class="shell" id="shell"><div class="top">${logo}<button data-a="menu" aria-label="Abrir menu">${icon('menu')}</button></div>
    <div class="scrim" data-a="menu"></div>
    <nav class="side" aria-label="Menu principal">${logo}${NAV.map(n => `<a href="#${n[0]}" ${ativo === n[0] ? 'aria-current="page"' : ''}>${icon(n[1])}${n[2]}</a>`).join('')}<span class="sep"></span><button data-a="sair">${icon('out')}Sair</button></nav>
    <main class="main">${PAGINAS[pg](resto[0])}</main></div>`;
  }
  if (mudou) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    fecharModal();
    const alvo = $('#app > main') || $('#app .main') || $('#app > *');
    if (alvo) {
      alvo.classList.remove('page-enter');
      void alvo.offsetWidth;
      alvo.classList.add('page-enter');
    }
  }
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
  sair,
  reset: () => { limparSelecoes(); gravarToken(null); try { localStorage.removeItem(KEY); } catch (e) {} st = {...contaDemo(), logado:false}; delete document.documentElement.dataset.theme; ir('boas-vindas'); },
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

/* ---------- integração com a API: catálogo, trocas e carteira ---------- */
const REAL = {ativ:[], trocas:[], quals:[], pend:[], categorias:[], carteira:null, eu:null, avaliacoes:null, perfis:new Map(), avaliacoesPublicas:new Map(), perfisEstado:'', ok:{}};
/* ok.<parte>: undefined = ainda não carregou; true = carregou; false = falhou (a tela mostra o erro, nunca um valor antigo) */
function limparReal() { Object.assign(REAL, {ativ:[], trocas:[], quals:[], categorias:[], carteira:null, eu:null, avaliacoes:null, perfis:new Map(), avaliacoesPublicas:new Map(), perfisEstado:'', ok:{}}); }   // nada da sessão anterior aparece para a próxima pessoa
const utc = s => /Z$|[+-]\d\d:\d\d$/.test(s) ? s : s + 'Z';   // a API devolve datas em UTC, às vezes sem o "Z"
const movDoApi = m => {
  const d = new Date(utc(m.criadoEm)).toLocaleString('pt-BR', {dateStyle:'short', timeStyle:'short'});
  const desc = m.descricao || (m.promocional ? 'Bônus de boas-vindas' : (m.valor > 0 ? 'Crédito recebido por ensino' : 'Crédito utilizado em aula'));
  const troca = desc.startsWith('Aprendizado:') ? 'Troca como aprendiz' : desc.startsWith('Ensino:') ? 'Troca como professor' : '';
  return {id:m.id, d, t:desc, v:m.valor, tipo:m.promocional ? 'bonus' : '', troca};
};
const ehAdmin = () => { try { return JSON.parse(atob(lerToken().split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role === 'ADMIN'; } catch (e) { return false; } };
async function api(metodo, url, corpo) {
  const r = await fetch(url, {method:metodo, headers:{Authorization:'Bearer ' + lerToken(), ...(corpo ? {'Content-Type':'application/json'} : {})}, body:corpo ? JSON.stringify(corpo) : undefined});
  if (r.status === 401) { sair(); throw new Error('Sessão expirada. Entre novamente.'); }
  if (r.status === 403 && ehAdmin()) { acessoRevogado(); throw new Error('Seu acesso administrativo não está mais ativo. Entre novamente.'); }
  const dados = r.status === 204 ? null : await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(dados?.mensagem || (r.status === 400 ? 'Confira os dados informados.' : 'Erro no servidor. Tente novamente.'));
  return dados;
}
async function sincronizar() {
  if (!st.logado || !lerToken()) return;
  try {
    if (ehAdmin()) {   // o painel confirma a sessão no servidor e não usa catálogo, trocas nem carteira
      const naVisao = rota() === 'admin', fuso = fusoMin();
      const tolerante = p => p.catch(e => { if (!st.logado) throw e; return null; });   // sessão encerrada continua sendo tratada
      const [, pend, vis, cres] = await Promise.all([api('GET', '/api/admin/sessao'), tolerante(api('GET', '/api/habiliaverify/pendentes')),
        naVisao ? tolerante(api('GET', `/api/admin/visao-geral?fuso=${fuso}`)) : null,
        naVisao ? tolerante(api('GET', `/api/admin/visao-geral/crescimento?periodo=${REAL.periodo}&fuso=${fuso}`)) : null]);
      REAL.pend = pend;
      if (naVisao) { REAL.visao = vis; REAL.cresc = cres; REAL.visaoErro = !vis || !cres; }
      if ($('#modal').hidden) render();
      return;
    }
    // cada parte carrega (e falha) sozinha: um erro em uma não apaga nem congela as outras; sessão encerrada (401) continua sendo tratada
    const tentar = u => api('GET', '/api/' + u).catch(e => { if (!st.logado) throw e; return null; });
    const [a, t, c, qm, hab, cats, eu] = await Promise.all(['atividades', 'trocas', 'carteira', 'habiliaverify/minhas', 'perfil/habilidades', 'categorias', 'usuarios/me'].map(tentar));
    REAL.ok = {ativ:!!a, trocas:!!t, carteira:!!c, hab:!!hab};
    if (a) REAL.ativ = a;
    if (eu) {
      REAL.eu = eu;
      st.user.nome = eu.nome || st.user.nome;
      st.user.email = eu.email || st.user.email;
      st.user.desc = eu.descricao != null ? eu.descricao : (st.user.desc || '');
      if (typeof eu.tema === 'string') {
        st.tema = eu.tema;
        aplicarTema();
      }
      if (typeof eu.notifEmail === 'boolean') st.notif.email = eu.notifEmail;
      if (typeof eu.notifLembrete === 'boolean') st.notif.lembrete = eu.notifLembrete;
      if (eu.temFoto) {
        try {
          const rf = await fetch(`/api/perfis/${eu.id}/foto`, { headers: { Authorization: 'Bearer ' + lerToken() } });
          if (rf.ok) st.user.foto = URL.createObjectURL(await rf.blob());
        } catch (e) { /* mantém foto local se houver */ }
      }
      if (eu.temCapa) {
        try {
          const rc = await fetch(`/api/perfis/${eu.id}/capa`, { headers: { Authorization: 'Bearer ' + lerToken() } });
          if (rc.ok) st.user.capa = URL.createObjectURL(await rc.blob());
        } catch (e) { /* mantém capa local se houver */ }
      }
      salvar();
      const av = await tentar(`perfis/${eu.id}/avaliacoes`);
      if (av) REAL.avaliacoes = av;
    }
    if (cats && cats.length) REAL.categorias = cats;
    if (t) REAL.trocas = t;
    if (qm) REAL.quals = qm;
    REAL.carteira = c;   // nulo quando falha: a Início mostra o aviso, não um saldo antigo
    const mudouHab = aplicarHabilidades(hab);
    if (c) st.mov = c.movimentacoes.slice().reverse().map(movDoApi);
    salvar();
    // na tela de configurações só redesenha se as habilidades mudaram: assim não apaga o que a pessoa está digitando
    if ($('#modal').hidden && (atual !== 'configuracoes' || mudouHab)) render();
    if (a && hab) carregarPerfis();
  } catch (e) {}
}
/* Habilidades do banco -> perfil local (o nível continua só no navegador). Conta antiga sem registros no banco mantém o que tinha. */
function aplicarHabilidades(h) {
  if (!h || (!h.ensina.length && !h.aprende.length)) return false;
  [...h.ensina, ...h.aprende].forEach(x => IDS.set(x.nome, x.id));
  const antes = JSON.stringify([st.user.ensina.map(e => e[0]), st.user.aprende]);
  const niveis = new Map(st.user.ensina.map(e => [e[0], e[1]]));
  st.user.ensina = h.ensina.map(x => [x.nome, niveis.get(x.nome) || 'Intermediário']);
  st.user.aprende = h.aprende.map(x => x.nome);
  return antes !== JSON.stringify([st.user.ensina.map(e => e[0]), st.user.aprende]);
}
/* Perfis públicos de quem publicou atividades (GET /api/perfis/{id}): base real da compatibilidade. Guardados por 5 min para não repetir chamadas a cada navegação. */
const TTL_PERFIL = 5 * 60e3, MAX_PERFIS = 30;
let buscandoPerfis = false;
async function carregarPerfis() {
  if (buscandoPerfis) return;
  buscandoPerfis = true;
  const dono = lerToken();
  try {
    const ids = [...new Set(REAL.ativ.filter(a => !a.minha).map(a => a.usuarioId))].slice(0, MAX_PERFIS);
    const faltam = ids.filter(id => !REAL.perfis.has(id) || Date.now() - REAL.perfis.get(id).em > TTL_PERFIL);
    if (faltam.length && !REAL.perfis.size) { REAL.perfisEstado = 'carregando'; if (['inicio', 'recomendacoes'].includes(atual) && $('#modal').hidden) render(); }
    const res = await Promise.allSettled(faltam.map(id => api('GET', '/api/perfis/' + id)));
    if (dono !== lerToken()) return;   // a sessão mudou no meio do caminho
    res.forEach((r, i) => { if (r.status === 'fulfilled') REAL.perfis.set(faltam[i], {nome:r.value.nome, descricao:r.value.descricao, em:Date.now(),
      ensina:(r.value.habilidades || []).filter(h => h.tipo === 'OFERECIDA').map(h => h.nome),
      aprende:(r.value.habilidades || []).filter(h => h.tipo === 'DESEJADA').map(h => h.nome),
      qualificacoes:r.value.qualificacoesVerificadas || []}); });
    REAL.perfisEstado = faltam.length && res.every(r => r.status === 'rejected') && !ids.some(id => REAL.perfis.has(id)) ? 'erro' : 'ok';
  } finally { buscandoPerfis = false; }
  if (['inicio', 'recomendacoes'].includes(atual) && $('#modal').hidden) render();
}
const catsOficiais = () => (REAL.categorias && REAL.categorias.length) ? REAL.categorias.map(c => c.nome) : CATEGORIAS;
const opcoesCats = (sel) => catsOficiais().map(c => `<option value="${esc(c)}" ${c === sel ? 'selected' : ''}>${esc(c)}</option>`).join('');
const opcoesMod = (sel) => `<option value="ONLINE" ${sel === 'ONLINE' ? 'selected' : ''}>Online</option><option value="PRESENCIAL" ${sel === 'PRESENCIAL' ? 'selected' : ''}>Presencial</option>`;
const filtroExp = { mod: 'TODAS', somenteMinhas: false };
/* Capa visual por categoria para os cards de atividade */
const CAPAS_CATEGORIA = {
  'Tecnologia e Programação': ['#174C49', '#2E7D78', '⌨'],
  'Design e Artes Visuais': ['#3E5C5A', '#C98A7A', '✦'],
  'Idiomas': ['#1F4E5F', '#6B9080', '🌐'],
  'Música': ['#3B3355', '#9D6B53', '♪'],
  'Educação e Estudos': ['#2D5A4C', '#D4B483', '📘'],
  'Culinária e Gastronomia': ['#7C4D3B', '#D9A066', '🍲'],
  'Saúde e Bem-estar': ['#3A6B5C', '#8AB09E', '🌿'],
  'Negócios e Marketing': ['#264653', '#52796F', '📈'],
  'Finanças': ['#1D3557', '#457B9D', '💰'],
  'Artesanato e Trabalhos Manuais': ['#6D4C41', '#B08968', '✂'],
  'Comunicação e Desenvolvimento Pessoal': ['#2A5C6B', '#84A59D', '💬'],
  'Fotografia e Audiovisual': ['#2B2D42', '#6C757D', '📷']
};

function capaAtividade(a, editavel = false) {
  const [c1, c2, icone] = CAPAS_CATEGORIA[a.categoria] || ['#174C49', '#5E8C85', '★'];
  const src = a.capaLocal || (a.temCapa ? `/api/atividades/${a.id}/capa?v=${a.capaV || 1}` : a.imagemUrl);
  const bg = src
    ? `background-image:url('${esc(src)}');background-size:cover;background-position:center;`
    : `background:linear-gradient(135deg, ${c1} 0%, ${c2} 100%);`;
  const btnCapa = editavel
    ? `<label class="ativ-cover-edit" title="Alterar imagem de capa da atividade">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
        <span>Alterar capa</span>
        <input type="file" id="input-capa-ativ" data-id="${a.id}" accept="image/png,image/jpeg,image/webp" hidden>
      </label>`
    : '';
  return `<div class="ativ-cover" style="${bg}">
    ${src ? '' : `<span class="ativ-cover-icon" aria-hidden="true">${icone}</span>`}
    ${btnCapa}
    <span class="ativ-cover-cat">${esc(a.categoria)}</span>
  </div>`;
}

const cardAtiv = a => {
  const h = a.duracaoHoras;
  const verifN = a.professorQualificacoesVerificadas || ((REAL.perfis.get(a.usuarioId) || {}).qualificacoes || []).length || 0;
  const verifTag = verifN > 0 ? `<span class="tag gold">${icon('shield')}${verifN} verificado${verifN > 1 ? 's' : ''}</span>` : '';
  return `<article class="card stack ativ-card ativ-card-media">
    <a href="#atividade-${a.id}" class="ativ-cover-link" aria-label="Ver detalhes de ${esc(a.titulo)}">${capaAtividade(a)}</a>
    <div class="ativ-card-body stack">
      <div class="row between" style="gap:8px;align-items:flex-start">
        <div>
          <a href="#atividade-${a.id}" class="ativ-link"><h3>${esc(a.titulo)}</h3></a>
          <div class="muted small">${a.modalidade === 'ONLINE' ? 'Online' : 'Presencial'} · ${h} h</div>
        </div>
        <span class="tag">${coin}${h} SC</span>
      </div>
      <p class="small">${esc(a.descricao)}</p>
      <div class="row" style="gap:6px;flex-wrap:wrap">
        <span class="muted small">Por <a href="#perfil-${a.usuarioId}" class="person-link"><strong>${esc(a.professor)}</strong></a></span>
        ${verifTag}
      </div>
      <div class="row" style="margin-top:auto;gap:8px;flex-wrap:wrap">${a.minha
        ? `<span class="tag plain">Sua atividade</span>${a.visibilidade === 'PRIVADA' ? '<span class="tag gold">Privado</span>' : ''}<button class="btn ghost sm" data-a="editar-ativ" data-id="${a.id}">Editar</button><button class="btn ghost sm" data-a="excluir-ativ" data-id="${a.id}">Desativar</button>`
        : (() => {
            const trocaAtiva = (REAL.trocas || []).find(t =>
              t.atividadeId === a.id &&
              t.papel === 'APRENDIZ' &&
              (t.status === 'SOLICITADA' || t.status === 'ACEITA'));
            if (trocaAtiva) {
              const txt = trocaAtiva.status === 'ACEITA' ? 'Troca agendada' : 'Já solicitado';
              return `<span class="tag gold">${txt}</span>`;
            }
            return `<button class="btn sm" data-a="pedir-ativ" data-id="${a.id}">Solicitar · ${h} SkillCoin${h > 1 ? 's' : ''}</button>`;
          })()}
        <a class="btn ghost sm" href="#atividade-${a.id}">Ver detalhes</a>
      </div>
    </div>
  </article>`;
};
function resultados() {
  const q = semAcento(filtro.q.trim());
  const itens = REAL.ativ.filter(a =>
    (filtro.cat === 'Todas' || a.categoria === filtro.cat) &&
    (filtroExp.mod === 'TODAS' || a.modalidade === filtroExp.mod) &&
    (!filtroExp.somenteMinhas || a.minha) &&
    semAcento(`${a.titulo} ${a.descricao} ${a.categoria} ${a.professor}`).includes(q)
  );
  return itens.length ? `<p class="muted small" style="margin-bottom:10px">${itens.length} ${itens.length === 1 ? 'atividade' : 'atividades'}</p><div class="grid">${itens.map(cardAtiv).join('')}</div>`
    : vazio('Nenhuma atividade encontrada para os filtros selecionados. Que tal publicar a primeira?');
}
PAGINAS.explorar = () => {
  const extrasPadrao = ['Saúde','Educação','Esportes','Artes','Finanças','Fotografia','Comunicação','Direito','Engenharia','Redação','Marketing','Psicologia','Artesanato','Matemática','Física','Química','Biologia','História','Geografia','Moda','Beleza','Jardinagem'];
  const baseCats = [...CATEGORIAS];
  const todasCats = Array.from(new Set([...catsOficiais(), ...extrasPadrao]));
  const outrasCats = todasCats.filter(c => !baseCats.includes(c));
  const catAtivaEhExtra = filtro.cat && filtro.cat !== 'Todas' && !baseCats.includes(filtro.cat);
  const abertas = !!filtro.mais;
  const mods = [['TODAS','Todas'],['ONLINE','Online'],['PRESENCIAL','Presencial']];
  return `${titulo('Explorar habilidades', 'Pesquise atividades reais por habilidade, categoria, modalidade ou professor.')}
  <div class="chips exp-mod-grid" role="group" aria-label="Filtrar por modalidade">
    ${mods.map(([k, r]) => `<button class="chip exp-mod-btn" data-a="exp-mod" data-m="${k}" aria-pressed="${filtroExp.mod === k}">${r}</button>`).join('')}
  </div>
  <div class="search">${icon('search')}<input id="busca" type="text" aria-label="Pesquisar" placeholder="Ex.: inglês, programação, nome do professor" value="${esc(filtro.q)}"></div>
  <div class="chips chips-com-mais" role="group" aria-label="Categorias">
    ${['Todas', ...baseCats].map(c => `<button class="chip" data-a="cat" data-c="${esc(c)}" aria-pressed="${filtro.cat === c}">${esc(c)}</button>`).join('')}
    ${(catAtivaEhExtra && !abertas) ? `<button class="chip" data-a="cat" data-c="${esc(filtro.cat)}" aria-pressed="true">${esc(filtro.cat)}</button>` : ''}
    <button type="button" class="chip chip-mais" data-a="toggle-exp-cats" aria-expanded="${abertas}" title="${abertas ? 'Ocultar outras categorias' : 'Ver outras categorias'}">${abertas ? '−' : '+'}</button>
  </div>
  ${abertas ? `<div class="chips chips-extras" role="group" aria-label="Outras categorias">
    ${outrasCats.map(c => `<button class="chip" data-a="cat" data-c="${esc(c)}" aria-pressed="${filtro.cat === c}">${esc(c)}</button>`).join('')}
  </div>` : ''}
  <div id="resultados">${resultados()}</div>`;
};

let editandoAtivId = null;

PAGINAS.atividade = (id) => {
  const numId = +id;
  const a = REAL.ativ.find(x => x.id === numId);
  if (!a) return `${titulo('Atividade não encontrada', 'Ela pode ter sido desativada ou removida.')}<p><a class="btn ghost sm" href="#explorar">Voltar para Explorar</a></p>`;

  const h = a.duracaoHoras;
  const profId = a.usuarioId;
  const editando = a.minha && editandoAtivId === a.id;
  if (!REAL.perfis.has(profId) || !REAL.avaliacoesPublicas.has(profId)) {
    carregarPerfilPublico(profId);
  }
  const perfil = REAL.perfis.get(profId);
  const av = REAL.avaliacoesPublicas.get(profId);
  const contato = a.contato || a.contatoProfessor || (perfil && perfil.email) || 'Disponível após solicitar a troca';

  const at1 = a.atividade1 || 'Apresentação prática da ferramenta e dos conceitos essenciais';
  const at2 = a.atividade2 || 'Exercício guiado passo a passo com acompanhamento';
  const at3 = a.atividade3 || 'Revisão final, espaço para dúvidas e próximos passos';

  if (editando) {
    return `<div class="ativ-detail stack">
      <a href="#explorar" class="muted small" style="text-decoration:none">← Voltar para Explorar</a>
      <form id="form-ativ-inline" data-id="${a.id}" class="stack">
        <article class="card ativ-detail-hero">
          ${capaAtividade(a, true)}
          <div class="ativ-detail-head stack">
            <div class="row between" style="gap:12px;align-items:flex-start;flex-wrap:wrap">
              <div style="flex:1;min-width:240px">
                <label class="small muted">Título da atividade
                  <input type="text" name="titulo" required maxlength="100" value="${esc(a.titulo)}" class="inline-title-input">
                </label>
                <div class="row" style="gap:10px;margin-top:8px;flex-wrap:wrap">
                  <label class="small muted">Categoria<select name="categoria" required>${opcoesCats(a.categoria)}</select></label>
                  <label class="small muted">Modalidade<select name="modalidade">${opcoesMod(a.modalidade)}</select></label>
                  <label class="small muted">Duração (h)<input type="number" name="duracaoHoras" min="1" max="8" required value="${h}" style="width:90px"></label>
                  <label class="small muted">Visibilidade<select name="visibilidade"><option value="PUBLICA" ${a.visibilidade !== 'PRIVADA' ? 'selected' : ''}>Público</option><option value="PRIVADA" ${a.visibilidade === 'PRIVADA' ? 'selected' : ''}>Privado</option></select></label>
                </div>
              </div>
              <span class="tag">${coin}${h} SkillCoin${h > 1 ? 's' : ''}</span>
            </div>
            <label class="small muted" style="margin-top:4px">Descrição da publicação
              <textarea name="descricao" rows="3" required maxlength="1000">${esc(a.descricao)}</textarea>
            </label>
            <div class="row" style="gap:8px;justify-content:flex-end">
              <button type="button" class="btn ghost sm" data-a="excluir-ativ" data-id="${a.id}" style="margin-right:auto;color:#a33;border-color:#d8b4b4">Excluir atividade</button>
              <button type="button" class="btn ghost sm" data-a="cancelar-edicao-inline">Cancelar</button>
              <button type="submit" class="btn sm">Salvar alterações</button>
            </div>
          </div>
        </article>

        <div class="ativ-detail-grid">
          <section class="card stack">
            <h2>Atividades a serem realizadas</h2>
            <p class="muted small">Informe as 3 etapas práticas que serão feitas durante a aula.</p>
            <label class="small muted">Atividade 1<input type="text" name="atividade1" maxlength="200" value="${esc(a.atividade1 || '')}" placeholder="Ex.: Apresentação prática da ferramenta e conceitos iniciais"></label>
            <label class="small muted">Atividade 2<input type="text" name="atividade2" maxlength="200" value="${esc(a.atividade2 || '')}" placeholder="Ex.: Exercício guiado passo a passo"></label>
            <label class="small muted">Atividade 3<input type="text" name="atividade3" maxlength="200" value="${esc(a.atividade3 || '')}" placeholder="Ex.: Revisão final e espaço para dúvidas"></label>
          </section>

          <aside class="card stack">
            <h2>Contato</h2>
            <label class="small muted">Canal / E-mail / WhatsApp
              ${renderContatosForm(a.contato || '')}
            </label>
          </aside>
        </div>
      </form>
    </div>`;
  }

  return `<div class="ativ-detail stack">
    <a href="#explorar" class="muted small" style="text-decoration:none">← Voltar para Explorar</a>

    <article class="card ativ-detail-hero">
      ${capaAtividade(a, a.minha)}
      <div class="ativ-detail-head">
        <div class="row between" style="gap:12px;align-items:flex-start;flex-wrap:wrap">
          <div style="flex:1;min-width:240px">
            <h1>${esc(a.titulo)}</h1>
            <p class="muted">${esc(a.categoria)} · ${a.modalidade === 'ONLINE' ? 'Online' : 'Presencial'} · ${h} h</p>
            <p class="ativ-desc-hero">${esc(a.descricao)}</p>
          </div>
          <span class="tag">${coin}${h} SkillCoin${h > 1 ? 's' : ''}</span>
        </div>
        <div class="row" style="gap:10px;align-items:center;margin-top:14px;flex-wrap:wrap">
          ${avatar({id: a.usuarioId, nome: a.professor})}
          <div>
            <div class="small muted">Publicado por</div>
            <a href="#perfil-${profId}" class="person-link"><strong>${esc(a.professor)}</strong></a>
          </div>
          <div style="margin-left:auto">
            ${a.minha
              ? `<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn ghost sm" data-a="editar-ativ-inline" data-id="${a.id}">Editar atividade</button><button class="btn ghost sm" data-a="excluir-ativ" data-id="${a.id}" style="color:#a33;border-color:#d8b4b4">Excluir atividade</button></div>`
              : (() => {
                  const trocaAtiva = (REAL.trocas || []).find(t =>
                    t.atividadeId === a.id &&
                    t.papel === 'APRENDIZ' &&
                    (t.status === 'SOLICITADA' || t.status === 'ACEITA'));
                  if (trocaAtiva) {
                    const txt = trocaAtiva.status === 'ACEITA' ? 'Troca agendada' : 'Já solicitado';
                    return `<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap">
                      <span class="tag gold">${txt}</span>
                      <a class="btn ghost sm" href="#trocas">Ver em Minhas trocas</a>
                    </div>`;
                  }
                  return `<button class="btn" data-a="pedir-ativ" data-id="${a.id}">Solicitar · ${h} SkillCoin${h > 1 ? 's' : ''}</button>`;
                })()}
          </div>
        </div>
      </div>
    </article>

    <div class="ativ-detail-grid">
      <section class="card stack">
        <h2>Atividades a serem realizadas</h2>
        <ol class="ativ-steps-list">
          <li>${esc(at1)}</li>
          <li>${esc(at2)}</li>
          <li>${esc(at3)}</li>
        </ol>
      </section>

      <aside class="card stack">
        <h2>Contato</h2>
        <p class="muted small">Entre em contato com <strong>${esc(a.professor)}</strong> ou solicite uma troca para alinhar horário e dúvidas.</p>
        <div class="ativ-contact-box">
          <div class="small muted">Canal / E-mail</div>
          ${renderContatosView(contato)}
        </div>
        <a class="btn ghost sm" href="#perfil-${profId}">Ver perfil completo</a>
      </aside>
    </div>

    <section class="card stack">
      <h2>Avaliações da aula / professor</h2>
      ${blocoAvaliacoes(av, 'Este professor ainda não possui avaliações.')}
    </section>
  </div>`;
};

const ROTULO = {SOLICITADA:'Aguardando resposta', ACEITA:'Agendada', CONCLUIDA:'Concluída', RECUSADA:'Recusada', CANCELADA:'Cancelada'};
const COR_STATUS = {SOLICITADA:'gold', ACEITA:'', CONCLUIDA:'', RECUSADA:'coral', CANCELADA:'plain'};
let abaTroca = 'recebidas';
function fmtData(d) {
  if (!d) return 'sem data';
  const s = d.endsWith('Z') ? d : d + 'Z';
  return new Date(s).toLocaleString('pt-BR', {dateStyle:'short', timeStyle:'short'});
}
function agruparRecebidasPorAtividade(lista) {
  const mapa = new Map();
  for (const t of lista) {
    const chave = t.atividadeId ?? `titulo:${t.titulo}`;
    if (!mapa.has(chave)) mapa.set(chave, []);
    mapa.get(chave).push(t);
  }
  return Array.from(mapa.values());
}
function cardTrocaRecebidaGrupo(grupo) {
  const base = grupo[0];
  const qtd = grupo.length;
  const mod = base.modalidade === 'ONLINE' ? 'Online' : base.modalidade === 'PRESENCIAL' ? 'Presencial' : '';
  const temSemCredito = grupo.some(x => x.tipo === 'SEM_CREDITO');
  const temComCredito = grupo.some(x => x.tipo !== 'SEM_CREDITO');
  const infoCredito = temSemCredito && temComCredito
    ? 'Com/Sem crédito'
    : (temSemCredito ? 'Sem crédito (troca direta)' : `${base.horas} SkillCoin${base.horas > 1 ? 's' : ''}`);
  const meta = [base.categoria, mod, `${base.horas} h`, infoCredito].filter(Boolean).join(' · ');
  const resumo = qtd === 1
    ? `<strong>Solicitante:</strong> ${esc(base.com)} · <strong>Criada:</strong> ${fmtData(base.criadoEm)}`
    : `<strong>${qtd} solicitações enviadas</strong> · Clique para ver os usuários e responder`;
  const chave = esc(String(base.atividadeId ?? `titulo:${base.titulo}`));
  return `<article class="card stack troca-card precisa-acao" style="cursor:pointer" data-a="ver-solicitacoes-grupo" data-grupo="${chave}">
    <div class="row between" style="gap:8px;align-items:flex-start;flex-wrap:wrap">
      <div><h3>${esc(base.titulo)}</h3><div class="muted small">${esc(meta)}</div></div>
      <div class="row" style="gap:6px"><span class="tag coral">Você ensina</span><span class="tag gold">${ROTULO.SOLICITADA}</span></div>
    </div>
    <div class="muted small">${resumo}</div>
  </article>`;
}
function cardTroca(t) {
  const prof = t.papel === 'PROFESSOR', confirmei = prof ? t.confirmaProfessor : t.confirmaAprendiz;
  const outroConfirmou = prof ? t.confirmaAprendiz : t.confirmaProfessor;
  const precisaAcao = (t.status === 'SOLICITADA' && prof) || (t.status === 'ACEITA' && !confirmei) || (t.status === 'CONCLUIDA' && !prof && !t.jaAvaliada);
  const semCredito = t.tipo === 'SEM_CREDITO' || t.tipo === 'DIRETA';
  const seloTipo = semCredito
      ? '<span class="tag">Troca direta · sem créditos</span>'
      : `<span class="tag">${t.horas} SkillCoin${t.horas > 1 ? 's' : ''}</span>`;
  const b = (a, txt, cls = '') => `<button class="btn ${cls} sm" data-a="${a}" data-id="${t.id}">${txt}</button>`;
  let acoes = '';
  if (t.status === 'SOLICITADA') {
    acoes = prof    
      ? b('aceitar-real', 'Aceitar') + b('recusar-real', 'Recusar', 'ghost')
      : b('cancelar-real', 'Cancelar', 'ghost');
  } else if (t.status === 'ACEITA') {
    acoes = (!confirmei ? b('concluir-real', 'Confirmar conclusão') : `<span class="tag gold">Aguardando ${esc(t.com.split(' ')[0])}</span>`)
      + b('cancelar-real', 'Cancelar', 'ghost');
  } else if (t.status === 'CONCLUIDA') {
    if (!prof) {
      acoes = t.jaAvaliada
        ? `<span class="tag plain">${icon('check')}Avaliada (${t.minhaAvaliacao ? t.minhaAvaliacao.nota : '—'}★)</span>`
        : b('avaliar-real', 'Avaliar', 'ghost');
    } else if (t.jaAvaliada) {
      acoes = `<span class="tag plain">${icon('check')}Avaliada (${t.minhaAvaliacao ? t.minhaAvaliacao.nota : '—'}★)</span>`;
    }
  }
  const mod = t.modalidade === 'ONLINE' ? 'Online' : t.modalidade === 'PRESENCIAL' ? 'Presencial' : '';
  const meta = [t.categoria, mod, `${t.horas} h`, semCredito ? 'Troca direta (sem SkillCoins)' : `${t.horas} SkillCoin${t.horas > 1 ? 's' : ''}`].filter(Boolean).join(' · ');
  const confirmacao = t.status === 'ACEITA'
    ? `<div class="muted small">Confirmação bilateral: Você (${confirmei ? '✓' : 'pendente'}) · ${esc(t.com.split(' ')[0])} (${outroConfirmou ? '✓' : 'pendente'})</div>` : '';
  const avalInfo = (t.status === 'CONCLUIDA' && t.jaAvaliada && t.minhaAvaliacao && t.minhaAvaliacao.comentario)
    ? `<div class="muted small">Seu comentário: "${esc(t.minhaAvaliacao.comentario)}"</div>` : '';
  const irAtiv = t.atividadeId ? ` style="cursor:pointer" onclick="if(!event.target.closest('button,a'))location.hash='#atividade-${t.atividadeId}'"` : '';
  return `<article class="card stack troca-card${precisaAcao ? ' precisa-acao' : ''}"${irAtiv}>
    <div class="row between" style="gap:8px;align-items:flex-start;flex-wrap:wrap">
      <div><h3><a href="#atividade-${t.atividadeId}" class="person-link">${esc(t.titulo)}</a></h3><div class="muted small">${esc(meta)}</div></div>
      <div class="row" style="gap:6px"><span class="tag ${prof ? 'coral' : ''}">${prof ? 'Você ensina' : 'Você aprende'}</span><span class="tag ${COR_STATUS[t.status] || 'plain'}">${ROTULO[t.status]}</span></div>
    </div>
    <div class="muted small"><strong>Docente:</strong> ${esc(t.com)} · <strong>Criada:</strong> ${fmtData(t.criadoEm)}${t.dataHora ? ` · <strong>Aula:</strong> ${fmtData(t.dataHora)}` : ''}</div>
    ${semCredito && ((t.aprendizOferece && t.aprendizOferece.length) || (t.professorOferece && t.professorOferece.length))
      ? `<div class="muted small" style="color:#174c49"><strong>Troca de conhecimentos:</strong> ${
          t.papel === 'APRENDIZ'
            ? `${t.professorOferece && t.professorOferece.length ? `${esc(t.com)} ensina <em>${esc(t.professorOferece.join(', '))}</em>` : ''}${(t.professorOferece && t.professorOferece.length) && (t.aprendizOferece && t.aprendizOferece.length) ? ' ↔ ' : ''}${t.aprendizOferece && t.aprendizOferece.length ? `Você ensina <em>${esc(t.aprendizOferece.join(', '))}</em>` : ''}`
            : `${t.aprendizOferece && t.aprendizOferece.length ? `${esc(t.com)} ensina <em>${esc(t.aprendizOferece.join(', '))}</em>` : ''}${(t.aprendizOferece && t.aprendizOferece.length) && (t.professorOferece && t.professorOferece.length) ? ' ↔ ' : ''}${t.professorOferece && t.professorOferece.length ? `Você ensina <em>${esc(t.professorOferece.join(', '))}</em>` : ''}`
        }</div>`
      : ''}
    ${confirmacao}${avalInfo}
    <div class="row" style="margin-top:auto;gap:8px;flex-wrap:wrap">${acoes}</div>
  </article>`;
}
PAGINAS.trocas = () => {
  const rec = REAL.trocas.filter(t => t.status === 'SOLICITADA' && t.papel === 'PROFESSOR');
  const recGrupos = agruparRecebidasPorAtividade(rec);
  const env = REAL.trocas.filter(t => t.status === 'SOLICITADA' && t.papel === 'APRENDIZ');
  const and = REAL.trocas.filter(t => t.status === 'ACEITA');
  const hist = REAL.trocas.filter(t => t.status === 'CONCLUIDA' || t.status === 'RECUSADA' || t.status === 'CANCELADA');
  const abas = [
    ['recebidas', `Recebidas (${rec.length})`, recGrupos, 'Nenhuma solicitação recebida aguardando resposta.', true],
    ['enviadas', `Enviadas (${env.length})`, env, 'Você não tem solicitações enviadas pendentes.', false],
    ['andamento', `Em andamento (${and.length})`, and, 'Nenhuma troca agendada em andamento.', false],
    ['historico', `Histórico (${hist.length})`, hist, 'As trocas concluídas, recusadas ou canceladas aparecerão aqui.', false]
  ];
  const atualAba = abas.find(a => a[0] === abaTroca) || abas[0];
  return `${titulo('Minhas trocas', 'Acompanhe solicitações, aulas agendadas e histórico de negociações.')}
  <div class="chips" role="tablist" aria-label="Abas de trocas">
    ${abas.map(([k, rot]) => `<button class="chip" role="tab" data-a="aba-troca" data-aba="${k}" aria-selected="${atualAba[0] === k}" aria-pressed="${atualAba[0] === k}">${rot}</button>`).join('')}
  </div>
  ${atualAba[2].length ? `<div class="grid">${atualAba[4] ? atualAba[2].map(cardTrocaRecebidaGrupo).join('') : atualAba[2].map(cardTroca).join('')}</div>` : `<section class="card">${vazio(atualAba[3], ['explorar','Explorar o catálogo'])}</section>`}`;
};

const comApi = (fn, ok) => async d => { try { await fn(d); if (ok) toast(ok); await sincronizar(); } catch (e) { toast(e.message); } };
const campo = (n, rot, extra = '') => `<label>${rot}<input name="${n}" ${extra}></label>`;
Object.assign(ACOES, {
  publicar: () => modal(`<h2>Publicar atividade</h2><form class="stack" id="form-ativ">
    ${campo('titulo', 'Título', 'required maxlength="100"')}
    <label>Imagem de capa (opcional · PNG, JPG ou WebP até 2 MB)<input type="file" name="capa" accept="image/png,image/jpeg,image/webp"></label>
    <label>Categoria (catálogo oficial)<select name="categoria" required>${opcoesCats('')}</select></label>
    <label>Modalidade<select name="modalidade">${opcoesMod('ONLINE')}</select></label>
    ${campo('duracaoHoras', 'Duração em horas (1 a 8) · 1 h = 1 SkillCoin', 'type="number" min="1" max="8" value="1" required')}
    <label>Descrição<textarea name="descricao" required maxlength="1000" rows="3"></textarea></label>
    <label>Atividades a serem realizadas (opcional · 3 etapas práticas)
      <input type="text" name="atividade1" maxlength="200" placeholder="Atividade 1: Ex.: Conceitos iniciais e apresentação">
      <input type="text" name="atividade2" maxlength="200" placeholder="Atividade 2: Ex.: Exercício guiado passo a passo" style="margin-top:6px">
      <input type="text" name="atividade3" maxlength="200" placeholder="Atividade 3: Ex.: Revisão final e dúvidas" style="margin-top:6px">
    </label>
    <fieldset style="border:0;padding:0;margin:0"><legend class="small" style="font-weight:600;margin-bottom:6px">Contato</legend>${renderContatosForm('')}</fieldset>
    <label>Visibilidade
      <select name="visibilidade">
        <option value="PUBLICA" selected>Público</option>
        <option value="PRIVADA">Privado (somente eu)</option>
      </select>
    </label>
    <p class="muted small" style="margin:2px 0 0">É possível alterar as informações depois.</p>
    <div class="row"><button class="btn">Publicar</button><button type="button" class="btn ghost" data-a="fechar">Voltar</button></div></form>`),
  'editar-ativ': d => {
    const a = REAL.ativ.find(x => x.id === +d.id && x.minha);
    if (!a) return toast('Você só pode editar suas próprias atividades.');
    modal(`<h2>Editar atividade</h2><form class="stack" id="form-ativ-edit" data-id="${a.id}">
      ${campo('titulo', 'Título', `required maxlength="100" value="${esc(a.titulo)}"`)}
      <label>Categoria (catálogo oficial)<select name="categoria" required>${opcoesCats(a.categoria)}</select></label>
      <label>Modalidade<select name="modalidade">${opcoesMod(a.modalidade)}</select></label>
      ${campo('duracaoHoras', 'Duração em horas (1 a 8) · 1 h = 1 SkillCoin', `type="number" min="1" max="8" value="${a.duracaoHoras}" required`)}
      <label>Descrição<textarea name="descricao" required maxlength="1000" rows="3">${esc(a.descricao)}</textarea></label>
      <div class="row"><button class="btn">Salvar alterações</button><button type="button" class="btn ghost" data-a="fechar">Voltar</button></div></form>`);
  },
  'exp-mod': d => { filtroExp.mod = d.m; render(); },
  'exp-minhas': () => { filtroExp.somenteMinhas = !filtroExp.somenteMinhas; render(); },
  'filtro-rec': d => { filtroRec.tipo = d.f; render(); },
  'filtro-pes-tipo': d => { filtroPessoas.tipo = d.f; render(); carregarPessoas(); },
  'filtro-pes-cat': d => { filtroPessoas.cat = d.c; render(); carregarPessoas(); },
  'toggle-pes-cats': () => { filtroPessoas.mais = !filtroPessoas.mais; render(); },
  'toggle-exp-cats': () => { filtro.mais = !filtro.mais; render(); },
  'perfil-ativ-prev': () => { const el = document.getElementById('perfil-ativ-track'); if (el) el.scrollBy({ left: -240, behavior: 'smooth' }); },
  'perfil-ativ-next': () => { const el = document.getElementById('perfil-ativ-track'); if (el) el.scrollBy({ left: 240, behavior: 'smooth' }); },
  'filtro-pes-verif': () => { filtroPessoas.verificado = !filtroPessoas.verificado; render(); carregarPessoas(); },
  'excluir-ativ': comApi(d => {
    if (!confirm('Deseja excluir esta atividade? Ela sairá do catálogo, mas o histórico de trocas será preservado.')) return Promise.reject(new Error('Operação cancelada.'));
    return api('DELETE', '/api/atividades/' + d.id).then(() => {
      if (editandoAtivId === +d.id) editandoAtivId = null;
      if (location.hash === `#atividade-${d.id}`) ir('explorar');
    });
  }, 'Atividade excluída.'),
  'pedir-ativ': d => {
    const abrirModal = (podeDireta) => modal(`
  <div class="troca-modal">
    <h2 style="margin-bottom:6px">Como você quer propor esta troca?</h2>
    <p style="margin:0 0 18px;color:#5b6663;font-size:.95rem">
      Use seus SkillCoins ou combine uma troca direta de conhecimentos sem gastar créditos.
    </p>
    <form class="stack" id="form-pedir-ativ" data-id="${d.id}">
      <label class="opcao-troca">
        <input type="radio" name="tipo" value="CREDITOS" checked>
        <div class="opcao-troca-txt">
          <strong>Usar SkillCoins</strong>
          <span>Reserva e desconta os créditos da atividade apenas ao concluir.</span>
        </div>
      </label>

      <label class="opcao-troca ${podeDireta ? '' : 'opcao-troca-disabled'}">
        <input type="radio" name="tipo" value="DIRETA" ${podeDireta ? '' : 'disabled'}>
        <div class="opcao-troca-txt">
          <strong>Troca direta (sem créditos)</strong>
          <span>${podeDireta
            ? 'Vocês têm conexão mútua entre Aprender e Ensinar — ideal mesmo com saldo zerado.'
            : 'Disponível apenas quando há conexão mútua entre o que você ensina/aprende e o outro usuário.'}</span>
        </div>
      </label>

      <div class="row" style="margin-top:18px;gap:10px">
        <button class="btn" style="flex:1">Enviar solicitação</button>
        <button type="button" class="btn ghost" data-a="fechar">Voltar</button>
      </div>
    </form>
  </div>`);
    api('GET', `/api/atividades/${d.id}`)
      .then(ativ => abrirModal(Boolean(ativ && ativ.podeTrocaDireta)))
      .catch(() => abrirModal(false));
  },
  irTrocas: () => ir('trocas'),
  recarregar: () => sincronizar(),
  'aceitar-real': d => {
    const t = (REAL.trocas || []).find(x => String(x.id) === String(d.id));
    const agora = new Date();
    agora.setMinutes(agora.getMinutes() - agora.getTimezoneOffset());
    const minDt = agora.toISOString().slice(0, 16);
    const mod = t ? (t.modalidade === 'ONLINE' ? 'Online' : t.modalidade === 'PRESENCIAL' ? 'Presencial' : '') : '';
    const semCredito = t && (t.tipo === 'SEM_CREDITO' || t.tipo === 'DIRETA');
    const av = t && t.comId ? avatar({ id: t.comId, nome: t.com }) : '';
    const habilidades = t && semCredito && ((t.aprendizOferece && t.aprendizOferece.length) || (t.professorOferece && t.professorOferece.length))
      ? `<div class="muted small" style="margin-top:4px;color:#174c49"><strong>Troca de habilidades:</strong> ${t.aprendizOferece && t.aprendizOferece.length ? `${esc(t.com)} ensina <em>${esc(t.aprendizOferece.join(', '))}</em>` : ''}${(t.aprendizOferece && t.aprendizOferece.length) && (t.professorOferece && t.professorOferece.length) ? ' ↔ ' : ''}${t.professorOferece && t.professorOferece.length ? `Você ensina <em>${esc(t.professorOferece.join(', '))}</em>` : ''}</div>`
      : '';
    const resumo = t ? `<div class="card" style="padding:12px;background:var(--bg-soft, #f7f6f2);border:1px solid var(--border, #e5e2da);gap:6px;display:flex;flex-direction:column">
      <div class="row" style="gap:10px;align-items:center;flex-wrap:nowrap">
        ${av}
        <div class="stack" style="gap:2px">
          <strong>${esc(t.com)}</strong>
          <span class="muted small">${esc(t.titulo)}${mod ? ` · ${mod}` : ''}${t.horas ? ` · ${t.horas} h` : ''}</span>
        </div>
      </div>
      <div><span class="tag ${semCredito ? 'plain' : 'gold'}" style="font-size:.7rem">${semCredito ? 'Sem crédito (troca direta)' : `${t.horas} SkillCoin${t.horas > 1 ? 's' : ''}`}</span></div>
      ${habilidades}
    </div>` : '';
    modal(`<h2>Aceitar solicitação</h2>
    <form class="stack" id="form-aceite" data-id="${d.id}">
      ${resumo}
      ${campo('quando', 'Data e horário da aula', `type="datetime-local" min="${minDt}" required`)}
      ${t && t.horas ? `<div class="muted small" id="aceite-duracao" data-horas="${t.horas}">Duração estimada: ${t.horas} h</div>` : ''}
      <div class="row"><button class="btn">Confirmar</button><button type="button" class="btn ghost" data-a="fechar">Voltar</button></div>
    </form>`);
    const inp = document.querySelector('#form-aceite input[name="quando"]');
    const info = document.getElementById('aceite-duracao');
    if (inp && info) {
      const h = Number(info.dataset.horas) || 0;
      inp.addEventListener('input', () => {
        if (!inp.value) { info.textContent = `Duração estimada: ${h} h`; return; }
        const dt = new Date(inp.value);
        if (Number.isNaN(dt.getTime())) return;
        const fim = new Date(dt.getTime() + h * 3600000);
        const hh = String(fim.getHours()).padStart(2, '0');
        const mm = String(fim.getMinutes()).padStart(2, '0');
        info.textContent = `Duração estimada: ${h} h (término previsto às ${hh}:${mm})`;
      });
    }
  },
  'recusar-real': comApi(d => api('PUT', `/api/trocas/${d.id}/recusar`), 'Solicitação recusada.'),
  'cancelar-real': comApi(d => api('PUT', `/api/trocas/${d.id}/cancelar`), 'Troca cancelada.'),
  'aba-troca': d => { abaTroca = d.aba; render(); },
  'ver-solicitacoes-grupo': d => {
    const rec = REAL.trocas.filter(t => t.status === 'SOLICITADA' && t.papel === 'PROFESSOR');
    const grupo = rec.filter(t => String(t.atividadeId ?? `titulo:${t.titulo}`) === d.grupo);
    if (!grupo.length) return;
    const base = grupo[0];
    const itens = grupo.map(t => {
      const linkPerfil = t.comId ? `<a class="btn ghost sm" href="#perfil-${t.comId}" data-a="fechar">Ver perfil</a>` : '';
      const av = t.comId ? avatar({ id: t.comId, nome: t.com }) : '';
      return `<li style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:12px 0;border-bottom:1px solid var(--border, #e5e2da)">
        <div class="stack" style="gap:6px;flex:1;min-width:220px">
          <div class="row" style="gap:10px;align-items:center;flex-wrap:nowrap">
            ${av}
            <strong>${esc(t.com)}</strong>
          </div>
          <div class="stack" style="gap:4px">
            <div><span class="tag ${t.tipo === 'SEM_CREDITO' ? 'plain' : 'gold'}" style="font-size:.7rem">${t.tipo === 'SEM_CREDITO' ? 'Sem crédito (troca direta)' : `${t.horas} SkillCoin${t.horas > 1 ? 's' : ''}`}</span></div>
            <div class="muted small">Solicitada em: ${fmtData(t.criadoEm)}${t.dataHora ? ` · Aula: ${fmtData(t.dataHora)}` : ''}</div>
            ${t.tipo === 'SEM_CREDITO' && ((t.aprendizOferece && t.aprendizOferece.length) || (t.professorOferece && t.professorOferece.length))
              ? `<div class="muted small" style="margin-top:4px;color:#174c49">
                  <strong>Troca de habilidades:</strong>
                  ${t.aprendizOferece && t.aprendizOferece.length ? `${esc(t.com)} ensina <em>${esc(t.aprendizOferece.join(', '))}</em>` : ''}
                  ${(t.aprendizOferece && t.aprendizOferece.length) && (t.professorOferece && t.professorOferece.length) ? ' ↔ ' : ''}
                  ${t.professorOferece && t.professorOferece.length ? `Você ensina <em>${esc(t.professorOferece.join(', '))}</em>` : ''}
                </div>`
              : ''}
          </div>
        </div>
        <div class="row" style="gap:6px;flex-wrap:wrap">
          ${linkPerfil}
          <button class="btn sm" data-a="aceitar-real" data-id="${t.id}">Aceitar</button>
          <button class="btn ghost sm" data-a="recusar-real" data-id="${t.id}">Recusar</button>
        </div>
      </li>`;
    }).join('');
    modal(`<h2>Solicitações para ${esc(base.titulo)}</h2>
      <p class="muted small" style="margin-top:0">${grupo.length} ${grupo.length === 1 ? 'solicitação recebida' : 'solicitações recebidas'}</p>
      <ul style="list-style:none;margin:0;padding:0">${itens}</ul>
      <div class="row" style="margin-top:16px"><button type="button" class="btn ghost" data-a="fechar">Voltar</button></div>`);
  },
  'concluir-real': comApi(d => {
    const tr = REAL.trocas.find(x => x.id === +d.id);
    const msg = tr && tr.tipo === 'SEM_CREDITO'
      ? 'Confirmar que esta aula foi realizada? Como é uma troca sem crédito, nenhum SkillCoin será transferido.'
      : 'Confirmar que esta aula foi realizada? Os SkillCoins só são transferidos quando ambos os lados confirmam.';
    if (!confirm(msg)) return Promise.reject(new Error('Operação cancelada.'));
    return api('PUT', `/api/trocas/${d.id}/concluir`);
  }, 'Conclusão confirmada.'),
  'avaliar-real': d => {
    const tr = REAL.trocas.find(x => x.id === +d.id);
    if (tr && tr.jaAvaliada) return toast('Você já avaliou esta troca.');
    modal(`<h2>Avaliar troca</h2><form class="stack" id="form-aval" data-id="${d.id}">
    <label>Nota<select name="nota">${[5, 4, 3, 2, 1].map(n => `<option>${n}</option>`).join('')}</select></label>
    <label>Comentário (opcional)<textarea name="comentario" maxlength="300" rows="3"></textarea></label>
    <div class="row"><button class="btn">Enviar avaliação</button><button type="button" class="btn ghost" data-a="fechar">Voltar</button></div></form>`);
  }
});
const FORMS = {
  'form-ativ': async (fd) => {
    const criada = await api('POST', '/api/atividades', {
      titulo: fd.get('titulo'),
      descricao: fd.get('descricao'),
      categoria: fd.get('categoria'),
      modalidade: fd.get('modalidade'),
      duracaoHoras: +fd.get('duracaoHoras'),
      contato: coletarContatos(e.target),
      atividade1: fd.get('atividade1') || null,
      atividade2: fd.get('atividade2') || null,
      atividade3: fd.get('atividade3') || null,
      visibilidade: fd.get('visibilidade') || 'PUBLICA'
    });
    const file = fd.get('capa');
    if (file && file.size > 0) {
      if (!file.type.startsWith('image/') || file.size > 2e6) {
        toast('Atividade publicada! Porém a capa deve ser PNG, JPG ou WebP até 2 MB.');
      } else {
        const fCapa = new FormData();
        fCapa.append('capa', file);
        const r = await fetch(`/api/atividades/${criada.id}/capa`, {
          method: 'PUT',
          headers: { Authorization: 'Bearer ' + lerToken() },
          body: fCapa
        });
        if (!r.ok) toast('Atividade publicada, mas não foi possível salvar a capa.');
      }
    }
    return criada;
  },
  'form-ativ-edit': (fd, f) => api('PUT', `/api/atividades/${f.dataset.id}`, {titulo:fd.get('titulo'), descricao:fd.get('descricao'), categoria:fd.get('categoria'), modalidade:fd.get('modalidade'), duracaoHoras:+fd.get('duracaoHoras')}),
  'form-aceite': (fd, f) => api('PUT', `/api/trocas/${f.dataset.id}/aceitar`, {dataHora:new Date(fd.get('quando')).toISOString()}),
  'form-aval': (fd, f) => api('POST', `/api/trocas/${f.dataset.id}/avaliacao`, {nota:+fd.get('nota'), comentario:fd.get('comentario') || null}),
  'form-pedir-ativ': (fd, f) => {
    const tipo = fd.get('tipo') || 'CREDITOS';
    return api('POST', '/api/trocas', {
      atividadeId: +f.dataset.id,
      tipo,
      semCredito: tipo === 'DIRETA'
    }).then(() => {
      abaTroca = 'enviadas';
      ACOES.irTrocas();
    });
  },
};
document.addEventListener('submit', async e => {
  const f = e.target, acao = FORMS[f.id];
  if (!acao) return;
  e.preventDefault();
  try { await acao(new FormData(f), f); fecharModal(); toast('Salvo com sucesso.'); await sincronizar(); } catch (er) { toast(er.message); }
});

/* ---------- SkillVerify (qualificações e análise do administrador) ---------- */
const SITUACAO = {DECLARADO:['Declarado', 'plain'], PENDENTE:['Em análise', 'gold'], VERIFICADO:['Certificado verificado', ''], REJEITADO:['Rejeitado', 'coral'], VENCIDO:['Vencido', 'coral']};
const dataISO = d => d ? d.split('-').reverse().join('/') : '';
const bq = (a, id, txt, cls = '') => `<button class="btn ${cls} sm" data-a="${a}" data-id="${id}">${txt}</button>`;
const linhaQual = (q, admin) => {
  const [rot, cls] = SITUACAO[q.situacao] || [q.situacao, 'plain'];
  const motivoHtml = q.motivo ? `<div class="small" style="color:var(--coral,#d9534f);margin-top:4px"><strong>Motivo da rejeição:</strong> ${esc(q.motivo)}</div>` : '';
  return `<li><div><div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><strong>${esc(q.titulo)}</strong><span class="tag ${cls}">${rot}</span></div>
    <div class="muted small">${admin ? esc(q.usuarioNome) + ' · ' : ''}${esc(q.instituicao)}${q.validade ? ' · válido até ' + dataISO(q.validade) : ''}</div>${motivoHtml}</div>
    <div class="row" style="gap:6px;flex-wrap:wrap">${q.temArquivo ? bq('baixar-cert', q.id, 'Ver documento', 'ghost') : ''}${admin ? bq('aprovar-cert', q.id, 'Aprovar') + bq('rejeitar-cert', q.id, 'Rejeitar', 'ghost') : bq('excluir-cert', q.id, 'Excluir', 'ghost')}</div></li>`;
};
PAGINAS.skillverify = () => {
  const qs = REAL.quals || [];
  const pend = qs.filter(q => q.situacao === 'PENDENTE').length;
  const verif = qs.filter(q => q.situacao === 'VERIFICADO').length;
  const rejVenc = qs.filter(q => q.situacao === 'REJEITADO' || q.situacao === 'VENCIDO').length;
  return `${titulo('HabiliaVerify', 'Cadastre suas qualificações e envie comprovantes. Documentos aprovados aparecem como verificados no seu perfil.')}
  <div class="grid">
    <div class="card"><div class="muted small">Em análise</div><div class="big num">${pend}</div></div>
    <div class="card"><div class="muted small">Verificadas</div><div class="big num pos">${verif}</div></div>
    <div class="card"><div class="muted small">Rejeitadas ou vencidas</div><div class="big num neg">${rejVenc}</div></div>
  </div>
  <div class="cols"><section class="card stack"><h2>Cadastrar qualificação</h2>
    <form class="stack" id="form-cert">
      ${campo('titulo', 'Habilidade ou curso', 'required maxlength="100"')}
      ${campo('instituicao', 'Instituição', 'required maxlength="100"')}
      ${campo('validade', 'Validade do certificado (opcional)', 'type="date"')}
      ${campo('certificado', 'Certificado (PDF, PNG ou JPG, até 5 MB)', 'type="file" accept=".pdf,.png,.jpg,.jpeg" required')}
      <p class="muted small">Selecione um arquivo para enviar para verificação. O documento é privado: só você e os administradores acessam.</p>
      <button class="btn">Enviar para verificação</button></form></section>
    <section class="card stack"><h2>Minhas qualificações (${qs.length})</h2>${qs.length ? `<ul class="list">${qs.map(q => linhaQual(q, false)).join('')}</ul>` : vazio('Nenhuma qualificação cadastrada ainda.')}</section></div>`;
};
async function baixar(id) {
  const r = await fetch('/api/habiliaverify/' + id + '/arquivo', {headers:{Authorization:'Bearer ' + lerToken()}});
  if (!r.ok) return toast('Documento não encontrado.');
  const a = document.createElement('a'); a.href = URL.createObjectURL(await r.blob()); a.download = 'certificado-' + id; a.click();
}
Object.assign(ACOES, {
  'baixar-cert': d => baixar(d.id).catch(e => toast(e.message)),
  'excluir-cert': comApi(d => api('DELETE', '/api/habiliaverify/' + d.id), 'Qualificação removida.'),
  'aprovar-cert': comApi(d => api('PUT', `/api/habiliaverify/${d.id}/analise`, {aprovar:true}), 'Certificado aprovado.'),
  'rejeitar-cert': d => modal(`<h2>Rejeitar documento</h2><form class="stack" id="form-rejeita" data-id="${d.id}">${campo('motivo', 'Motivo da rejeição', 'required maxlength="200"')}
    <div class="row"><button class="btn">Rejeitar</button><button type="button" class="btn ghost" data-a="fechar">Voltar</button></div></form>`)
});
Object.assign(FORMS, {
  'form-cert': async fd => {
    const arq = fd.get('certificado');
    if (!arq || !arq.size) { toast('Selecione um documento (PDF, PNG ou JPG) para enviar para verificação.'); return; }
    if (!fd.get('certificado')?.size) fd.delete('certificado');
    if (!fd.get('validade')) fd.delete('validade');
    const r = await fetch('/api/habiliaverify', {method:'POST', headers:{Authorization:'Bearer ' + lerToken()}, body:fd});
    if (!r.ok) {
      const err = await r.json().catch(() => ({}));
      const det = err.errors ? Object.values(err.errors).flat().join(' ') : '';
      throw new Error(err.mensagem || det || err.title || 'Confira os dados informados.');
    }
  },
  'form-rejeita': (fd, f) => api('PUT', `/api/habiliaverify/${f.dataset.id}/analise`, {aprovar:false, motivo:fd.get('motivo')})
});

/* ---------- Painel administrativo (área separada do perfil comum) ---------- */
const ADMIN_NAV = [['admin','grid','Visão geral'], ['admin-usuarios','users','Usuários'], ['admin-qualificacoes','shield','Verificação de qualificações'],
  ['admin-habilidades','layers','Gerenciar habilidades'], ['admin-trocas','pulse','Monitoramento de trocas'],
  ['admin-economia','wallet','Economia SkillCoins'], ['admin-auditoria','gear','Auditoria e Relatórios']];
const embreve = (t, sub) => () => `${titulo(t, sub)}<section class="stack">${vazio('Esta seção será disponibilizada na próxima etapa.')}</section>`;
const ADMIN_PAGINAS = {
  admin: () => visaoGeral(),
  'admin-usuarios': () => paginaAdminUsuarios(),
  // Reaproveita a análise que já existia (aprovar e rejeitar documentos); a tela completa fica para a próxima etapa
  'admin-qualificacoes': () => paginaAdminQualificacoes(),
  'admin-habilidades': () => paginaAdminHabilidades(),
  'admin-trocas': () => paginaAdminTrocas(),
  'admin-economia': () => paginaAdminEconomia(),
  'admin-auditoria': () => paginaAdminAuditoria()
};
/* ---------- Visão geral: indicadores, gráficos e atividades (dados reais da API) ---------- */
Object.assign(REAL, {visao: null, cresc: null, periodo: '30d', visaoErro: false});
const fusoMin = () => -new Date().getTimezoneOffset();   // minutos a leste de UTC, para agrupar por dia local
const num = n => Number(n).toLocaleString('pt-BR');
const saudacao = () => { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; };
const dia = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const PERIODOS = [['7d', '7 dias'], ['30d', '30 dias'], ['6m', '6 meses']];
const subCresc = c => `Novos cadastros por ${c.agrupamento === 'mes' ? 'mês' : 'dia'}`;
const PERIODO_TXT = {'7d': 'nos últimos 7 dias', '30d': 'nos últimos 30 dias', '6m': 'nos últimos 6 meses'};

function quando(iso) {
  const d = new Date(iso), min = Math.floor((Date.now() - d) / 60000);
  if (min < 1) return 'agora';
  if (min < 60) return `há ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `há ${h} h`;
  const dias = Math.floor(h / 24);
  return dias === 1 ? 'ontem' : dias < 7 ? `há ${dias} dias` : d.toLocaleDateString('pt-BR');
}

const kpi = (rotulo, valor, nota, icone, href) => {
  const corpo = `<span class="kpi-top">${rotulo}<span class="kpi-i">${icon(icone)}</span></span><strong>${num(valor)}</strong><small>${nota}</small>`;
  return href ? `<a class="kpi" href="#${href}">${corpo}</a>` : `<div class="kpi">${corpo}</div>`;
};

// Maior valor "redondo" (1, 2, 3, 5 × 10^k) que dá 4 divisões inteiras no eixo
const maxEixo = m => { if (m <= 4) return 4; const p = 10 ** Math.floor(Math.log10(m / 4)); return [1, 2, 3, 5, 10].find(f => f * p * 4 >= m) * p * 4; };

function graficoCresc(c, largura = 560) {
  const resumo = `<p class="ov-total"><strong>${num(c.total)}</strong> ${c.total === 1 ? 'novo cadastro' : 'novos cadastros'} <span class="muted">${PERIODO_TXT[c.periodo]}</span></p>`;
  if (!c.total) return resumo + `<p class="ov-vazio">Nenhum cadastro neste período.</p>`;
  const n = c.pontos.length, mensal = c.agrupamento === 'mes';
  const W = Math.max(260, largura), H = Math.round(Math.min(260, Math.max(190, W * .5))), L = 30, R = 12, T = 14, B = 28, pw = W - L - R, ph = H - T - B;
  const ymax = maxEixo(Math.max(...c.pontos.map(p => p.total)));
  const X = i => L + (n === 1 ? pw / 2 : i * pw / (n - 1)), Y = v => T + ph * (1 - v / ymax);
  const f = v => v.toFixed(1);
  const pts = c.pontos.map((p, i) => [X(i), Y(p.total)]);
  let linha = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 1; i < n; i++) { const m = (pts[i - 1][0] + pts[i][0]) / 2; linha += `C${f(m)},${f(pts[i - 1][1])} ${f(m)},${f(pts[i][1])} ${f(pts[i][0])},${f(pts[i][1])}`; }
  const area = `${linha}L${f(pts[n - 1][0])},${T + ph}L${f(pts[0][0])},${T + ph}Z`;
  const grade = [0, 1, 2, 3, 4].map(i => { const v = ymax / 4 * i, y = f(Y(v)); return `<line class="gl" x1="${L}" x2="${W - R}" y1="${y}" y2="${y}"/><text class="eixo" x="${L - 8}" y="${f(Y(v) + 4)}" text-anchor="end">${v}</text>`; }).join('');
  const rotX = c.pontos.map((p, i) => {
    if (!(mensal || n <= 7 || (n - 1 - i) % (W < 420 ? 7 : 5) === 0)) return '';
    const d = dia(p.inicio), t = mensal ? d.toLocaleDateString('pt-BR', {month: 'short'}).replace('.', '') : d.toLocaleDateString('pt-BR', {day: '2-digit', month: '2-digit'});
    return `<text class="eixo" x="${f(X(i))}" y="${H - 6}" text-anchor="middle">${t}</text>`;
  }).join('');
  const larg = n === 1 ? pw : pw / (n - 1);
  const marcas = c.pontos.map((p, i) => {
    const d = dia(p.inicio), x = X(i), y = Y(p.total);
    const rot = mensal ? d.toLocaleDateString('pt-BR', {month: 'long', year: 'numeric'}) : d.toLocaleDateString('pt-BR', {weekday: 'short', day: '2-digit', month: '2-digit'});
    return `<g class="pt"><circle class="dot" cx="${f(x)}" cy="${f(y)}" r="3.6"/><rect class="hit" x="${f(Math.max(L, x - larg / 2))}" y="${T}" width="${f(larg)}" height="${ph}" data-x="${f(x / W * 100)}" data-y="${f(y / H * 100)}" data-v="${p.total} ${p.total === 1 ? 'novo cadastro' : 'novos cadastros'}" data-t="${esc(rot)}"/></g>`;
  }).join('');
  const tabela = c.pontos.map(p => `<tr><td>${esc(p.inicio)}</td><td>${p.total}</td></tr>`).join('');
  return `${resumo}<div class="chart${n <= 7 || mensal ? ' dots' : ''}">
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de linha: ${c.total} novos cadastros ${PERIODO_TXT[c.periodo]}">
      <defs><linearGradient id="g-cresc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--brand);stop-opacity:.20"/><stop offset="1" style="stop-color:var(--brand);stop-opacity:0"/></linearGradient></defs>
      ${grade}${rotX}<path d="${area}" fill="url(#g-cresc)"/><path class="linha" d="${linha}"/>${marcas}
    </svg><div class="tip" hidden></div>
    <table class="ov-sr"><caption>Novos cadastros ${PERIODO_TXT[c.periodo]}</caption><thead><tr><th>Início</th><th>Cadastros</th></tr></thead><tbody>${tabela}</tbody></table></div>`;
}

function desenharCresc() {
  const el = $('#grafico-cresc');
  if (el && REAL.cresc) el.innerHTML = graficoCresc(REAL.cresc, Math.round(el.clientWidth));
}
let tRedim;
window.addEventListener('resize', () => { clearTimeout(tRedim); tRedim = setTimeout(() => { if (rota() === 'admin' && st.logado && ehAdmin()) desenharCresc(); }, 150); });

function graficoTrocas(s) {
  const itens = [['Pendentes', s.pendentes || 0, 'pend'], ['Em andamento', s.emAndamento || 0, 'and'], ['Concluídas', s.concluidas || 0, 'conc'], ['Encerradas', s.encerradas || 0, 'enc', 'recusadas ou canceladas']];
  const total = itens.reduce((a, i) => a + i[1], 0);
  const R = 56, C = 2 * Math.PI * R, vis = itens.filter(i => i[1] > 0), folga = vis.length > 1 ? 3 : 0;
  let acum = 0;
  const arcos = total
    ? vis.map(([r, v, k]) => { const len = v / total * C, a = `<circle class="arco ${k}" cx="80" cy="80" r="${R}" stroke-dasharray="${Math.max(len - folga, .01).toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-acum).toFixed(2)}"><title>${r}: ${v}</title></circle>`; acum += len; return a; }).join('')
    : `<circle cx="80" cy="80" r="${R}" fill="none" stroke="#e4ebe9" stroke-width="18"><title>Nenhuma troca registrada</title></circle>`;
  const legenda = itens.map(([r, v, k, nota]) => `<li><i class="pt-${k}"></i><span>${r}${nota ? `<small class="muted">${nota}</small>` : ''}</span><b>${num(v)}</b><em>${total ? Math.round(v / total * 100) : 0}%</em></li>`).join('');
  return `<div class="donut"><svg viewBox="0 0 160 160" role="img" aria-label="Distribuição de ${total} trocas: ${itens.map(i => `${i[1]} ${i[0].toLowerCase()}`).join(', ')}">
    <g transform="rotate(-90 80 80)">${arcos}</g><text class="dn" x="80" y="82" text-anchor="middle">${num(total)}</text><text class="dr" x="80" y="100" text-anchor="middle">${total === 1 ? 'troca' : 'trocas'}</text></svg>
    <ul class="legenda">${legenda}</ul></div>`;
}

const ATIVIDADES = {
  USUARIO_CADASTRADO: ['user', '', a => `<b>${esc(a.usuario)}</b> entrou na plataforma`],
  QUALIFICACAO_ENVIADA: ['shield', '', a => `<b>${esc(a.usuario)}</b> enviou a qualificação <b>${esc(a.detalhe)}</b> para análise`],
  QUALIFICACAO_APROVADA: ['check', 'ok', a => `Qualificação <b>${esc(a.detalhe)}</b> de ${esc(a.usuario)} foi aprovada`],
  QUALIFICACAO_REJEITADA: ['close', 'no', a => `Qualificação <b>${esc(a.detalhe)}</b> de ${esc(a.usuario)} foi reprovada`],
  TROCA_INICIADA: ['swap', '', a => `<b>${esc(a.usuario)}</b> solicitou <b>${esc(a.detalhe)}</b> a ${esc(a.outro)}`],
  TROCA_CONCLUIDA: ['swap', 'ok', a => `Troca <b>${esc(a.detalhe)}</b> concluída entre ${esc(a.usuario)} e ${esc(a.outro)}`]
};

function visaoGeral() {
  const cab = titulo('Visão geral', `${saudacao()}, ${esc(primeiroNome())}. Veja como a plataforma está hoje.`);
  if (REAL.visaoErro) return cab + `<div class="ov"><p class="ov-vazio" role="alert">Não foi possível carregar os dados da plataforma. <button class="link" data-a="recarregar-visao">Tentar novamente</button></p></div>`;
  const v = REAL.visao, c = REAL.cresc;
  if (!v || !c) return cab + `<p class="muted ov-carregando" role="status">Carregando indicadores…</p>`;
  const i = v.indicadores, atv = v.atividades;
  return cab + `<div class="ov">
    <div class="kpis">
      ${kpi('Usuários cadastrados', i.usuarios, i.novosUsuarios7Dias ? `+${num(i.novosUsuarios7Dias)} nos últimos 7 dias` : 'Nenhum novo nos últimos 7 dias', 'users')}
      ${kpi('Qualificações pendentes', i.qualificacoesPendentes, i.qualificacoesPendentes ? 'Aguardando análise' : 'Nenhuma pendência', 'shield', 'admin-qualificacoes')}
      ${kpi('Trocas concluídas', i.trocasConcluidas, i.trocasTotal ? `de ${num(i.trocasTotal)} ${i.trocasTotal === 1 ? 'troca registrada' : 'trocas registradas'}` : 'Nenhuma troca registrada', 'swap')}
      ${kpi('Habilidades cadastradas', i.habilidades, i.registrosHabilidades ? `${num(i.registrosHabilidades)} ${i.registrosHabilidades === 1 ? 'registro' : 'registros'} nos perfis` : 'Nenhuma cadastrada', 'layers')}
    </div>
    <div class="graficos">
      <article class="card painel"><div class="painel-h"><div><h2>Crescimento de usuários</h2><p class="muted small" id="sub-cresc">${subCresc(c)}</p></div>
        <div class="chips" role="group" aria-label="Período">${PERIODOS.map(p => `<button class="chip" data-a="periodo-cresc" data-p="${p[0]}" aria-pressed="${REAL.periodo === p[0]}">${p[1]}</button>`).join('')}</div></div>
        <div id="grafico-cresc">${graficoCresc(c)}</div></article>
      <article class="card painel"><div class="painel-h"><div><h2>Situação das trocas</h2><p class="muted small">Todas as negociações da plataforma</p></div></div>${graficoTrocas(v.situacaoTrocas)}</article>
    </div>
    <article class="card painel"><div class="painel-h"><h2>Atividades recentes</h2></div>
      ${atv.length ? `<ul class="atividades">${atv.map(a => { const [ic, tom, txt] = ATIVIDADES[a.tipo] || ['user', '', x => esc(x.usuario)];
        return `<li><span class="at-i ${tom}">${icon(ic)}</span><span class="at-t">${txt(a)}</span><time datetime="${esc(a.data)}" title="${esc(new Date(a.data).toLocaleString('pt-BR'))}">${quando(a.data)}</time></li>`; }).join('')}</ul>`
      : `<p class="ov-vazio">Nenhuma atividade registrada ainda.</p>`}</article>
  </div>`;
}

Object.assign(ACOES, {
  async 'periodo-cresc'(d) {
    REAL.periodo = d.p;
    document.querySelectorAll('[data-a="periodo-cresc"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.p === d.p)));
    try { const r = await api('GET', `/api/admin/visao-geral/crescimento?periodo=${d.p}&fuso=${fusoMin()}`); if (REAL.periodo !== d.p) return; REAL.cresc = r; }
    catch (e) { toast(e.message); return; }
    desenharCresc(); $('#sub-cresc').textContent = subCresc(REAL.cresc);
  },
  'recarregar-visao'() { sincronizar(); }
});
document.addEventListener('pointerover', e => {   // dica ao passar o mouse ou tocar nos pontos do gráfico
  const h = e.target.closest?.('.chart .hit');
  document.querySelectorAll('.chart .tip').forEach(t => { if (!h || !t.parentNode.contains(h)) t.hidden = true; });
  if (!h) return;
  const tip = h.closest('.chart').querySelector('.tip'), x = Number(h.dataset.x);
  tip.innerHTML = `<b>${h.dataset.v}</b><span>${h.dataset.t}</span>`;
  tip.style.left = h.dataset.x + '%'; tip.style.top = h.dataset.y + '%';
  tip.style.transform = `translate(${x < 18 ? '-12%' : x > 82 ? '-88%' : '-50%'}, calc(-100% - 12px))`;
  tip.hidden = false;
});

function renderAdmin(r) {
  $('#app').innerHTML = `<div class="shell admin" id="shell"><div class="top">${logo}<button data-a="menu" aria-label="Abrir menu">${icon('menu')}</button></div>
    <div class="scrim" data-a="menu"></div>
    <nav class="side" aria-label="Menu administrativo">${logo}<span class="papel">Administração</span>${ADMIN_NAV.map(n => `<a href="#${n[0]}" ${r === n[0] ? 'aria-current="page"' : ''}>${icon(n[1])}${n[2]}</a>`).join('')}<span class="sep"></span><button data-a="sair">${icon('out')}Sair</button></nav>
    <main class="main">${ADMIN_PAGINAS[r]()}</main></div>`;
  if (r === 'admin') desenharCresc();   // redesenha com a largura real, para os textos do gráfico ficarem legíveis
}

/* ---------- seletor de habilidades por categoria (campos "Quero ensinar" e "Quero aprender") ---------- */
// Cada campo tem a sua própria lista: uma escolha em um campo nunca altera o outro
const SEL = {ensina:{lista:new Set(), titulo:'Habilidades que você quer ensinar'}, aprende:{lista:new Set(), titulo:'Habilidades que você quer aprender'}};
const limparSelecoes = () => Object.values(SEL).forEach(s => s.lista.clear());
function carregarSelecoes() {   // perfil salvo -> listas do seletor (edição posterior)
  SEL.ensina.lista = new Set(st.user.ensina.map(e => e[0]));
  SEL.aprende.lista = new Set(st.user.aprende);
}
/* Catálogo oficial (banco). O nome é único no catálogo, então serve de chave para achar o id da habilidade. */
const IDS = new Map();
let CATALOGO = null;
async function carregarCatalogo(atualizar = false) {
  if (CATALOGO && !atualizar) return CATALOGO;
  const r = await fetch('/api/categorias');
  const d = r.ok ? await r.json() : null;
  if (!Array.isArray(d) || !d.length) throw new Error(r.ok ? 'O catálogo de habilidades ainda não está disponível.' : 'Não foi possível carregar as habilidades. Verifique a conexão e tente novamente.');
  CATALOGO = d;
  d.forEach(c => c.habilidades.forEach(h => IDS.set(h.nome, h.id)));
  return d;
}
/* nomes escolhidos -> ids do catálogo; null se alguma escolha não existir mais no catálogo */
const idsDe = nomes => { const ids = nomes.map(n => IDS.get(n)); return ids.some(i => i === undefined) ? null : ids; };
const etiquetas = (itens, rm) => itens.length
  ? itens.map(h => `<span class="etiqueta">${esc(h)}<button type="button" ${rm} data-h="${esc(h)}" aria-label="Remover ${esc(h)}">×</button></span>`).join('')
  : '<span class="muted small">Nenhuma habilidade selecionada.</span>';
function marcasCampo(c) {
  const itens = [...SEL[c].lista];
  return `<div class="tags">${etiquetas(itens, `data-a="rm-sel" data-c="${c}"`)}</div>${itens.map(h => `<input type="hidden" name="${c}" value="${esc(h)}">`).join('')}
    <button type="button" class="btn ghost sm" data-a="abrir-sel" data-c="${c}">${itens.length ? 'Alterar seleção' : 'Selecionar habilidades'}</button>`;
}
const campoSel = c => `<div class="selecao" id="campo-${c}">${marcasCampo(c)}</div>`;
const atualizarCampo = c => { const el = $('#campo-' + c); if (el) el.innerHTML = marcasCampo(c); };

async function abrirSeletor(c) {
  const campo = SEL[c];
  modal(`<div class="seletor"><h2>${campo.titulo}</h2><div class="search">${icon('search')}<input type="text" placeholder="Pesquisar habilidade" disabled></div><p class="muted">Carregando habilidades…</p></div>`);
  let cats;
  try { cats = await carregarCatalogo(true); }
  catch (e) {
    const falha = $('#modal .seletor');
    if (falha) falha.innerHTML = `<h2>${campo.titulo}</h2><p class="error" role="alert">${esc(e.message || 'Não foi possível carregar as habilidades.')}</p>
      <div class="row"><button type="button" class="btn" data-a="abrir-sel" data-c="${c}">Tentar novamente</button><button type="button" class="btn ghost" data-a="fechar">Fechar</button></div>`;
    return;
  }
  const raiz = $('#modal .seletor');
  if (!raiz) return;
  const tmp = new Set(campo.lista);
  let atual = null, q = '';
  raiz.innerHTML = `<h2>${campo.titulo}</h2>
    <p class="muted small">Pesquise pelo nome ou escolha uma categoria. Você pode marcar várias habilidades.</p>
    <div class="search">${icon('search')}<input type="text" id="sel-busca" placeholder="Pesquisar habilidade por nome" autocomplete="off" aria-label="Pesquisar habilidade"></div>
    <div class="sel-corpo"><nav class="sel-cats" aria-label="Categorias">${cats.map(c => `<button type="button" class="sel-cat" data-c="${c.id}"><span>${esc(c.nome)}</span><span class="n" hidden></span></button>`).join('')}</nav><div class="sel-habs" id="sel-habs"></div></div>
    <div class="sel-marcadas"><div class="muted small" id="sel-cont"></div><div class="tags" id="sel-tags"></div></div>
    <div class="row between"><button type="button" class="btn ghost" id="sel-cancelar">Cancelar</button><button type="button" class="btn" id="sel-ok">Confirmar seleção</button></div>`;
  const $$ = id => raiz.querySelector('#' + id);
  const opcao = h => `<label class="check"><input type="checkbox" data-h="${esc(h.nome)}" ${tmp.has(h.nome) ? 'checked' : ''}>${esc(h.nome)}</label>`;
  const grupo = (c, hs) => `<section><h3>${esc(c.nome)}</h3><div class="chips">${hs.map(opcao).join('')}</div></section>`;
  const pintarCats = () => raiz.querySelectorAll('.sel-cat').forEach(b => {
    const c = cats.find(x => String(x.id) === b.dataset.c), n = c.habilidades.filter(h => tmp.has(h.nome)).length, bolha = b.lastChild;
    bolha.textContent = n; bolha.hidden = !n;
    b.toggleAttribute('aria-current', !q && atual === c.id);
  });
  const pintarHabs = () => {
    if (q) {
      const termo = semAcento(q), gs = cats.map(c => [c, c.habilidades.filter(h => semAcento(h.nome).includes(termo))]).filter(g => g[1].length);
      $$('sel-habs').innerHTML = gs.length ? gs.map(g => grupo(g[0], g[1])).join('') : vazio('Nenhuma habilidade encontrada para essa pesquisa.');
    } else {
      const c = cats.find(x => x.id === atual);
      $$('sel-habs').innerHTML = c ? grupo(c, c.habilidades) : vazio('Escolha uma categoria ao lado ou pesquise uma habilidade pelo nome.');
    }
  };
  const pintarMarcadas = () => {
    $$('sel-tags').innerHTML = etiquetas([...tmp], 'data-rm="1"');
    $$('sel-cont').textContent = tmp.size === 1 ? '1 habilidade selecionada' : `${tmp.size} habilidades selecionadas`;
    pintarCats();
  };
  raiz.addEventListener('click', e => {
    const cat = e.target.closest('.sel-cat'), x = e.target.closest('[data-rm]');
    if (cat) { atual = +cat.dataset.c; q = ''; $$('sel-busca').value = ''; pintarCats(); pintarHabs(); }
    else if (x) { tmp.delete(x.dataset.h); pintarMarcadas(); pintarHabs(); }
    else if (e.target.id === 'sel-cancelar') fecharModal();
    else if (e.target.id === 'sel-ok') { campo.lista = new Set(tmp); atualizarCampo(c); fecharModal(); }
  });
  raiz.addEventListener('change', e => {
    const h = e.target.dataset.h;
    if (h === undefined) return;
    e.target.checked ? tmp.add(h) : tmp.delete(h);
    pintarMarcadas();
  });
  $$('sel-busca').addEventListener('input', e => { q = e.target.value.trim(); pintarCats(); pintarHabs(); });
  pintarHabs(); pintarMarcadas();
  $$('sel-busca').focus();
}
Object.assign(ACOES, {
  'abrir-sel': d => abrirSeletor(d.c),
  'rm-sel': d => { SEL[d.c].lista.delete(d.h); atualizarCampo(d.c); }
});

document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (b) ACOES[b.dataset.a](b.dataset);
  else if (e.target.id === 'modal') fecharModal();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { fecharModal(); $('#shell')?.classList.remove('open'); } });
document.addEventListener('input', e => {
  if (e.target.id === 'busca-pessoas') {
    filtroPessoas.q = e.target.value;
    clearTimeout(PESSOAS_DIR.timer);
    PESSOAS_DIR.timer = setTimeout(carregarPessoas, 220);
  } if (e.target.id === 'busca') { filtro.q = e.target.value; $('#resultados').innerHTML = resultados(); } });
document.addEventListener('change', e => {
  if (e.target.id === 'tema') {
    st.tema = e.target.value;
    aplicarTema();
    atualizar();
    if (lerToken()) api('PUT', '/api/perfil/preferencias', { tema: st.tema, notifEmail: !!st.notif.email, notifLembrete: !!st.notif.lembrete }).catch(() => {});
  }
  if (e.target.dataset.n) {
    st.notif[e.target.dataset.n] = e.target.checked;
    salvar();
    if (lerToken()) api('PUT', '/api/perfil/preferencias', { tema: st.tema || '', notifEmail: !!st.notif.email, notifLembrete: !!st.notif.lembrete }).catch(() => {});
  }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, fd = new FormData(f);
  const erro = m => { const p = f.querySelector('#erro'); p.textContent = m; p.hidden = false; };
  if (f.id === 'form-login') {
    const erroLogin = m => {
      if (m && m.toLowerCase().includes('conta está suspensa')) {
        const p = f.querySelector('#erro'); if (p) p.hidden = true;
        const match = m.match(/Motivo:\s*(.+)$/i);
        const motivo = match ? match[1].trim() : '';
        modal(`<h2>Conta suspensa</h2>
          <p class="muted">Não foi possível entrar porque sua conta foi suspensa pela administração.</p>
          ${motivo ? `<div class="card" style="border-left:3px solid var(--coral,#d9534f)"><strong>Motivo:</strong> ${esc(motivo)}</div>` : ''}
          <p class="muted small">Se você acredita que houve um engano, entre em contato com a administração da plataforma.</p>
          <div class="card stack" style="gap:6px;padding:12px 14px">
            <div class="small"><strong>E-mail:</strong> <a class="link" href="mailto:${esc(CONTATO.email)}">${esc(CONTATO.email)}</a></div>
            <div class="small"><strong>Telefone:</strong> <a class="link" href="tel:${CONTATO.telefone.replace(/[^0-9+]/g, '')}">${esc(CONTATO.telefone)}</a></div>
          </div>
          <div class="row"><button type="button" class="btn" data-a="fechar">Entendi</button></div>`);
        return;
      }
      erro(m);
    };
    enviar(f, '/api/auth/login', {email:fd.get('email'), senha:fd.get('senha')}, erroLogin, r => {
      entrarCom(r); ir(ehAdmin() ? 'admin' : 'inicio');
    });
  }
  if (f.id === 'form-cadastro') {
    const nome = fd.get('nome').trim(), ensina = fd.getAll('ensina'), aprende = fd.getAll('aprende');
    if (!nome) return erro('Informe seu nome.');
    if (!ensina.length || !aprende.length) return erro('Escolha ao menos uma habilidade para ensinar e uma para aprender.');
    const idsEnsina = idsDe(ensina), idsAprende = idsDe(aprende);
    if (!idsEnsina || !idsAprende) return erro('Atualize a seleção de habilidades e tente novamente.');
    enviar(f, '/api/auth/cadastro', {nome, email:fd.get('email'), senha:fd.get('senha'), ensina:idsEnsina, aprende:idsAprende}, erro, r => {
      limparSelecoes();
      entrarCom(r, {ensina:ensina.map(h => [h, 'Intermediário']), aprende});
      pendente = `<div class="big">${coin}+2</div><h2>Boas-vindas, ${esc(primeiroNome())}!</h2><p>Você recebeu seus 2 SkillCoins de boas-vindas.</p><button class="btn" data-a="fechar">Começar</button>`;
      ir('inicio');
    });
  }
  if (f.id === 'form-pedido') {
    const {p, s} = f.dataset;
    st.trocas.push({id:Date.now(), p, skill:s, papel:'aprender', status:'enviada', quando:new Date(fd.get('quando')).toLocaleString('pt-BR', {dateStyle:'short', timeStyle:'short'})});
    st.mov.push({d:hoje(), t:`Reserva: aula de ${s} com ${pessoa(p).nome}`, v:-1});
    fecharModal(); atualizar('Solicitação enviada. Veja em Minhas trocas.');
  }

  if (f.id === 'form-perfil') salvarPerfil(fd);
});

/* As habilidades são gravadas no banco (as duas listas de uma vez); só depois a tela é atualizada */
async function salvarPerfil(fd) {
  const nome = fd.get('nome').trim();
  if (!nome) return toast('Informe seu nome.');
  const ens = fd.getAll('ensina'), apr = fd.getAll('aprende');
  if (!ens.length || !apr.length) return toast('Mantenha ao menos uma habilidade para ensinar e uma para aprender.');
  const foto = fd.get('foto');
  if (foto && foto.size && (!foto.type.startsWith('image/') || foto.size > 1e6)) return toast('Use uma imagem de até 1 MB.');
  try {
    await carregarCatalogo().catch(() => {});   // garante os ids do catálogo mesmo sem ter aberto o seletor
    const idsEnsina = idsDe(ens), idsAprende = idsDe(apr);
    if (!idsEnsina || !idsAprende) return toast('Atualize a seleção de habilidades e tente novamente.');
    await api('PUT', '/api/perfil', {nome, descricao:fd.get('desc').trim() || null});
    await api('PUT', '/api/perfil/habilidades', {ensina:idsEnsina, aprende:idsAprende});
  } catch (e) { return toast(e.message); }
  const niveis = new Map(st.user.ensina.map(e => [e[0], e[1]]));   // quem já ensinava mantém o nível
  st.user.ensina = ens.map(h => [h, niveis.get(h) || 'Intermediário']); st.user.aprende = apr;
  st.user.nome = nome; st.user.desc = fd.get('desc').trim();
  const capa = fd.get('capa');
  let salvouImg = false;
  if (foto && foto.size) {
    try {
      const fFoto = new FormData();
      fFoto.append('foto', foto);
      const rf = await fetch('/api/perfil/foto', { method: 'PUT', headers: { Authorization: 'Bearer ' + lerToken() }, body: fFoto });
      if (!rf.ok) throw new Error((await rf.json().catch(() => ({}))).mensagem || 'Não foi possível salvar a foto.');
      st.user.foto = URL.createObjectURL(foto);
      salvouImg = true;
    } catch (e) { toast(e.message); return; }
  }
  if (capa && capa.size) {
    try {
      const fCapa = new FormData();
      fCapa.append('capa', capa);
      const rc = await fetch('/api/perfil/capa', { method: 'PUT', headers: { Authorization: 'Bearer ' + lerToken() }, body: fCapa });
      if (!rc.ok) throw new Error((await rc.json().catch(() => ({}))).mensagem || 'Não foi possível salvar a capa.');
      st.user.capa = URL.createObjectURL(capa);
      salvouImg = true;
    } catch (e) { toast(e.message); return; }
  }
  atualizar(salvouImg ? 'Perfil e imagens salvos no servidor.' : 'Perfil salvo.');
}

/* ---------- Painel administrativo: Gerenciamento de Usuários ---------- */
const ADM_USR = { busca:'', situacao:'todas', pagina:1, tamanho:10, dados:null, erro:false, carregando:false };
async function carregarAdminUsuarios() {
  if (!ehAdmin() || ADM_USR.carregando) return;
  ADM_USR.carregando = true; ADM_USR.erro = false;
  try {
    const qs = new URLSearchParams({ busca:ADM_USR.busca.trim(), situacao:ADM_USR.situacao, pagina:ADM_USR.pagina, tamanho:ADM_USR.tamanho });
    ADM_USR.dados = await api('GET', `/api/admin/usuarios?${qs}`);
  } catch (e) { ADM_USR.erro = true; }
  finally { ADM_USR.carregando = false; }
  if (rota() === 'admin-usuarios' && $('#modal').hidden) render();
}
function paginaAdminUsuarios() {
  if (!ADM_USR.dados && !ADM_USR.carregando && !ADM_USR.erro) carregarAdminUsuarios();
  const d = ADM_USR.dados;
  const filtros = [['todas','Todos'],['ativos','Ativos'],['suspensos','Suspensos']];
  let conteudo = '';
  if (ADM_USR.erro) conteudo = `<section class="card">${avisoFalha('Não foi possível carregar os usuários.')}</section>`;
  else if (!d) conteudo = `<section class="card">${carregando()}</section>`;
  else if (!d.itens.length) conteudo = `<section class="card">${vazio('Nenhum usuário encontrado para os filtros informados.')}</section>`;
  else {
    const linhas = d.itens.map(u => {
      const statusTag = u.suspenso ? '<span class="tag coral">Suspensa</span>' : '<span class="tag">Ativa</span>';
      const acaoConta = u.suspenso
        ? `<button class="btn ghost sm" data-a="adm-usr-reativar" data-id="${u.id}">Reativar</button>`
        : `<button class="btn ghost sm" data-a="adm-usr-suspender" data-id="${u.id}" data-nome="${esc(u.nome)}">Suspender</button>`;
      return `<tr>
        <td><strong>${esc(u.nome)}</strong></td>
        <td class="muted">${esc(u.email)}</td>
        <td class="muted">${new Date(utc(u.criadoEm)).toLocaleDateString('pt-BR')}</td>
        <td class="num">${u.habilidadesOferecidas}</td>
        <td class="num">${u.trocasRealizadas}</td>
        <td>${statusTag}</td>
        <td><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm ghost" data-a="adm-usr-ver" data-id="${u.id}">Detalhes</button>${acaoConta}</div></td>
      </tr>`;
    }).join('');
    conteudo = `<section class="card stack">
      <div class="table-wrap"><table class="admin-table">
        <thead><tr><th>Nome</th><th>E-mail</th><th>Cadastro</th><th>Habilidades</th><th>Trocas</th><th>Situação</th><th>Ações</th></tr></thead>
        <tbody>${linhas}</tbody>
      </table></div>
      <div class="row between" style="gap:10px;flex-wrap:wrap;align-items:center">
        <span class="muted small">Página ${d.pagina} de ${d.totalPaginas} · ${d.total} ${d.total === 1 ? 'usuário' : 'usuários'}</span>
        <div class="row" style="gap:8px">
          <button class="btn ghost sm" data-a="adm-usr-pag" data-p="${d.pagina - 1}" ${d.pagina <= 1 ? 'disabled' : ''}>Anterior</button>
          <button class="btn ghost sm" data-a="adm-usr-pag" data-p="${d.pagina + 1}" ${d.pagina >= d.totalPaginas ? 'disabled' : ''}>Próxima</button>
        </div>
      </div>
    </section>`;
  }
  return `${titulo('Gerenciamento de usuários', 'Consulte contas cadastradas, histórico de trocas e gerencie suspensões com segurança.')}
  <div class="search">${icon('search')}<input id="adm-usr-busca" type="text" aria-label="Pesquisar usuários" placeholder="Buscar por nome ou e-mail…" value="${esc(ADM_USR.busca)}"></div>
  <div class="chips" role="group" aria-label="Filtrar por situação">
    ${filtros.map(([k, r]) => `<button class="chip" data-a="adm-usr-sit" data-s="${k}" aria-pressed="${ADM_USR.situacao === k}">${r}</button>`).join('')}
  </div>
  ${conteudo}`;
}
async function abrirDetalhesUsuario(id) {
  try {
    const u = await api('GET', `/api/admin/usuarios/${id}`);
    const status = u.suspenso ? `<span class="tag coral">Suspensa</span>` : `<span class="tag">Ativa</span>`;
    const suspInfo = u.suspenso
      ? `<div class="card" style="border-left:3px solid var(--coral,#d9534f)"><strong>Motivo da suspensão:</strong> ${esc(u.motivoSuspensao || '—')}<div class="muted small">Registrado em ${fmtData(u.suspensoEm)}${u.suspensoPorAdminNome ? ` por ${esc(u.suspensoPorAdminNome)}` : ''}</div></div>` : '';
    const hist = (u.historicoTrocas || []).map(t =>
      `<li><div><strong>${esc(t.titulo)}</strong> <span class="tag plain">${ROTULO[t.status] || t.status}</span><div class="muted small">${t.papel === 'PROFESSOR' ? 'Ensinou para' : 'Aprendeu com'} ${esc(t.com)} · ${t.horas} SC · ${fmtData(t.criadoEm)}</div></div></li>`
    ).join('') || '<li class="muted">Nenhuma troca registrada.</li>';
    modal(`<h2>${esc(u.nome)} ${status}</h2>
      <div class="stack">
        <p class="muted small">${esc(u.email)} · Cadastro em ${new Date(utc(u.criadoEm)).toLocaleDateString('pt-BR')} · ${u.trocasConcluidas} troca${u.trocasConcluidas === 1 ? '' : 's'} concluída${u.trocasConcluidas === 1 ? '' : 's'}</p>
        <p>${esc(u.descricao || 'Sem descrição informada.')}</p>
        ${suspInfo}
        <div><strong>Habilidades oferecidas</strong><div class="chips" style="margin-top:4px">${u.habilidadesOferecidas.map(s => `<span class="tag">${esc(s)}</span>`).join('') || '<span class="muted small">Nenhuma</span>'}</div></div>
        <div><strong>Habilidades desejadas</strong><div class="chips" style="margin-top:4px">${u.habilidadesDesejadas.map(s => `<span class="tag coral">${esc(s)}</span>`).join('') || '<span class="muted small">Nenhuma</span>'}</div></div>
        <div><strong>Qualificações verificadas</strong><div class="chips" style="margin-top:4px">${u.qualificacoesVerificadas.map(q => `<span class="tag gold">${esc(q.titulo)} (${esc(q.instituicao)})</span>`).join('') || '<span class="muted small">Nenhuma</span>'}</div></div>
        <div><strong>Histórico de trocas</strong><ul class="list" style="margin-top:6px;max-height:200px;overflow:auto">${hist}</ul></div>
        <div class="row"><button type="button" class="btn ghost" data-a="fechar">Fechar</button></div>
      </div>`);
  } catch (e) { toast(e.message); }
}
Object.assign(ACOES, {
  'adm-usr-sit': d => { ADM_USR.situacao = d.s; ADM_USR.pagina = 1; carregarAdminUsuarios(); },
  'adm-usr-pag': d => { ADM_USR.pagina = Math.max(1, +d.p); carregarAdminUsuarios(); },
  'adm-usr-ver': d => abrirDetalhesUsuario(d.id),
  'adm-usr-suspender': d => modal(`<h2>Suspender conta</h2><p class="muted small">Suspender <strong>${esc(d.nome)}</strong> impedirá o login do usuário, preservando todo o histórico de trocas e SkillCoins.</p>
    <form class="stack" id="form-adm-suspender" data-id="${d.id}">
      <label>Justificativa obrigatória<textarea name="motivo" required minlength="3" maxlength="300" rows="3" placeholder="Descreva o motivo da suspensão…"></textarea></label>
      <div class="row"><button class="btn">Confirmar suspensão</button><button type="button" class="btn ghost" data-a="fechar">Cancelar</button></div>
    </form>`),
  'adm-usr-reativar': async d => {
    if (!confirm('Deseja reativar esta conta?')) return;
    try { await api('PUT', `/api/admin/usuarios/${d.id}/reativar`); toast('Conta reativada.'); carregarAdminUsuarios(); }
    catch (e) { toast(e.message); }
  }
});
FORMS['form-adm-suspender'] = async (fd, f) => {
  await api('PUT', `/api/admin/usuarios/${f.dataset.id}/suspender`, { motivo: fd.get('motivo') });
  ADM_USR.dados = null;
  carregarAdminUsuarios();
};
let admBuscaTimer = null;
document.addEventListener('input', e => {
  if (e.target.id === 'adm-usr-busca') {
    ADM_USR.busca = e.target.value; ADM_USR.pagina = 1;
    clearTimeout(admBuscaTimer); admBuscaTimer = setTimeout(carregarAdminUsuarios, 250);
  }
});


/* ---------- Painel administrativo: Verificação de Qualificações ---------- */
const ADM_QUAL = { aba:'PENDENTE', itens:null, erro:false, carregando:false };
async function carregarAdminQualificacoes() {
  if (!ehAdmin() || ADM_QUAL.carregando) return;
  ADM_QUAL.carregando = true; ADM_QUAL.erro = false;
  try {
    ADM_QUAL.itens = await api('GET', `/api/habiliaverify/admin?situacao=${ADM_QUAL.aba}`);
    if (ADM_QUAL.aba === 'PENDENTE') REAL.pend = ADM_QUAL.itens;
  } catch (e) { ADM_QUAL.erro = true; }
  finally { ADM_QUAL.carregando = false; }
  if (rota() === 'admin-qualificacoes' && $('#modal').hidden) render();
}
function paginaAdminQualificacoes() {
  if (!ADM_QUAL.itens && !ADM_QUAL.carregando && !ADM_QUAL.erro) carregarAdminQualificacoes();
  const abas = [['PENDENTE','Pendentes'],['VERIFICADO','Aprovadas'],['REJEITADO','Reprovadas']];
  let conteudo = '';
  if (ADM_QUAL.erro) conteudo = `<section class="card">${avisoFalha('Não foi possível carregar as solicitações.')}</section>`;
  else if (!ADM_QUAL.itens) conteudo = `<section class="card">${carregando()}</section>`;
  else if (!ADM_QUAL.itens.length) conteudo = `<section class="card">${vazio('Nenhuma solicitação nesta aba.')}</section>`;
  else {
    const linhas = ADM_QUAL.itens.map(q => {
      const [rot, cls] = SITUACAO[q.situacao] || [q.situacao, 'plain'];
      return `<tr>
        <td><strong>${esc(q.usuarioNome || '—')}</strong></td>
        <td><strong>${esc(q.titulo)}</strong><div class="muted small">${esc(q.instituicao)}</div></td>
        <td>${q.temArquivo ? '<span class="tag plain">Anexado</span>' : '<span class="muted small">Sem arquivo</span>'}</td>
        <td class="muted">${q.enviadoEm ? fmtData(q.enviadoEm) : '—'}</td>
        <td><span class="tag ${cls}">${rot}</span></td>
        <td><button class="btn sm ${q.situacao === 'PENDENTE' ? '' : 'ghost'}" data-a="adm-qual-abrir" data-id="${q.id}">${q.situacao === 'PENDENTE' ? 'Analisar' : 'Visualizar'}</button></td>
      </tr>`;
    }).join('');
    conteudo = `<section class="card stack"><div class="table-wrap"><table class="admin-table">
      <thead><tr><th>Usuário</th><th>Habilidade / Curso</th><th>Documento</th><th>Envio</th><th>Situação</th><th>Ação</th></tr></thead>
      <tbody>${linhas}</tbody>
    </table></div></section>`;
  }
  return `${titulo('Verificação de qualificações', 'Analise documentos enviados pelos usuários. Aprovações e reprovações ficam registradas com data e administrador.')}
  <div class="chips" role="tablist" aria-label="Filtrar qualificações">
    ${abas.map(([k, r]) => `<button class="chip" data-a="adm-qual-aba" data-s="${k}" aria-pressed="${ADM_QUAL.aba === k}">${r}</button>`).join('')}
  </div>
  ${conteudo}`;
}
async function abrirModalQualificacao(id) {
  const q = (ADM_QUAL.itens || []).find(x => x.id === +id);
  if (!q) return;
  const [rot, cls] = SITUACAO[q.situacao] || [q.situacao, 'plain'];
  let docHtml = '<p class="muted small">Nenhum arquivo anexado a esta solicitação.</p>';
  if (q.temArquivo) {
    try {
      const r = await fetch(`/api/habiliaverify/${q.id}/arquivo`, { headers:{ Authorization:'Bearer ' + lerToken() } });
      if (r.ok) {
        const blob = await r.blob();
        const url = URL.createObjectURL(blob);
        const isPdf = (q.tipoArquivo || blob.type || '').includes('pdf');
        docHtml = isPdf
          ? `<iframe src="${url}" title="Documento do certificado" class="doc-frame"></iframe><a class="btn ghost sm" href="${url}" download="certificado-${q.id}.pdf">Baixar PDF</a>`
          : `<img src="${url}" alt="Certificado enviado" class="doc-img"><a class="btn ghost sm" href="${url}" download="certificado-${q.id}">Baixar imagem</a>`;
      } else docHtml = '<p class="muted small">Documento indisponível.</p>';
    } catch (e) { docHtml = '<p class="muted small">Erro ao carregar documento.</p>'; }
  }
  const acoesHtml = q.situacao === 'PENDENTE'
    ? `<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px">
        <button class="btn" data-a="adm-qual-aprovar" data-id="${q.id}">Aprovar qualificação</button>
        <button class="btn ghost" data-a="rejeitar-cert" data-id="${q.id}">Reprovar qualificação</button>
      </div>`
    : `<div class="muted small">Análise registrada${q.analisadoEm ? ' em ' + fmtData(q.analisadoEm) : ''}${q.analisadoPorAdminNome ? ' por ' + esc(q.analisadoPorAdminNome) : ''}.</div>`;
  modal(`<div class="split-qual">
    <div class="stack doc-pane"><h3>Documento</h3>${docHtml}</div>
    <div class="stack">
      <div class="row between" style="gap:8px;align-items:center"><h2>${esc(q.titulo)}</h2><span class="tag ${cls}">${rot}</span></div>
      <div class="stack" style="gap:6px">
        <div class="small"><strong>Usuário:</strong> ${esc(q.usuarioNome || '—')}</div>
        <div class="small"><strong>Instituição:</strong> ${esc(q.instituicao)}</div>
        <div class="small"><strong>Validade:</strong> ${q.validade ? dataISO(q.validade) : 'Não informada'}</div>
        <div class="small"><strong>Data de envio:</strong> ${q.enviadoEm ? fmtData(q.enviadoEm) : '—'}</div>
        ${q.motivo ? `<div class="small" style="color:var(--coral,#d9534f)"><strong>Motivo da reprovação:</strong> ${esc(q.motivo)}</div>` : ''}
      </div>
      ${acoesHtml}
      <div class="row"><button type="button" class="btn ghost sm" data-a="fechar">Fechar</button></div>
    </div>
  </div>`);
}

/* ---------- Painel administrativo: Gerenciamento de Habilidades ---------- */
const ADM_HAB = { busca:'', categoriaId:'', itens:null, categorias:[], erro:false, carregando:false };
async function carregarAdminHabilidades() {
  if (!ehAdmin() || ADM_HAB.carregando) return;
  ADM_HAB.carregando = true; ADM_HAB.erro = false;
  try {
    const qs = new URLSearchParams();
    if (ADM_HAB.busca.trim()) qs.set('busca', ADM_HAB.busca.trim());
    if (ADM_HAB.categoriaId) qs.set('categoriaId', ADM_HAB.categoriaId);
    const [habs, cats] = await Promise.all([
      api('GET', `/api/admin/habilidades?${qs}`),
      api('GET', '/api/admin/categorias')
    ]);
    ADM_HAB.itens = habs; ADM_HAB.categorias = cats;
  } catch (e) { ADM_HAB.erro = true; }
  finally { ADM_HAB.carregando = false; }
  if (rota() === 'admin-habilidades' && $('#modal').hidden) render();
}
function paginaAdminHabilidades() {
  if (!ADM_HAB.itens && !ADM_HAB.carregando && !ADM_HAB.erro) carregarAdminHabilidades();
  let conteudo = '';
  if (ADM_HAB.erro) conteudo = `<section class="card">${avisoFalha('Não foi possível carregar o catálogo de habilidades.')}</section>`;
  else if (!ADM_HAB.itens) conteudo = `<section class="card">${carregando()}</section>`;
  else if (!ADM_HAB.itens.length) conteudo = `<section class="card">${vazio('Nenhuma habilidade encontrada.')}</section>`;
  else {
    const linhas = ADM_HAB.itens.map(h => `<tr>
      <td><strong>${esc(h.nome)}</strong></td>
      <td class="muted">${esc(h.categoriaNome)}</td>
      <td>${badgeClassificacao(h.classificacao)}</td>
      <td class="num">${h.oferecem}</td>
      <td class="num">${h.interessados}</td>
      <td>${h.ativa ? '<span class="tag">Ativa</span>' : '<span class="tag plain">Inativa</span>'}</td>
      <td><div class="row" style="gap:6px;flex-wrap:wrap">
        <button class="btn ghost sm" data-a="adm-hab-classif" data-id="${h.id}">Classificação</button>
        <button class="btn ghost sm" data-a="adm-hab-editar" data-id="${h.id}">Editar</button>
        <button class="btn ghost sm" data-a="adm-hab-toggle" data-id="${h.id}" data-ativa="${!h.ativa}">${h.ativa ? 'Desativar' : 'Reativar'}</button>
      </div></td>
    </tr>`).join('');
    conteudo = `<section class="card stack"><div class="table-wrap"><table class="admin-table">
      <thead><tr><th>Habilidade</th><th>Categoria</th><th>Classificação</th><th>Oferecem</th><th>Interessados</th><th>Situação</th><th>Ações</th></tr></thead>
      <tbody>${linhas}</tbody>
    </table></div></section>`;
  }
  const optsCat = ADM_HAB.categorias.map(c => `<option value="${c.id}" ${String(ADM_HAB.categoriaId) === String(c.id) ? 'selected' : ''}>${esc(c.nome)}</option>`).join('');
  return `${titulo('Gerenciar habilidades', 'Organize categorias e habilidades do catálogo sem remover registros ligados a trocas existentes.')}
  <div class="row between" style="gap:10px;flex-wrap:wrap;align-items:center">
    <div class="row" style="gap:8px;flex:1;min-width:240px;flex-wrap:wrap">
      <div class="search" style="flex:1;min-width:200px">${icon('search')}<input id="adm-hab-busca" type="text" placeholder="Buscar habilidade…" value="${esc(ADM_HAB.busca)}"></div>
      <select id="adm-hab-cat" aria-label="Filtrar por categoria" style="width:auto;min-width:170px"><option value="">Todas as categorias</option>${optsCat}</select>
    </div>
    <div class="row" style="gap:8px;flex-wrap:wrap">
      <button class="btn ghost sm" data-a="adm-cat-modal">Gerenciar categorias</button>
      <button class="btn sm" data-a="adm-hab-nova">Nova habilidade</button>
    </div>
  </div>
  ${conteudo}`;
}
function modalHabilidade(h) {
  const opts = ADM_HAB.categorias.map(c => `<option value="${c.id}" ${h && h.categoriaId === c.id ? 'selected' : ''}>${esc(c.nome)}</option>`).join('');
  modal(`<h2>${h ? 'Editar habilidade' : 'Nova habilidade'}</h2>
    <form class="stack" id="form-adm-hab" data-id="${h ? h.id : ''}">
      <label>Nome<input type="text" name="nome" required minlength="2" maxlength="60" value="${h ? esc(h.nome) : ''}"></label>
      <label>Categoria<select name="categoriaId" required>${opts}</select></label>
      <div class="row"><button class="btn">${h ? 'Salvar' : 'Cadastrar'}</button><button type="button" class="btn ghost" data-a="fechar">Cancelar</button></div>
    </form>`);
}
function modalCategorias() {
  const lista = ADM_HAB.categorias.map(c => `<li><div><strong>${esc(c.nome)}</strong> <span class="muted small">(${c.totalHabilidades} habilidade${c.totalHabilidades === 1 ? '' : 's'} · ordem ${c.ordem})</span></div></li>`).join('') || '<li class="muted">Nenhuma categoria.</li>';
  modal(`<h2>Gerenciar categorias</h2>
    <ul class="list" style="max-height:180px;overflow:auto">${lista}</ul>
    <form class="stack" id="form-adm-cat" style="margin-top:8px">
      <label>Nova categoria<input type="text" name="nome" required minlength="2" maxlength="60" placeholder="Ex.: Idiomas"></label>
      <label>Ordem de exibição<input type="number" name="ordem" value="0" min="0" max="999"></label>
      <div class="row"><button class="btn">Adicionar categoria</button><button type="button" class="btn ghost" data-a="fechar">Fechar</button></div>
    </form>`);
}

Object.assign(ACOES, {
  'adm-qual-aba': d => { ADM_QUAL.aba = d.s; ADM_QUAL.itens = null; carregarAdminQualificacoes(); },
  'adm-qual-abrir': d => abrirModalQualificacao(d.id),
  'adm-qual-aprovar': async d => {
    try { await api('PUT', `/api/habiliaverify/${d.id}/analise`, { aprovar:true }); fecharModal(); toast('Qualificação aprovada.'); ADM_QUAL.itens = null; carregarAdminQualificacoes(); }
    catch (e) { toast(e.message); }
  },
  'adm-hab-nova': () => modalHabilidade(null),
  'adm-hab-classif': d => {
    const h = (ADM_HAB.itens || []).find(x => x.id === +d.id);
    if (!h) return;
    const atual = h.classificacao || 'LIVRE';
    modal(`<h2>Classificação · ${esc(h.nome)}</h2>
      <form class="stack" onsubmit="event.preventDefault(); salvarClassifHab(${h.id}, this)">
        <label>Nível de qualificação
          <select name="classificacao" required>
            <option value="LIVRE" ${atual === 'LIVRE' ? 'selected' : ''}>Não exige certificado</option>
            <option value="RECOMENDADA" ${atual === 'RECOMENDADA' ? 'selected' : ''}>Comprovação recomendada</option>
            <option value="OBRIGATORIA" ${atual === 'OBRIGATORIA' ? 'selected' : ''}>Qualificação obrigatória</option>
            <option value="NAO_PERMITIDA" ${atual === 'NAO_PERMITIDA' ? 'selected' : ''}>Não permitida</option>
          </select>
        </label>
        <label>Documentos aceitos (opcional)
          <input name="documentosAceitos" maxlength="300" value="${esc(h.documentosAceitos || '')}" placeholder="Ex.: Certificado de curso, registro profissional">
        </label>
        <label>Validade em meses (opcional)
          <input name="validadeMeses" type="number" min="1" max="120" value="${h.validadeMeses || ''}">
        </label>
        <div class="row" style="gap:8px"><button class="btn">Salvar classificação</button><button type="button" class="btn ghost" data-a="fechar">Voltar</button></div>
      </form>`);
  },
  'adm-hab-editar': d => modalHabilidade((ADM_HAB.itens || []).find(x => x.id === +d.id)),
  'adm-hab-toggle': async d => {
    const ativa = d.ativa === 'true';
    try { await api('PUT', `/api/admin/habilidades/${d.id}/situacao`, { ativa }); toast(ativa ? 'Habilidade reativada.' : 'Habilidade desativada.'); carregarAdminHabilidades(); }
    catch (e) { toast(e.message); }
  },
  'adm-cat-modal': () => modalCategorias()
});
Object.assign(FORMS, {
  'form-adm-hab': async (fd, f) => {
    const body = { nome: fd.get('nome'), categoriaId: +fd.get('categoriaId') };
    if (f.dataset.id) await api('PUT', `/api/admin/habilidades/${f.dataset.id}`, body);
    else await api('POST', '/api/admin/habilidades', body);
    ADM_HAB.itens = null; carregarAdminHabilidades();
  },
  'form-adm-cat': async fd => {
    await api('POST', '/api/admin/categorias', { nome: fd.get('nome'), ordem: +(fd.get('ordem') || 0) });
    ADM_HAB.itens = null; carregarAdminHabilidades();
  }
});
let admHabTimer = null;
document.addEventListener('input', e => {
  if (e.target.id === 'adm-hab-busca') {
    ADM_HAB.busca = e.target.value;
    clearTimeout(admHabTimer); admHabTimer = setTimeout(carregarAdminHabilidades, 250);
  }
});
document.addEventListener('change', e => {
  if (e.target.id === 'adm-hab-cat') { ADM_HAB.categoriaId = e.target.value; carregarAdminHabilidades(); }
});


/* ---------- Painel administrativo: Monitoramento de Trocas (somente consulta) ---------- */
const ADM_TR = { busca:'', situacao:'TODAS', de:'', ate:'', pagina:1, tamanho:10, dados:null, erro:false, carregando:false };
async function carregarAdminTrocas() {
  if (!ehAdmin() || ADM_TR.carregando) return;
  ADM_TR.carregando = true; ADM_TR.erro = false;
  try {
    const qs = new URLSearchParams({ pagina:ADM_TR.pagina, tamanho:ADM_TR.tamanho, situacao:ADM_TR.situacao });
    if (ADM_TR.busca.trim()) qs.set('busca', ADM_TR.busca.trim());
    if (ADM_TR.de) qs.set('de', ADM_TR.de);
    if (ADM_TR.ate) qs.set('ate', ADM_TR.ate);
    ADM_TR.dados = await api('GET', `/api/admin/trocas?${qs}`);
  } catch (e) { ADM_TR.erro = true; }
  finally { ADM_TR.carregando = false; }
  if (rota() === 'admin-trocas' && $('#modal').hidden) render();
}
function paginaAdminTrocas() {
  if (!ADM_TR.dados && !ADM_TR.carregando && !ADM_TR.erro) carregarAdminTrocas();
  const d = ADM_TR.dados;
  const sits = [['TODAS','Todas'],['SOLICITADA','Solicitada'],['ACEITA','Aceita'],['CONCLUIDA','Concluída'],['RECUSADA','Recusada'],['CANCELADA','Cancelada']];
  let conteudo = '';
  if (ADM_TR.erro) conteudo = `<section class="card">${avisoFalha('Não foi possível carregar as trocas.')}</section>`;
  else if (!d) conteudo = `<section class="card">${carregando()}</section>`;
  else if (!d.itens.length) conteudo = `<section class="card">${vazio('Nenhuma troca encontrada para os filtros selecionados.')}</section>`;
  else {
    const linhas = d.itens.map(t => `<tr>
      <td class="num">#${t.id}</td>
      <td><div><strong>${esc(t.aprendizNome)}</strong> ↔ <strong>${esc(t.professorNome)}</strong></div></td>
      <td><strong>${esc(t.titulo)}</strong>${t.categoria ? `<div class="muted small">${esc(t.categoria)}</div>` : ''}</td>
      <td class="muted">${fmtData(t.criadoEm)}</td>
      <td class="muted">${t.ultimaAtualizacao ? fmtData(t.ultimaAtualizacao) : '—'}</td>
      <td><span class="tag ${t.status === 'CONCLUIDA' ? '' : (t.status === 'ACEITA' ? 'gold' : 'plain')}">${ROTULO[t.status] || t.status}</span></td>
      <td><button class="btn ghost sm" data-a="adm-tr-ver" data-id="${t.id}">Detalhes</button></td>
    </tr>`).join('');
    conteudo = `<section class="card stack">
      <div class="table-wrap"><table class="admin-table">
        <thead><tr><th>ID</th><th>Participantes</th><th>Habilidade / Atividade</th><th>Início</th><th>Atualização</th><th>Situação</th><th>Ação</th></tr></thead>
        <tbody>${linhas}</tbody>
      </table></div>
      <div class="row between" style="gap:10px;flex-wrap:wrap;align-items:center">
        <span class="muted small">Página ${d.pagina} de ${d.totalPaginas} · ${d.total} troca${d.total === 1 ? '' : 's'}</span>
        <div class="row" style="gap:8px">
          <button class="btn ghost sm" data-a="adm-tr-pag" data-p="${d.pagina - 1}" ${d.pagina <= 1 ? 'disabled' : ''}>Anterior</button>
          <button class="btn ghost sm" data-a="adm-tr-pag" data-p="${d.pagina + 1}" ${d.pagina >= d.totalPaginas ? 'disabled' : ''}>Próxima</button>
        </div>
      </div>
    </section>`;
  }
  return `${titulo('Monitoramento de trocas', 'Acompanhamento de todas as negociações da plataforma em modo somente leitura.')}
  <div class="row" style="gap:10px;flex-wrap:wrap;align-items:flex-end">
    <div class="search" style="flex:1;min-width:220px">${icon('search')}<input id="adm-tr-busca" type="text" placeholder="Buscar por participante ou habilidade…" value="${esc(ADM_TR.busca)}"></div>
    <label class="small" style="min-width:140px">De<input id="adm-tr-de" type="date" value="${esc(ADM_TR.de)}"></label>
    <label class="small" style="min-width:140px">Até<input id="adm-tr-ate" type="date" value="${esc(ADM_TR.ate)}"></label>
  </div>
  <div class="chips" role="group" aria-label="Filtrar por situação da troca">
    ${sits.map(([k, r]) => `<button class="chip" data-a="adm-tr-sit" data-s="${k}" aria-pressed="${ADM_TR.situacao === k}">${r}</button>`).join('')}
  </div>
  ${conteudo}`;
}
async function abrirDetalhesTroca(id) {
  try {
    const t = await api('GET', `/api/admin/trocas/${id}`);
    const timeline = (t.linhaDoTempo || []).map(ev =>
      `<li class="tl-item"><div class="tl-dot"></div><div><strong>${esc(ev.evento)}</strong><div class="muted small">${fmtData(ev.data)} · ${esc(ev.detalhe || '')}</div></div></li>`
    ).join('');
    modal(`<h2>Troca #${t.id} <span class="tag plain">${ROTULO[t.status] || t.status}</span></h2>
      <div class="stack">
        <div class="small"><strong>Habilidade / Atividade:</strong> ${esc(t.titulo)}${t.atividade && t.atividade.categoria ? ` (${esc(t.atividade.categoria)})` : ''} · ${t.horas} SC</div>
        <div class="small"><strong>Aprendiz:</strong> ${esc(t.aprendiz.nome)} <span class="muted">(${esc(t.aprendiz.email)})</span></div>
        <div class="small"><strong>Professor:</strong> ${esc(t.professor.nome)} <span class="muted">(${esc(t.professor.email)})</span></div>
        <div class="small"><strong>Data de início:</strong> ${fmtData(t.criadoEm)}${t.dataHora ? ` · <strong>Aula:</strong> ${fmtData(t.dataHora)}` : ''}</div>
        <div><strong>Linha do tempo</strong><ul class="timeline" style="margin-top:8px">${timeline || '<li class="muted small">Sem registros adicionais.</li>'}</ul></div>
        <div class="row"><button type="button" class="btn ghost" data-a="fechar">Fechar</button></div>
      </div>`);
  } catch (e) { toast(e.message); }
}
Object.assign(ACOES, {
  'adm-tr-sit': d => { ADM_TR.situacao = d.s; ADM_TR.pagina = 1; carregarAdminTrocas(); },
  'adm-tr-pag': d => { ADM_TR.pagina = Math.max(1, +d.p); carregarAdminTrocas(); },
  'adm-tr-ver': d => abrirDetalhesTroca(d.id)
});
let admTrTimer = null;
document.addEventListener('input', e => {
  if (e.target.id === 'adm-tr-busca') {
    ADM_TR.busca = e.target.value; ADM_TR.pagina = 1;
    clearTimeout(admTrTimer); admTrTimer = setTimeout(carregarAdminTrocas, 250);
  }
});
document.addEventListener('change', e => {
  if (e.target.id === 'adm-tr-de') { ADM_TR.de = e.target.value; ADM_TR.pagina = 1; carregarAdminTrocas(); }
  if (e.target.id === 'adm-tr-ate') { ADM_TR.ate = e.target.value; ADM_TR.pagina = 1; carregarAdminTrocas(); }
});


document.addEventListener('change', e => {
  if (e.target.id === 'input-foto-perfil' && e.target.files && e.target.files[0]) {
    const f = e.target.files[0];
    if (!f.type.startsWith('image/') || f.size > 1e6) {
      toast('Use uma imagem PNG, JPG ou WebP de até 1 MB.');
      e.target.value = '';
      return;
    }
    const url = URL.createObjectURL(f);
    const av = e.target.closest('.avatar-upload')?.querySelector('.avatar');
    if (av) {
      if (av.tagName === 'IMG') av.src = url;
      else {
        const img = document.createElement('img');
        img.className = av.className;
        img.src = url;
        img.alt = '';
        av.replaceWith(img);
      }
    }
  }
});


document.addEventListener('change', e => {
  if (e.target.id === 'input-capa-perfil' && e.target.files && e.target.files[0]) {
    const f = e.target.files[0];
    if (!f.type.startsWith('image/') || f.size > 2e6) {
      toast('Use uma imagem PNG, JPG ou WebP de até 2 MB.');
      e.target.value = '';
      return;
    }
    const url = URL.createObjectURL(f);
    const banner = e.target.closest('.profile-banner');
    if (banner) banner.style.backgroundImage = `url('${url}')`;
  }
});


document.addEventListener('click', e => {
  const b = e.target.closest('[data-a="editar-ativ-inline"]');
  if (b) { editandoAtivId = +b.dataset.id; render(); }
  if (e.target.closest('[data-a="cancelar-edicao-inline"]')) { editandoAtivId = null; render(); }
  const addC = e.target.closest('[data-a="add-contato"]');
  if (addC) { addC.closest('[data-contatos-wrap]').querySelector('[data-contatos-list]').insertAdjacentHTML('beforeend', contatoRowHtml('email', '')); }
  const remC = e.target.closest('[data-a="rem-contato"]');
  if (remC) { const list = remC.closest('[data-contatos-list]'); if (list && list.children.length > 1) remC.closest('[data-contato-row]').remove(); }
});

document.addEventListener('submit', async e => {
  const f = e.target;
  if (f.id !== 'form-ativ-inline') return;
  e.preventDefault();
  const id = +f.dataset.id;
  const fd = new FormData(f);
  const body = {
    titulo: fd.get('titulo'),
    descricao: fd.get('descricao'),
    categoria: fd.get('categoria'),
    modalidade: fd.get('modalidade'),
    duracaoHoras: +fd.get('duracaoHoras'),
    contato: coletarContatos(e.target),
    atividade1: fd.get('atividade1') || null,
    atividade2: fd.get('atividade2') || null,
    atividade3: fd.get('atividade3') || null,
    visibilidade: fd.get('visibilidade') || 'PUBLICA'
  };
  try {
    await api('PUT', `/api/atividades/${id}`, body);
    const a = REAL.ativ.find(x => x.id === id);
    if (a) Object.assign(a, body);
    editandoAtivId = null;
    toast('Atividade atualizada!');
    render();
  } catch (err) {
    toast(err.message || 'Não foi possível salvar as alterações.');
  }
});

document.addEventListener('change', async e => {
  if (e.target.id !== 'input-capa-ativ' || !e.target.files || !e.target.files[0]) return;
  const file = e.target.files[0];
  const id = +e.target.dataset.id;
  if (!file.type.startsWith('image/') || file.size > 2e6) {
    toast('Use uma imagem PNG, JPG ou WebP de até 2 MB.');
    e.target.value = '';
    return;
  }
  const fCapa = new FormData();
  fCapa.append('capa', file);
  try {
    const r = await fetch(`/api/atividades/${id}/capa`, {
      method: 'PUT',
      headers: { Authorization: 'Bearer ' + lerToken() },
      body: fCapa
    });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).mensagem || 'Erro ao enviar capa.');
    const a = REAL.ativ.find(x => x.id === id);
    if (a) { a.temCapa = true; a.capaV = Date.now(); a.capaLocal = URL.createObjectURL(file); }
    toast('Capa da atividade atualizada!');
    render();
  } catch (err) {
    toast(err.message);
  }
});


/* ---------- Aba Mensagens (Em desenvolvimento) ---------- */
PAGINAS.mensagens = () => `
  <div style="display:flex;align-items:center;justify-content:center;min-height:calc(100vh - 80px);width:100%;padding:24px 0;box-sizing:border-box">
  <section class="card stack" style="width:100%;max-width:720px;margin:0 auto;padding:32px 36px;gap:24px">
    <div class="row between" style="align-items:center;gap:12px;flex-wrap:wrap;border-bottom:1px solid var(--border, var(--line, #e5e2da));padding-bottom:18px">
      <div class="row" style="align-items:center;gap:10px">
        <span style="display:inline-flex;color:var(--accent, #16423c)" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
        </span>
        <h1 style="margin:0;font-size:1.65rem">Mensagens</h1>
      </div>
      <span class="tag" style="padding:6px 14px;font-weight:600">Em desenvolvimento</span>
    </div>

    <div class="stack" style="align-items:center;text-align:center;padding:28px 16px 36px;gap:16px">
      <div style="width:92px;height:92px;border-radius:22px;background:var(--accent-soft, #e6efec);color:var(--accent, #16423c);display:flex;align-items:center;justify-content:center;border:1px solid var(--border, var(--line, #e5e2da))" aria-hidden="true">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
        </svg>
      </div>

      <h2 style="margin:8px 0 0;font-size:1.6rem">Estamos preparando algo novo!</h2>

      <p style="margin:0;max-width:520px;line-height:1.55;font-size:1.02rem">
        O sistema de mensagens da Habilia está em desenvolvimento e estará disponível em uma próxima atualização.
      </p>

      <p class="muted" style="margin:0;max-width:520px;line-height:1.55;font-size:0.96rem">
        Em breve, você poderá conversar com outros usuários, negociar condições e combinar os detalhes das suas trocas de conhecimento.
      </p>
    </div>
  </section>
  </div>
`;


/* ---------- Classificação de Qualificação das Habilidades ---------- */
const CLASSIF_META = {
  LIVRE: {
    rotulo: 'Não exige certificado',
    aviso: 'Esta habilidade não exige comprovação formal.',
    desc: 'Esta habilidade não exige comprovação formal para ser compartilhada na Habilia. O usuário deve possuir conhecimento suficiente para ensinar o conteúdo anunciado.',
    cls: 'plain'
  },
  RECOMENDADA: {
    rotulo: 'Comprovação recomendada',
    aviso: 'A apresentação de certificados ou portfólio é recomendada, mas não obrigatória.',
    desc: 'Esta habilidade permite o compartilhamento sem certificado obrigatório. Entretanto, apresentar certificados, diplomas, cursos ou portfólios pode ajudar a demonstrar sua experiência e aumentar a confiança dos demais usuários.',
    cls: 'gold'
  },
  OBRIGATORIA: {
    rotulo: 'Qualificação obrigatória',
    aviso: 'Esta atividade exige qualificação específica. Consulte os requisitos antes de disponibilizá-la.',
    desc: 'Esta atividade exige qualificação ou habilitação específica, conforme as regras aplicáveis. A oferta somente poderá ser disponibilizada após a verificação dos requisitos necessários.',
    cls: 'coral'
  },
  NAO_PERMITIDA: {
    rotulo: 'Não permitida',
    aviso: 'Esta habilidade não está disponível para publicação na plataforma.',
    desc: 'Esta habilidade está restrita pela política da plataforma e não pode ser ofertada.',
    cls: 'coral'
  }
};
function buscarInfoClassificacao(texto) {
  const listaCats = REAL.categorias || REAL.cats || [];
  if (!texto || !listaCats.length) return null;
  const q = texto.trim().toLowerCase();
  for (const c of listaCats) {
    for (const h of (c.habilidades || [])) {
      const nome = (h.nome || '').toLowerCase();
      if (nome && (nome === q || q.includes(nome))) {
        const cod = h.classificacao || 'LIVRE';
        return { habilidade: h.nome, categoria: c.nome, codigo: cod, ...(CLASSIF_META[cod] || CLASSIF_META.LIVRE) };
      }
    }
  }
  return null;
}
window.salvarClassifHab = async function(id, form) {
  const fd = new FormData(form);
  try {
    await api('PUT', `/api/admin/habilidades/${id}/regra-verify`, {
      classificacao: fd.get('classificacao'),
      documentosAceitos: fd.get('documentosAceitos') || null,
      validadeMeses: fd.get('validadeMeses') ? +fd.get('validadeMeses') : null
    });
    fecharModal();
    toast('Classificação atualizada!');
    ADM_HAB.itens = null;
    carregarAdminHabilidades();
  } catch (e) { toast(e.message || 'Erro ao salvar classificação.'); }
};
function badgeClassificacao(codigo) {
  const m = CLASSIF_META[codigo || 'LIVRE'] || CLASSIF_META.LIVRE;
  return `<span class="tag ${m.cls}" title="${esc(m.desc)}">${esc(m.rotulo)}</span>`;
}
function atualizarAvisoClassificacao(input) {
  const form = input.closest('form');
  if (!form) return;
  let box = form.querySelector('.classif-aviso-box');
  if (!box) {
    box = document.createElement('div');
    box.className = 'classif-aviso-box';
    input.closest('label')?.insertAdjacentElement('afterend', box);
  }
  const info = buscarInfoClassificacao(input.value);
  if (!info) { box.innerHTML = ''; return; }
  const bloq = info.codigo === 'OBRIGATORIA' || info.codigo === 'NAO_PERMITIDA';
  box.innerHTML = `<div class="card" style="padding:10px 12px;margin:4px 0;border-left:4px solid ${bloq ? '#c0392b' : info.codigo === 'RECOMENDADA' ? '#c28b2c' : 'var(--accent,#16423c)'}">
    <div class="row between" style="gap:8px;align-items:center;flex-wrap:wrap">
      <strong class="small">${esc(info.habilidade)}</strong>
      ${badgeClassificacao(info.codigo)}
    </div>
    <p class="small" style="margin:6px 0 0">${esc(info.aviso)}</p>
    ${bloq ? `<p class="small muted" style="margin:4px 0 0">A publicação permanecerá bloqueada até que os requisitos de habilitação sejam verificados.</p>` : ''}
  </div>`;
  const btn = form.querySelector('button:not([type="button"])');
  if (btn) btn.disabled = bloq;
}
document.addEventListener('input', e => {
  if (e.target && e.target.name === 'titulo' && e.target.closest('#form-ativ, #form-ativ-edit')) {
    atualizarAvisoClassificacao(e.target);
  }
});

PAGINAS['minhas-atividades'] = () => {
  const minhas = (REAL.ativ || []).filter(a => a.minha);
  return `${titulo('Minhas atividades', 'Gerencie todas as suas publicações de atividades e aulas para troca (públicas e privadas).')}
  <div class="row between" style="gap:12px;flex-wrap:wrap;align-items:center">
    <button class="btn" data-a="publicar">Publicar atividade</button>
    <span class="muted small">${minhas.length} ${minhas.length === 1 ? 'atividade encontrada' : 'atividades encontradas'}</span>
  </div>
  ${minhas.length ? `<div class="grid">${minhas.map(cardAtiv).join('')}</div>`
    : `<section class="card">${vazio('Você ainda não publicou nenhuma atividade. Clique em "Publicar atividade" para começar.')}</section>`}`;
};


/* ---------- 1. Admin: Economia de SkillCoins ---------- */
REAL.economia = null;
async function carregarEconomiaAdmin() {
  try {
    REAL.economia = await api('GET', '/api/admin/economia');
    render();
  } catch (e) {
    toast(e.message || 'Erro ao carregar economia.');
  }
}

function paginaAdminEconomia() {
  if (REAL.economia === null) {
    setTimeout(carregarEconomiaAdmin, 0);
    return `${titulo('Economia de SkillCoins', 'Acompanhe a circulação de moedas virtuais e faça ajustes administrativos.')}<section class="card"><p class="muted">Carregando dados...</p></section>`;
  }
  const d = REAL.economia;
  return `${titulo('Economia de SkillCoins', 'Acompanhe a circulação de moedas virtuais e faça ajustes administrativos.')}
  <div class="grid">
    <div class="card"><div class="muted small">Total em circulação</div><div class="big num">${Number(d.totalCirculacao || 0).toFixed(1)} SC</div></div>
    <div class="card"><div class="muted small">Média por usuário</div><div class="big num">${Number(d.mediaPorUsuario || 0).toFixed(1)} SC</div></div>
    <div class="card"><div class="muted small">Usuários considerados</div><div class="big num">${d.totalUsuarios || 0}</div></div>
  </div>
  <div class="cols">
    <section class="card stack">
      <h2>Ajuste manual de SkillCoins</h2>
      <form class="stack" id="form-admin-ajuste-sc">
        <label>Usuário
          <select name="usuarioId" id="admin-ajuste-usuario" required onchange="const s=this.options[this.selectedIndex];const el=document.getElementById('admin-ajuste-saldo-atual');if(el&&s)el.textContent=Number(s.dataset.saldo||0).toFixed(1)+' SC';">
            ${(d.usuarios || []).map(u => `<option value="${u.id}" data-saldo="${Number(u.saldoHoras || 0)}">${esc(u.nome)}</option>`).join('')}
          </select>
        </label>
        <div class="row between" style="padding:10px 14px;border-radius:10px;background:#f4f7f6;border:1px solid #d9e1df;align-items:center">
          <span class="muted small">Saldo atual do usuário</span>
          <strong id="admin-ajuste-saldo-atual">${(d.usuarios && d.usuarios[0] ? Number(d.usuarios[0].saldoHoras || 0) : 0).toFixed(1)} SC</strong>
        </div>
        <label>Valor (positivo para bônus, negativo para estorno)
          <input type="number" step="0.5" name="valor" placeholder="Ex.: 2 ou -1" required>
        </label>
        <label>Motivo do ajuste
          <input type="text" name="motivo" maxlength="160" placeholder="Ex.: Bônus de suporte / correção" required>
        </label>
        <button class="btn">Aplicar ajuste</button>
      </form>
    </section>
    <section class="card stack">
      <h2>Últimas movimentações</h2>
      ${(d.movimentacoes || []).length ? `<ul class="list">
        ${d.movimentacoes.map(m => `<li>
          <div><strong>${esc(m.descricao || m.tipo)}</strong><div class="muted small">Usuário #${m.usuarioId} · ${m.criadaEm ? new Date(m.criadaEm).toLocaleDateString('pt-BR') : ''}</div></div>
          <span class="tag ${m.tipo === 'CREDITO' ? '' : 'coral'}">${m.tipo === 'CREDITO' ? '+' : '-'}${Number(m.valor).toFixed(1)} SC</span>
        </li>`).join('')}
      </ul>` : vazio('Nenhuma movimentação registrada ainda.')}
    </section>
  </div>`;
}

Object.assign(FORMS, {
  'form-admin-ajuste-sc': async fd => {
    const usuarioId = Number(fd.get('usuarioId'));
    const valor = Number(fd.get('valor'));
    const motivo = String(fd.get('motivo') || '').trim();
    if (!usuarioId || !valor || !motivo) { toast('Preencha todos os campos do ajuste.'); return; }
    await api('POST', '/api/admin/economia/ajustar', { usuarioId, valor, motivo });
    toast('Ajuste de SkillCoins aplicado com sucesso!');
    REAL.economia = null;
    REAL.auditoria = null;
    render();
  }
});

/* ---------- 4. Admin: Operação e Auditoria ---------- */
REAL.auditoria = null;
async function carregarAuditoriaAdmin() {
  try {
    REAL.auditoria = await api('GET', '/api/admin/auditoria');
    render();
  } catch (e) {
    toast(e.message || 'Erro ao carregar auditoria.');
  }
}

function paginaAdminAuditoria() {
  if (REAL.auditoria === null) {
    setTimeout(carregarAuditoriaAdmin, 0);
    return `${titulo('Auditoria e Relatórios', 'Histórico de ações administrativas, configurações e exportação de dados.')}<section class="card"><p class="muted">Carregando logs...</p></section>`;
  }
  const evs = REAL.auditoria || [];
  return `${titulo('Auditoria e Relatórios', 'Histórico de ações administrativas, parâmetros e exportação de dados.')}
  <div class="row between" style="gap:12px;flex-wrap:wrap;align-items:center">
    <span class="muted small">${evs.length} registro(s) recente(s)</span>
    <button type="button" class="btn ghost sm" data-a="admin-exportar-csv">Exportar relatório CSV (Usuários)</button>
  </div>
  <section class="card stack">
    <h2>Logs de auditoria</h2>
    ${evs.length ? `<ul class="list">
      ${evs.map(e => `<li>
        <div><strong>${esc(e.acao || '')}</strong><div class="muted small">${esc(e.detalhe || '')}</div></div>
        <div class="row" style="gap:8px;align-items:center">
          <span class="tag">${esc(e.tipo || 'Sistema')}</span>
          <span class="muted small">${e.data ? new Date(e.data).toLocaleDateString('pt-BR') : ''}</span>
        </div>
      </li>`).join('')}
    </ul>` : vazio('Nenhuma ação administrativa registrada ainda.')}
  </section>`;
}

Object.assign(ACOES, {
  'admin-exportar-csv': async () => {
    try {
      const r = await fetch('/api/admin/auditoria/exportar-csv', { headers: { Authorization: 'Bearer ' + lerToken() } });
      if (!r.ok) return toast('Não foi possível exportar o relatório.');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(await r.blob());
      a.download = 'relatorio-usuarios-habilia.csv';
      a.click();
      toast('Relatório CSV exportado.');
    } catch (e) {
      toast('Erro ao exportar CSV.');
    }
  }
});

window.addEventListener('hashchange', () => { render(); conferirSessao(); sincronizar(); });
render();
conferirSessao();
sincronizar();
})();


