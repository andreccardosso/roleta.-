(function () {
  'use strict';
  var R = window.Roleta45;
  var store = null;
  try { store = window.localStorage; store.getItem('x'); } catch (e) { store = null; }
  var mem = {};
  if (!store) store = { getItem: function (k) { return k in mem ? mem[k] : null; }, setItem: function (k, v) { mem[k] = v; } };

  var data = R.load(store);
  var $ = function (id) { return document.getElementById(id); };
  var board = $('board'), results = $('results'), msg = $('msg'), hist = $('history');

  function fmtDeg(d) { return (Math.round(d * 10) / 10).toString().replace('.', ',') + '°'; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  // Painel 0–36 (zero verde em largura total, depois 1–36 em 6 colunas)
  var btns = {};
  for (var n = 0; n <= 36; n++) {
    (function (n) {
      var b = el('button', 'n ' + R.colorOf(n), String(n));
      b.type = 'button'; b.setAttribute('aria-label', 'Número ' + n);
      b.addEventListener('click', function () { choose(n); });
      btns[n] = b; board.appendChild(b);
    })(n);
  }

  function choose(n) {
    data = R.select(data, n);
    R.save(store, data);
    render();
    if (navigator.vibrate) { try { navigator.vibrate(15); } catch (e) {} }
  }

  function renderResults(p) {
    results.textContent = ''; msg.hidden = true;
    Object.keys(btns).forEach(function (k) { btns[k].classList.remove('sel', 'hit'); });
    if (!p) { results.appendChild(el('div', 'card empty', 'Toque no número que acabou de sair')); return; }
    btns[p.n].classList.add('sel');
    for (var i = 0; i < R.NEEDED; i++) {
      var it = p.picks[i];
      if (it) {
        var c = el('div', 'card');
        var num = el('div', 'num ' + R.colorOf(it.result), String(it.result));
        num.style.background = ({ red: 'var(--red)', black: 'var(--black)', green: 'var(--green)' })[R.colorOf(it.result)];
        c.appendChild(num);
        c.appendChild(el('div', 'op', 'Setor ' + it.sector + ' · ' + p.n + ' − ' + it.op));
        c.appendChild(el('div', 'deg', fmtDeg(it.deg) + ' da entrada'));
        results.appendChild(c);
        btns[it.result].classList.add('hit');
      } else {
        var d = el('div', 'card dead'); d.appendChild(el('div', 'num', '—')); d.appendChild(el('div', 'deg', 'sem referência'));
        results.appendChild(d);
      }
    }
    if (p.discarded.length) {
      results.appendChild(el('div', 'disc', 'Operações consumidas sem resultado: ' + p.discarded.map(function (x) {
        return '−' + x.op + ' → ' + x.result + ' (' + (x.sector || 'fora das janelas') + ')';
      }).join(' · ')));
    }
    if (!p.ok) {
      msg.textContent = 'Não foi possível preencher os três setores com as operações restantes deste ciclo. Nenhuma subtração foi repetida nem a janela ampliada. Setores faltantes: ' + p.missingSectors.join(', ') + '';
      msg.hidden = false;
    }
  }

  function render() {
    var h = data.history, last = h.length ? h[h.length - 1] : null;
    $('last').textContent = last ? last.n : '—';
    $('used').textContent = R.usedCount(data.state) + '/10';
    $('cycle').textContent = data.state.remaining.length === 0 ? (data.state.cycle + 1) : data.state.cycle;
    $('undo').disabled = !h.length;
    renderResults(last);
    $('hcount').textContent = h.length ? '(' + h.length + ')' : '';
    hist.textContent = '';
    h.slice(-30).reverse().forEach(function (p) {
      var li = el('li', p.ok ? '' : 'fail');
      var b = el('b', null, String(p.n));
      li.appendChild(b);
      var parts = p.picks.map(function (x) { return x.result + ' (−' + x.op + ')'; });
      li.appendChild(document.createTextNode(' → ' + (parts.length ? parts.join(' · ') : 'nenhuma') + (p.ok ? '' : ' ⚠ incompleto') + '  · ciclo ' + p.cycle));
      hist.appendChild(li);
    });
  }

  $('undo').addEventListener('click', function () { data = R.undo(data); R.save(store, data); render(); });
  $('restart').addEventListener('click', function () {
    if (!window.confirm('Iniciar um novo ciclo das dez operações? O histórico será mantido.')) return;
    data = R.restartCycle(data); R.save(store, data); render();
  });

  R.save(store, data);
  render();
})();
