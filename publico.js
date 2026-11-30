// Páginas públicas do Ultramacho. Lê a função `publico` (só dados públicos) e monta a tela com textContent (sem HTML do usuário).
var API = 'https://ivmgxraaofmmxvdkuahn.supabase.co/functions/v1/publico';
function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
function get(url) { return fetch(url).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, status: r.status, j: j }; }); }); }
function dur(s) { if (!s) return null; var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = Math.round(s % 60); if (h) return h + ' h ' + String(m).padStart(2, '0') + ' min'; if (m) return m + ' min ' + String(x).padStart(2, '0') + ' s'; return x + ' s'; }
function km(m) { return m ? (m / 1000).toFixed(m >= 10000 ? 1 : 2).replace('.', ',') + ' km' : null; }
function ritmo(m, s) { if (!m || !s || m < 100) return null; var p = s / (m / 1000); return Math.floor(p / 60) + ':' + String(Math.round(p % 60)).padStart(2, '0') + ' /km'; }
function data(iso) { try { return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }); } catch (e) { return ''; } }
function numeros(t) {
  if (!t) return [];
  var o = [];
  if (t.distancia_m) o.push(['Distância', km(t.distancia_m)]);
  if (t.distancia_m && t.duracao_s && (t.esporte_key === 'corrida' || t.esporte_key === 'trilha')) o.push(['Ritmo', ritmo(t.distancia_m, t.duracao_s)]);
  if (t.volume_kg) o.push(['Volume', t.volume_kg.toLocaleString('pt-BR') + ' kg']);
  if (t.duracao_s) o.push(['Tempo', dur(t.duracao_s)]);
  if (t.calorias) o.push(['Calorias', t.calorias + ' kcal']);
  return o.filter(function (n) { return n[1]; });
}
function avatar(nome, foto) { var a = el('div', 'avatar'); if (foto) { var i = el('img'); i.src = foto; i.alt = ''; a.appendChild(i); } else a.textContent = (nome || '?').trim().charAt(0).toUpperCase(); return a; }
function cta(root) {
  var c = el('div', 'card cta');
  c.appendChild(el('h2', null, 'Treine junto no Ultramacho'));
  c.appendChild(el('p', 'sub', 'A rede social dos atletas amadores: academia, CrossFit, corrida, trilha e ciclismo. O app está em teste fechado e chega às lojas em breve.'));
  var a = el('a', 'btn', 'Abrir no app'); a.href = 'ultramacho://'; c.appendChild(a);
  root.appendChild(c);
}
function erro(root, titulo, texto) { var c = el('div', 'card erro'); c.appendChild(el('h1', null, titulo)); c.appendChild(el('p', 'sub', texto)); root.appendChild(c); cta(root); }
function topo(root) {
  var l = el('img', 'logo light'); l.src = 'assets/lockup_light.png'; l.alt = 'Ultramacho';
  var d = el('img', 'logo dark'); d.src = 'assets/lockup_dark.png'; d.alt = 'Ultramacho';
  root.appendChild(l); root.appendChild(d);
}
function statsBox(t) {
  var n = numeros(t); if (!n.length) return null;
  var s = el('div', 'stats'); n.forEach(function (x) { var d = el('div'); d.appendChild(el('b', null, x[1])); d.appendChild(el('span', null, x[0])); s.appendChild(d); }); return s;
}

