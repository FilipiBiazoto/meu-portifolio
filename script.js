{
const $ = id => document.getElementById(id);
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const espera = ms => new Promise(r => setTimeout(r, ms));

/* Assistente de voz: a onda muda conforme quem está falando */
const N = 56, onda = $('onda');
onda.innerHTML = '<i></i>'.repeat(N);
const barras = [...onda.children];
const desenha = (forca, t) => barras.forEach((b, i) => {
  const x = i / (N - 1), envelope = Math.sin(Math.PI * x);
  const v = Math.abs(Math.sin(i * .55 + t * 5) * .6 + Math.sin(i * .21 - t * 3.2) * .4);
  b.style.setProperty('--h', Math.max(.04, v * envelope * forca).toFixed(3));
});
let forca = .45;
desenha(forca, 1);
const anima = async (ms, f) => {
  if (calmo) { desenha(f, 1); return espera(ms); }
  const ini = performance.now();
  while (performance.now() - ini < ms) { desenha(f, performance.now() / 1000); await espera(70); }
};
const conversas = [
  ['Olá ESP, por que o céu é azul?', 'Porque o ar espalha mais a luz azul do sol do que as outras cores.'],
  ['Olá ESP, quantos minutos tem um dia?', 'Um dia tem 1.440 minutos.'],
  ['Olá ESP, qual é o maior planeta do Sistema Solar?', 'É Júpiter, um gigante gasoso.']
];
let vez = 0;
$('simular').addEventListener('click', async e => {
  const botao = e.currentTarget, falas = $('falas'), etapas = [...$('etapas').children];
  const [pergunta, resposta] = conversas[vez++ % conversas.length];
  const etapa = n => etapas.forEach((li, i) => li.classList.toggle('ativa', i === n));
  const fala = (texto, classe) => { const p = document.createElement('p'); p.className = classe; p.textContent = texto; falas.append(p); };
  botao.disabled = true; falas.replaceChildren();
  etapa(0); await anima(900, .5);
  etapa(1); fala(pergunta, 'eu'); await anima(1700, 1);
  etapa(2); await anima(1000, .12);
  etapa(3); fala(resposta, 'esp'); await anima(2400, .85);
  etapa(-1); desenha(.45, 1);
  botao.textContent = 'Fazer outra pergunta'; botao.disabled = false;
});

/* Agendamento: só um dos dois pedidos fica com a vaga */
$('disputar').addEventListener('click', async e => {
  const botao = e.currentTarget, pessoas = [...document.querySelectorAll('.pessoa')], vaga = $('vaga');
  const texto = (p, t) => p.querySelector('span').textContent = t;
  botao.disabled = true;
  pessoas.forEach(p => { p.className = 'pessoa indo'; texto(p, 'enviando'); });
  vaga.textContent = 'conferindo';
  await espera(800);
  const g = Math.random() < .5 ? 0 : 1;
  pessoas[g].className = 'pessoa ganhou'; texto(pessoas[g], 'confirmada');
  pessoas[1 - g].className = 'pessoa perdeu'; texto(pessoas[1 - g], 'escolhe outro horário');
  vaga.textContent = 'com ' + pessoas[g].dataset.p;
  botao.textContent = 'Tentar de novo'; botao.disabled = false;
});

/* Estacionamento */
const cores = ['#ffc53a', '#a9d3ff', '#ff8f73', '#bfeed6'];
$('vagas').innerHTML = cores.map((c, i) => `<button type="button" aria-pressed="${i === 1}" aria-label="Vaga ${i + 1}"><i></i>
<svg viewBox="0 0 60 110" aria-hidden="true"><rect x="4" y="4" width="52" height="102" rx="16" fill="${c}"/><path d="M12 34q18-10 36 0l-4 14H16zM16 82h28l3 12q-17 6-34 0z" fill="#1d2126"/></svg></button>`).join('');
const conta = () => {
  const livres = document.querySelectorAll('.vagas [aria-pressed=false]').length;
  $('placar').textContent = livres === 0 ? 'Lotado' : livres === 1 ? '1 vaga livre' : livres + ' vagas livres';
};
$('vagas').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); conta();
});
conta();

/* Mini navegador */
const mostra = () => { $('pagina').srcdoc = '<style>body{font:17px/1.5 system-ui,sans-serif;margin:20px;color:#0c1c3a}h1{line-height:1.1;margin-top:0}</style>' + $('codigo').value; };
$('codigo').addEventListener('input', mostra); mostra();

/* Rede neural: camadas cada vez menores */
const grade = (x, n, lado, cor) => {
  let s = ''; const c = lado / n, y = 115 - lado / 2;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const d = Math.hypot(i - n / 2 + .5, j - n / 2 + .5) / (n / 2);
    s += `<rect x="${x + i * c}" y="${y + j * c}" width="${c - 1.5}" height="${c - 1.5}" fill="${cor}" opacity="${Math.max(.12, 1 - d * .85).toFixed(2)}"/>`;
  }
  return s;
};
$('rede').innerHTML = grade(0, 14, 196, '#3a2a00') + grade(222, 7, 112, '#3a2a00') + grade(358, 4, 60, '#3a2a00')
  + '<text x="482" y="146" text-anchor="middle" fill="#3a2a00" style="font-size:88px;font-weight:850">A</text>';
}
