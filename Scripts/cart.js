// Carrinho guardado no navegador (localStorage). Usado pelas páginas de produtos, produto e carrinho.
window.Carrinho = (function () {
    'use strict';
    var CHAVE = 'caomania_carrinho';
  
  
    function ler() {
      try {
        var c = JSON.parse(localStorage.getItem(CHAVE) || '[]');
        return Array.isArray(c) ? c.filter(function (x) { return x && x.id != null && x.qtd > 0; }) : [];
      } catch (e) { return []; }
    }
    function gravar(c) {
      try { localStorage.setItem(CHAVE, JSON.stringify(c)); return true; } catch (e) { return false; }
    }
    function achar(c, id) { return c.filter(function (x) { return String(x.id) === String(id); })[0]; }
  
  
    return {
      ler: ler,
      adicionar: function (id, qtd) {
        var c = ler(), item = achar(c, id);
        if (item) item.qtd = Math.min(99, item.qtd + qtd); else c.push({ id: Number(id), qtd: Math.min(99, qtd) });
        return gravar(c);
      },
      definir: function (id, qtd) {
        var c = ler(), item = achar(c, id);
        if (item) item.qtd = Math.max(1, Math.min(99, qtd));
        return gravar(c);
      },
      remover: function (id) {
        return gravar(ler().filter(function (x) { return String(x.id) !== String(id); }));
      },
      limpar: function () { return gravar([]); }
    };
  })();