(() => {
const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const html = document.documentElement, giam = matchMedia('(prefers-reduced-motion:reduce)').matches, TINH = giam && !html.classList.contains('bat');
const ng = (a, b) => a + Math.random() * (b - a), kep = (v, a, b) => Math.min(b, Math.max(a, v));

/* màn mở đầu: tự hết bằng CSS, chạm hoặc bấm phím thì bỏ qua */
const moDau = $('#mo-dau'); if (html.classList.contains('mo')) { const boQua = () => { html.classList.remove('mo'); moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); }; ['pointerdown', 'keydown', 'wheel'].forEach(k => addEventListener(k, boQua, { passive: true })); moDau.addEventListener('animationend', e => { if (e.target === moDau) { moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); } }); }

/* hiệu ứng luôn chạy; máy đang tắt hoạt ảnh thì có thêm nút để tắt */
if (giam) { const n = $('#hieuUng'); n.hidden = false; n.textContent = TINH ? 'Bật hiệu ứng' : 'Tắt hiệu ứng';
  n.onclick = () => { try { localStorage.setItem('hieu-ung', TINH ? '1' : '0') } catch (e) {} const u = new URL(location.href); u.searchParams.delete('hieuung'); if (TINH) u.searchParams.set('hieuung', '1'); u.hash = ''; location.href = u.href; }; }