function paginaPerfil() {
  var root = document.getElementById('app'); topo(root);
  var u = (new URLSearchParams(location.search).get('u') || '').replace(/^@/, '');
  if (!u) return erro(root, 'Perfil não informado', 'Use o link compartilhado pelo atleta.');
  get(API + '?tipo=perfil&u=' + encodeURIComponent(u)).then(function (r) {
    if (!r.ok) return erro(root, 'Perfil não encontrado', 'Esse perfil não existe ou não é público.');
    var p = r.j.perfil; document.title = p.nome + ' (@' + p.usuario + ') · Ultramacho';
    var c = el('div', 'card'); var h = el('div', 'head'); h.appendChild(avatar(p.nome, p.foto));
    var w = el('div'); w.appendChild(el('h1', null, p.nome)); w.appendChild(el('p', 'sub', '@' + p.usuario)); h.appendChild(w); c.appendChild(h);
    if (p.bio) c.appendChild(el('p', null, p.bio));
    if (p.esportes && p.esportes.length) { var ch = el('div', 'chips'); p.esportes.forEach(function (e) { ch.appendChild(el('span', 'chip', e)); }); c.appendChild(ch); }
    var ct = el('div', 'counts'); [['Posts', p.posts], ['Seguidores', p.seguidores], ['Seguindo', p.seguindo]].forEach(function (x) { var d = el('div'); d.appendChild(el('b', null, String(x[1]))); d.appendChild(el('span', null, x[0])); ct.appendChild(d); }); c.appendChild(ct);
    root.appendChild(c);
    if (r.j.posts.length) {
      var g = el('div', 'card'); g.appendChild(el('h2', null, 'Últimos posts')); var grid = el('div', 'grid');
      r.j.posts.forEach(function (x) {
        var a = el('a', 'tile'); a.href = 'post.html?id=' + encodeURIComponent(x.id);
        if (x.midia && x.midia.tipo === 'imagem') { var i = el('img'); i.src = x.midia.url; i.alt = ''; i.loading = 'lazy'; a.appendChild(i); if (x.treino) a.appendChild(el('span', 'tag', x.treino.esporte)); }
        else a.appendChild(el('div', 'txt', (x.texto || (x.treino ? x.treino.esporte : 'Post')).slice(0, 110)));
        grid.appendChild(a);
      }); g.appendChild(grid); root.appendChild(g);
    }
    cta(root);
  }).catch(function () { erro(root, 'Sem conexão', 'Não deu para carregar agora. Tente de novo em instantes.'); });
}

function paginaPost() {
  var root = document.getElementById('app'); topo(root);
  var id = new URLSearchParams(location.search).get('id') || '';
  if (!id) return erro(root, 'Post não informado', 'Use o link compartilhado pelo atleta.');
  get(API + '?tipo=post&id=' + encodeURIComponent(id)).then(function (r) {
    if (!r.ok) return erro(root, 'Post não encontrado', 'Esse post não existe ou não é público.');
    var p = r.j.post, a = r.j.autor; document.title = a.nome + ' no Ultramacho';
    var c = el('div', 'card'); var h = el('div', 'head'); h.appendChild(avatar(a.nome, a.foto));
    var w = el('div'); var t = el('h1', null, a.nome); w.appendChild(t);
    var s = el('p', 'sub'); var l = el('a', null, '@' + a.usuario); l.href = 'perfil.html?u=' + encodeURIComponent(a.usuario); s.appendChild(l); s.appendChild(document.createTextNode(' · ' + data(p.criado_em))); w.appendChild(s); h.appendChild(w); c.appendChild(h);
    if (p.texto) c.appendChild(el('p', 'texto', p.texto));
    if (p.midia && p.midia.length) { var m = el('div', 'media'); p.midia.forEach(function (x) { if (x.tipo === 'video') { var v = el('video'); v.src = x.url; v.controls = true; v.playsInline = true; m.appendChild(v); } else { var i = el('img'); i.src = x.url; i.alt = 'Foto do post'; i.loading = 'lazy'; m.appendChild(i); } }); c.appendChild(m); }
    var sb = statsBox(p.treino); if (sb) c.appendChild(sb);
    c.appendChild(el('p', 'sub', p.curtidas + ' ' + (p.curtidas === 1 ? 'força' : 'forças') + ' · ' + p.comentarios + ' ' + (p.comentarios === 1 ? 'comentário' : 'comentários')));
    root.appendChild(c); cta(root);
  }).catch(function () { erro(root, 'Sem conexão', 'Não deu para carregar agora. Tente de novo em instantes.'); });
}

