(() => {
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => document.querySelector(s);
  const abertura = $('.abertura'), simbolo = $('.abertura__simbolo'), moeda = $('.moeda'),
        texto = $('.abertura__texto'), dica = $('.abertura__dica'), fundo = $('.abertura__fundo'),
        brilho = $('.abertura__brilho'), menu = $('#menu'), raio = $('.raio'), numero = $('.prova__num');
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const faixa = (p, a, b) => lim((p - a) / (b - a));
  const suave = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const sai = t => 1 - Math.pow(1 - t, 3);
  const fmt = v => '+' + Math.round(v).toLocaleString('pt-BR');

  const face = $('.moeda__face'), aura = $('.aura');

  // Raio: traçado irregular que desce do topo da tela, passa por trás do símbolo e segue até embaixo
  let tronco = [], galhos = [];
  function semente(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function quebra(p0, p1, desvio, n, rnd) {
    let pts = [p0, p1];
    for (let k = 0; k < n; k++) {
      const out = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
        const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
        const off = (rnd() - .5) * desvio;
        out.push([(x0 + x1) / 2 - dy / L * off, (y0 + y1) / 2 + dx / L * off], pts[i]);
      }
      pts = out; desvio *= .55;
    }
    return pts;
  }
  const d = pts => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
  function camadas(g, pts, inicio) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    el.innerHTML = ['halo', 'meio', 'nucleo'].map(c => `<path class="${c}" pathLength="1" d="${d(pts)}"/>`).join('');
    el.dataset.inicio = inicio; g.appendChild(el); return el;
  }
  function gerarRaio() {
    const W = innerWidth, H = innerHeight, rnd = semente(110);
    raio.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const gT = raio.querySelector('.raio__tronco'), gG = raio.querySelector('.raio__galhos');
    gT.innerHTML = gG.innerHTML = '';
    const cx = W / 2, cy = H / 2, esc = Math.min(1, W / 900);
    const topo = [cx + 170 * esc, -30], meio = [cx, cy], fim = [cx - 190 * esc, H + 30];
    const a = quebra(topo, meio, 140 * esc, 6, rnd), b = quebra(meio, fim, 160 * esc, 6, rnd);
    const pts = a.concat(b.slice(1));
    tronco = [camadas(gT, pts, 0)];
    galhos = [];
    [.18, .3, .62, .74].forEach((f, i) => {
      const o = pts[Math.floor(pts.length * f)], lado = i % 2 ? 1 : -1, L = (90 + rnd() * 110) * esc;
      const alvo = [o[0] + lado * L, o[1] + L * (.6 + rnd() * .5)];
      galhos.push(camadas(gG, quebra(o, alvo, 50 * esc, 4, rnd), f));
    });
  }

  // Entrada da medalha ao abrir (estilo conquista do Apple Watch): vem de longe girando e desacelera
  let intro = reduz ? 1 : 0, t0 = 0;
  const quart = t => 1 - Math.pow(1 - t, 4);
  function rodaIntro(agora) { intro = lim((agora - t0) / 1200); quadro(); if (intro < 1) requestAnimationFrame(rodaIntro); }


  // Energia no contorno externo da logo (pontos tirados do próprio arquivo da logo)
  const CONTORNO = [[52, 5], [637, 6], [676, 15], [703, 28], [748, 70], [773, 118], [785, 174], [782, 243], [763, 304], [812, 296], [813, 299], [692, 531], [426, 531], [295, 531], [28, 873], [39, 781], [84, 518], [77, 514], [7, 521], [63, 225], [62, 219], [5, 218]];
  function gerarAura() {
    const rnd = semente(7), n = CONTORNO.length;
    let area = 0; CONTORNO.forEach((p, i) => { const q = CONTORNO[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; });
    const sinal = area > 0 ? -1 : 1, OFF = 22;
    const fora = CONTORNO.map((p, i) => { // desloca cada vértice para fora pela média das normais
      const a = CONTORNO[(i - 1 + n) % n], b = CONTORNO[(i + 1) % n];
      const n1 = [(p[1] - a[1]), -(p[0] - a[0])], n2 = [(b[1] - p[1]), -(b[0] - p[0])];
      const l1 = Math.hypot(...n1) || 1, l2 = Math.hypot(...n2) || 1;
      let nx = n1[0] / l1 + n2[0] / l2, ny = n1[1] / l1 + n2[1] / l2; const l = Math.hypot(nx, ny) || 1;
      return [p[0] - sinal * nx / l * OFF, p[1] - sinal * ny / l * OFF]; });
    const denso = []; // pontos a cada ~14 unidades, com tremor elétrico
    fora.forEach((p, i) => { const q = fora[(i + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.max(1, Math.round(L / 14));
      for (let j = 0; j < k; j++) { const t = j / k, nx = -(q[1] - p[1]) / (L || 1), ny = (q[0] - p[0]) / (L || 1), tr = (rnd() - .5) * 9;
        denso.push([p[0] + (q[0] - p[0]) * t + nx * tr, p[1] + (q[1] - p[1]) * t + ny * tr]); } });
    denso.push(denso[0]);
    aura.innerHTML = ['halo', 'meio', 'nucleo'].map(c => `<path class="${c}" pathLength="1" d="${d(denso)}"/>`).join('');
  }
  gerarAura();

  function quadro() {
    const r = abertura.getBoundingClientRect();
    const total = abertura.offsetHeight - innerHeight;
    const p = reduz ? 1 : lim(-r.top / total);
    menu.classList.toggle('solido', r.bottom < innerHeight * .9 || p > .85);
    if (reduz) return;

    const ei = quart(intro);
    const giro = sai(faixa(p, 0, .42));                   // gira rápido e desacelera, como inércia
    const sobe = sai(faixa(p, .28, .55));
    const mobile = innerWidth < 760;
    // posição final: centralizado no espaço livre entre o menu e o texto
    const hBase = simbolo.offsetHeight, topoMenu = menu.offsetHeight + 14, topoTexto = texto.offsetTop - 18;
    const escF = Math.min(mobile ? .6 : .55, Math.max(.25, (topoTexto - topoMenu) / hBase));
    const dy = sobe * ((topoMenu + topoTexto) / 2 - innerHeight / 2);
    const esc = (.3 + .7 * ei) * (1 - sobe * (1 - escF));
    simbolo.style.transform = `translate(-50%, calc(-50% + ${dy.toFixed(1)}px)) scale(${esc})`;
    const ang = -900 * (1 - ei) + 720 * giro;
    moeda.style.transform = `rotateY(${ang}deg)`;
    // uma única logo: quando está de costas, desespelha para nunca aparecer invertida
    face.style.transform = Math.cos(ang * Math.PI / 180) < 0 ? 'scaleX(-1)' : 'none';
    simbolo.style.opacity = Math.min(1, ei * 3);


    // Raio cruza por cima do ícone, de cima a baixo
    const desce = sai(faixa(p, .06, .28));
    tronco.forEach(g => g.querySelectorAll('path').forEach(c => c.style.strokeDashoffset = 1 - desce));
    galhos.forEach(g => { const f = +g.dataset.inicio, k = sai(faixa(desce, f, f + .3));
      g.querySelectorAll('path').forEach(c => c.style.strokeDashoffset = 1 - k); });
    const pisca = p > .26 && p < .4 ? (Math.sin(p * 240) > -.2 ? 1 : .3) : 1;
    raio.style.opacity = (1 - faixa(p, .32, .44)) * pisca;

    // Quando o raio chega: energia percorre o contorno externo, por trás da logo
    const carga = faixa(p, .2, .48), flash = Math.sin(Math.PI * carga);
    const fimIntro = faixa(intro, .7, 1);
    const energia = Math.max(flash, Math.sin(Math.PI * fimIntro));
    aura.querySelectorAll('path').forEach(c => { c.style.opacity = (c.classList.contains('halo') ? .45 : .9) * energia;
      c.style.strokeDashoffset = -(carga * 1.6 + fimIntro * .8); });
    brilho.style.opacity = (.6 + .4 * flash - .35 * sobe) * ei;

    const t = sai(faixa(p, .3, .55));
    texto.style.opacity = t;
    texto.style.transform = `translateY(${(1 - t) * 26}px)`;
    texto.style.filter = t < 1 ? `blur(${(1 - t) * 10}px)` : 'none';
    texto.style.pointerEvents = t > .5 ? 'auto' : 'none';
    numero.textContent = fmt(2000 * sai(faixa(p, .34, .7)));
    dica.style.opacity = (1 - faixa(p, 0, .08)) * faixa(intro, .8, 1);
    fundo.style.opacity = .12 + .2 * t;
  }
  let pedido = false;
  const agenda = () => { if (!pedido) { pedido = true; requestAnimationFrame(() => { pedido = false; quadro(); }); } };
  addEventListener('scroll', agenda, { passive: true });
  addEventListener('resize', () => { gerarRaio(); agenda(); });
  const fixo = new URLSearchParams(location.search).get('intro'); // só para conferência
  if (fixo !== null) intro = +fixo;
  if (!reduz) { gerarRaio(); if (fixo === null) {
    // o giro só começa com a logo pronta; se ela falhar ou demorar demais, segue mesmo assim
    const logo = $('.moeda__logo'), espera = new Promise(r => setTimeout(r, 4000));
    Promise.race([logo.decode().catch(() => {}), espera]).then(() => { t0 = performance.now(); requestAnimationFrame(rodaIntro); });
  } }
  quadro();

  // Entradas suaves, com pequeno atraso entre irmãos
  const obs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, irmaos = [...el.parentElement.children].filter(c => c.classList.contains('revela'));
    el.style.setProperty('--atraso', Math.min(irmaos.indexOf(el), 5) * .08 + 's');
    el.classList.add('dentro'); obs.unobserve(el);
    const n = el.querySelector('[data-conta]'); if (n) conta(n);
  }), { threshold: .15, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.revela').forEach(el => obs.observe(el));

  function conta(n) {
    const alvo = +n.dataset.conta;
    if (reduz) { n.textContent = fmt(alvo); return; }
    const t0 = performance.now(), d = 1600;
    const passo = agora => { const k = sai(lim((agora - t0) / d)); n.textContent = fmt(alvo * k); if (k < 1) requestAnimationFrame(passo); };
    requestAnimationFrame(passo);
  }
})();
