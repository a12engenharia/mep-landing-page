// Envia os formulários de lista de espera (MEP e Comunidade PP) para a Planilha Google
// "Lista de espera do site (MEP e Comunidade PP)", através de um Apps Script publicado como app da Web.
(function(){
  // TODO: colar aqui a URL do app da Web do Apps Script (termina em /exec)
  var SCRIPT_URL = '';

  function origem(){
    var p = new URLSearchParams(location.search);
    var u = ['utm_source','utm_medium','utm_campaign'].map(function(k){ return p.get(k); }).filter(Boolean).join(' / ');
    return (location.pathname + (u ? ' | ' + u : '')).slice(0, 200);
  }

  document.querySelectorAll('form[data-lista]').forEach(function(form){
    var wrap = form.closest('.form-wrap');
    var btn = form.querySelector('button[type=submit]');
    var err = form.querySelector('.err');
    form.addEventListener('submit', function(e){
      e.preventDefault();
      if (form.querySelector('.hp input').value) return; // robô
      var f = new FormData(form);
      var body = {
        lista: form.getAttribute('data-lista'),
        nome: (f.get('nome') || '').trim().slice(0,120),
        email: (f.get('email') || '').trim().toLowerCase().slice(0,200),
        whatsapp: (f.get('whatsapp') || '').replace(/\D/g, '').slice(0,15),
        profissao: f.get('profissao') || '',
        momento: f.get('momento') || '',
        origem: origem()
      };
      btn.disabled = true; err.style.display = 'none';
      if (!SCRIPT_URL){ err.style.display = 'block'; btn.disabled = false; return; }
      // text/plain evita a checagem de CORS; o Apps Script lê o JSON do corpo.
      fetch(SCRIPT_URL, { method:'POST', mode:'no-cors', headers:{ 'Content-Type':'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
        .then(function(){
          wrap.classList.add('done');
          if (window.fbq) try{ fbq('track','Lead'); }catch(_){}
        })
        .catch(function(){ err.style.display = 'block'; btn.disabled = false; });
    });
  });
})();