// Convite (grupo): abre o app no Android pelo "intent" (com volta para esta página se o app não estiver instalado).
function paginaConvite(tipo) {
  var root = document.getElementById('app'); topo(root);
  var q = new URLSearchParams(location.search);
  var id = (q.get('id') || '').replace(/[^0-9a-f-]/gi, '');
  var nome = (q.get('n') || '').slice(0, 80);
  var c = el('div', 'card');
  if (!id) { erro(root, 'Convite inválido', 'Peça um novo link para quem te convidou.'); return; }
  c.appendChild(el('h1', null, nome ? 'Convite para o grupo "' + nome + '"' : 'Convite para um grupo'));
  c.appendChild(el('p', 'sub', 'Toque no botão para abrir o grupo no app Ultramacho e entrar.'));
  var caminho = tipo + '/' + id;
  var android = /android/i.test(navigator.userAgent);
  var a = el('a', 'btn', 'Abrir no app');
  a.href = android ? 'intent://' + caminho + '#Intent;scheme=ultramacho;package=br.com.ultramacho.app;S.browser_fallback_url=' + encodeURIComponent(location.href + '&semapp=1') + ';end' : 'ultramacho://' + caminho;
  c.appendChild(a);
  if (q.get('semapp')) c.appendChild(el('p', 'sub', 'Parece que o app ainda não está instalado neste celular. O Ultramacho está em teste: peça o arquivo de instalação (APK) para quem te convidou.'));
  else c.appendChild(el('p', 'sub', 'Ainda não tem o app? Ele está em teste: peça o arquivo de instalação (APK) para quem te convidou.'));
  root.appendChild(c);
  if (android && !q.get('semapp')) setTimeout(function () { location.href = a.href; }, 400);
}

// Página genérica "abrir no app": ?p=<caminho do app>&t=<título>. Ex.: p=desafio/<id>, p=live/<id>, p=treino/importar?codigo=X.
function paginaAbrir() {
  var q = new URLSearchParams(location.search);
  var p = (q.get('p') || '').replace(/^\/+/, '');
  if (!/^[a-z-]+(\/[A-Za-z0-9-]+)*(\?[A-Za-z0-9=&_.%-]*)?$/.test(p)) { var r = document.getElementById('app'); topo(r); erro(r, 'Link inválido', 'Peça um novo link para quem te convidou.'); return; }
  abrirCaminho(p, (q.get('t') || '').slice(0, 80) || 'Convite do Ultramacho', q.get('semapp'));
}
function abrirCaminho(caminho, titulo, semapp) {
  var root = document.getElementById('app'); topo(root);
  var c = el('div', 'card');
  c.appendChild(el('h1', null, titulo));
  c.appendChild(el('p', 'sub', 'Toque no botão para abrir no app Ultramacho.'));
  var android = /android/i.test(navigator.userAgent);
  var volta = location.href + (location.search ? '&' : '?') + 'semapp=1';
  var a = el('a', 'btn', 'Abrir no app');
  a.href = android ? 'intent://' + caminho + '#Intent;scheme=ultramacho;package=br.com.ultramacho.app;S.browser_fallback_url=' + encodeURIComponent(volta) + ';end' : 'ultramacho://' + caminho;
  c.appendChild(a);
  c.appendChild(el('p', 'sub', semapp ? 'Parece que o app ainda não está instalado neste celular. O Ultramacho está em teste: peça o arquivo de instalação (APK) para quem te convidou.' : 'Ainda não tem o app? Ele está em teste: peça o arquivo de instalação (APK) para quem te convidou.'));
  root.appendChild(c);
  if (android && !semapp) setTimeout(function () { location.href = a.href; }, 400);
}