/* đọc báo cáo ngay trong trang */
const hop = $('#hop'), kho = $('#hopTrang'); let nho = null, quaVT = false;
const tenTep = TEN.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/ /g, '-');
const moBai = (n, tr = 1) => { const [, ten, so] = BAI[n - 1]; $('#hopTen').textContent = `Bài ${n}. ${ten}`; const p = $('#hopPdf'); p.href = `assets/pdf/bai-${n}.pdf`; p.setAttribute('download', `${tenTep}-Bai-${n}.pdf`);
  $$('.hop-bai button').forEach(b => { const d = +b.dataset.bai === n; b.classList.toggle('dang', d); b.setAttribute('aria-pressed', d); });
  kho.replaceChildren(...Array.from({ length: so }, (_, i) => { const m = new Image(1240, 1754); m.loading = Math.abs(i + 1 - tr) < 2 ? 'eager' : 'lazy'; m.src = `assets/trang/b${n}-${i + 1}.webp`; m.alt = `Bài ${n}, trang ${i + 1} trên ${so}`; return m; }));
  if (!hop.open) { hop.showModal(); html.style.overflow = 'hidden'; if (!TINH && !quaVT) hop.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
  kho.scrollTop = tr > 1 ? kho.children[tr - 1].offsetTop - kho.offsetTop - 6 : 0; };
document.addEventListener('click', e => { const b = e.target.closest('[data-bai]'); if (!b) return; if (!hop.contains(b)) nho = b; const mo = () => moBai(+b.dataset.bai, +(b.dataset.trang || 1));
  if (TINH || hop.open || !document.startViewTransition) return mo();
  /* trang nhỏ lớn dần thành báo cáo */
  const o = b.closest('.bai'), tu = b.matches('.nho') ? b : o && $('.nho', o); if (!tu) return mo(); quaVT = true; tu.style.viewTransitionName = 'bao-cao';
  const t = document.startViewTransition(() => { tu.style.viewTransitionName = ''; hop.style.viewTransitionName = 'bao-cao'; mo(); }); t.finished.finally(() => { hop.style.viewTransitionName = tu.style.viewTransitionName = ''; quaVT = false; }); });
$('#hopDong').onclick = () => hop.close(); hop.addEventListener('close', () => { html.style.overflow = ''; kho.replaceChildren(); nho && nho.focus({ preventScroll: true }); });
hop.addEventListener('click', e => { if (e.target === hop) hop.close(); });
const xem = $('#xem'); $$('[data-anh]').forEach(b => b.onclick = () => { const m = $('img', xem); m.src = b.dataset.anh; m.alt = $('img', b).alt; xem.showModal(); }); $('#xemDong').onclick = () => xem.close(); xem.addEventListener('click', e => { if (e.target === xem) xem.close(); });

/* mục đang xem */
const muc = $$('#nav nav a'), phan = muc.map(a => $(a.hash)), ket = $('#ket'); let DO = null, cho = false, cuV = -2;
const doc = () => { cho = false; if (!DO) DO = [...phan, ket].map(e => e.getBoundingClientRect().top + scrollY); const g = scrollY + innerHeight * .5, v = g > DO[3] ? -1 : g > DO[2] ? 2 : g > DO[1] ? 1 : g > DO[0] ? 0 : -1; html.classList.toggle('da-cuon', scrollY > 40);
  if (v !== cuV) { cuV = v; muc.forEach((a, k) => a.classList.toggle('dang', k === v)); } };
const goi = () => { if (!cho) { cho = true; requestAnimationFrame(doc); } }; addEventListener('scroll', goi, { passive: true }); new ResizeObserver(() => { DO = null; goi(); }).observe(document.body); addEventListener('resize', () => { DO = null; goi(); }); doc();
$$('[data-tre] > *').forEach(e => e.style.setProperty('--i', [...e.parentNode.children].indexOf(e)));
/* chạm bầu trời cuối trang để thả đèn */
const tha = $('#tha'), nha = $('.den-dem'); tha.addEventListener('click', e => { const r = tha.getBoundingClientRect(), x = e.detail ? e.clientX - r.left : ng(.2, .8) * r.width, y = e.detail ? e.clientY - r.top : r.height * .7;
  for (let i = 0; i < 3; i++) { const s = document.createElement('span'), w = ng(34, 78), m = new Image(); m.src = `assets/img/den${i % 2 + 1}.webp`; m.alt = ''; s.append(m); s.style.cssText = `position:absolute;width:${w}px;left:${x - w / 2 + (i - 1) * 60}px;top:${y - w * .7 + ng(-30, 30)}px`; nha.append(s);
    const d = ng(-90, 90); s.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1) translate(0,-20px)', opacity: 1, offset: .08 }, { transform: `translate(${d * .6}px,${-y * .6}px) rotate(5deg)`, offset: .55 }, { transform: `translate(${d}px,${-y - 160}px) rotate(-4deg)`, opacity: .9 }], { duration: TINH ? 1 : ng(6500, 10500), easing: 'linear' }).onfinish = () => s.remove(); } if (nha.childElementCount > 60) nha.children[9].remove(); });

if (TINH) return;

/* chuyển động chỉ chạy ở phần đang trên màn hình */
html.classList.add('cd');
const xemVung = new IntersectionObserver(ds => ds.forEach(d => { d.target.classList.toggle('song', d.isIntersecting); if (d.intersectionRatio > .2 || d.intersectionRect.height > innerHeight * .34) d.target.classList.add('da'); }), { threshold: [0, .1, .21, .35] });
const vung = $$('.vung'); vung.forEach(e => xemVung.observe(e));
/* chuột: --mx --my của phần đang xem, từ -1 tới 1 */
let choC = false, mx = 0, my = 0; const theoChuot = []; addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (!choC && theoChuot.length) { choC = true; requestAnimationFrame(() => { choC = false; theoChuot.forEach(f => f(mx, my)); }); } }, { passive: true });
/* nghiêng theo chuột: đặt --rx --ry --px --py */
const nghieng = (e, q, k) => { e.addEventListener('pointermove', v => { if (v.pointerType === 'touch') return; const r = e.getBoundingClientRect(), x = (v.clientX - r.left) / r.width * 2 - 1, y = (v.clientY - r.top) / r.height * 2 - 1, s = q.style; s.setProperty('--ry', (x * k).toFixed(2) + 'deg'); s.setProperty('--rx', (-y * k).toFixed(2) + 'deg'); s.setProperty('--px', x.toFixed(3)); s.setProperty('--py', y.toFixed(3)); }); e.addEventListener('pointerleave', () => ['--rx', '--ry', '--px', '--py'].forEach(n => q.style.removeProperty(n))); };
/* cảnh đầu trang lệch lớp theo chuột */
const dau = $('#dau'); theoChuot.push((x, y) => { if (!dau.classList.contains('song')) return; dau.style.setProperty('--px', (x / innerWidth * 2 - 1).toFixed(3)); dau.style.setProperty('--py', (y / innerHeight * 2 - 1).toFixed(3)); });
/* tranh loang xong thì bỏ mặt nạ cho nhẹ */
$$('.tranh').forEach(t => { nghieng(t, t, 0); t.addEventListener('animationend', e => { if (e.animationName === 'loang') t.classList.add('xong'); }); });
/* giọt màu nước rơi theo chuột và nơi chạm */
const MAU = ['#5a9add', '#9cc6ee', '#79cfd6', '#2f6fbd', '#ffd27a']; let conGiot = 0, gx = 0, gy = 0;
const giot = (x, y, w, t) => { if (conGiot > 22) return; conGiot++; const d = document.createElement('i'); d.className = 'giot'; d.style.cssText = `left:${x - w / 2}px;top:${y - w / 2}px;width:${w}px;height:${w * ng(.8, 1.1)}px;background:${MAU[ng(0, 5) | 0]}`; document.body.append(d); d.animate([{ transform: 'scale(.15)', opacity: .5 }, { transform: 'scale(1)', opacity: .34, offset: .4 }, { transform: `scale(1.35) rotate(${ng(-40, 40)}deg)`, opacity: 0 }], { duration: t, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => { d.remove(); conGiot--; }; };
theoChuot.push((x, y) => { if (hop.open || Math.hypot(x - gx, y - gy) < 90) return; gx = x; gy = y; giot(x + ng(-16, 16), y + ng(-16, 16), ng(12, 34), 1100); });
addEventListener('pointerdown', e => { if (hop.open || e.target.closest('dialog,#tha')) return; for (let i = 0; i < 6; i++) { const a = ng(0, 6.3), r = i ? ng(24, 80) : 0; giot(e.clientX + Math.cos(a) * r, e.clientY + Math.sin(a) * r, i ? ng(8, 26) : 74, 1000); } }, { passive: true });

})();