// Vitrine do profissional ou da página (Espaço/Marca): pro.html?u=<usuario>. Só campos públicos de perfis aprovados.
var ROTULO_SELO = { treinador: 'Treinador', espaco: 'Espaço', criador: 'Criador', marca: 'Marca', saude: 'Saúde' };
var ROTULO_ESP = { nutricionista: 'Nutricionista', nutrologo: 'Nutrólogo', medico_esporte: 'Médico do esporte', fisioterapeuta: 'Fisioterapeuta', psicologo_esporte: 'Psicólogo do esporte' };
var ROTULO_ATENDE = { online: 'Atende online', presencial: 'Atende presencial', ambos: 'Atende online e presencial' };
function paginaPro() {
  var root = document.getElementById('app'); topo(root);
  var u = (new URLSearchParams(location.search).get('u') || '').replace(/^@/, '');
  if (!u) return erro(root, 'Perfil não informado', 'Use o link compartilhado pelo profissional.');
  get(API + '?tipo=pro&u=' + encodeURIComponent(u)).then(function (r) {
    if (!r.ok) return erro(root, 'Perfil não encontrado', 'Esse perfil profissional não existe ou não está ativo.');
    var p = r.j.pro; document.title = p.nome + ' (@' + p.usuario + ') · Ultramacho';
    var c = el('div', 'card');
    if (p.capa) { var cp = el('img', 'capa'); cp.src = p.capa; cp.alt = ''; c.appendChild(cp); }
    var h = el('div', 'head'); h.appendChild(avatar(p.nome, p.foto));
    var w = el('div'); w.appendChild(el('h1', null, p.nome));
    var nota = p.avaliacoes && p.avaliacoes.media ? ' · ★ ' + String(p.avaliacoes.media).replace('.', ',') + ' (' + p.avaliacoes.total + ')' : '';
    w.appendChild(el('p', 'sub', '@' + p.usuario + nota)); h.appendChild(w); c.appendChild(h);
    var selos = el('div', 'chips');
    (p.selos || []).forEach(function (s) { selos.appendChild(el('span', 'chip', ROTULO_SELO[s] || s)); });
    (p.especialidades || []).forEach(function (s) { selos.appendChild(el('span', 'chip', ROTULO_ESP[s] || s)); });
    if (selos.childNodes.length) c.appendChild(selos);
    if (p.apresentacao || p.bio) c.appendChild(el('p', 'texto', p.apresentacao || p.bio));
    var info = [];
    if (p.esportes && p.esportes.length) info.push(p.esportes.join(' · '));
    if (p.atende && ROTULO_ATENDE[p.atende]) info.push(ROTULO_ATENDE[p.atende]);
    if (p.endereco) info.push(p.endereco); else if (p.regiao) info.push('Região: ' + p.regiao);
    if (p.preco) info.push(p.preco);
    info.forEach(function (t) { c.appendChild(el('p', 'sub', t)); });
    var links = el('div', 'acoes');
    if (p.whatsapp) { var wa = el('a', 'btn', 'Falar no WhatsApp'); wa.href = 'https://wa.me/' + p.whatsapp; wa.rel = 'noopener'; links.appendChild(wa); }
    if (p.instagram) { var ig = el('a', 'btn sec', 'Instagram'); ig.href = 'https://instagram.com/' + String(p.instagram).replace(/^@/, '').replace(/[^A-Za-z0-9._]/g, ''); ig.rel = 'noopener'; links.appendChild(ig); }
    if (p.site && /^https:\/\//i.test(p.site)) { var st = el('a', 'btn sec', 'Site'); st.href = p.site; st.rel = 'noopener nofollow'; links.appendChild(st); }
    if (links.childNodes.length) c.appendChild(links);
    root.appendChild(c);
    var av = p.avaliacoes && p.avaliacoes.itens || [];
    if (av.length) {
      var a = el('div', 'card'); a.appendChild(el('h2', null, 'Avaliações'));
      av.forEach(function (x) { var d = el('div', 'aval'); d.appendChild(el('b', null, '★'.repeat(Math.max(1, Math.min(5, x.nota || 0))) + ' ' + (x.autor || 'Atleta'))); if (x.texto) d.appendChild(el('p', 'sub', x.texto)); a.appendChild(d); });
      root.appendChild(a);
    }
    cta(root);
  }).catch(function () { erro(root, 'Sem conexão', 'Não deu para carregar agora. Tente de novo em instantes.'); });
}
