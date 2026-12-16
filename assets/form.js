// Envia os formulários de lista de espera (MEP e Comunidade PP) para /api/lead,
// que guarda cada inscrição no armazenamento privado da Vercel do site.
(function(){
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
      var f = new FormData(form);
      var body = {
        lista: form.getAttribute('data-lista'),
        nome: (f.get('nome') || '').trim(),
        email: (f.get('email') || '').trim(),
        whatsapp: f.get('whatsapp') || '',
        profissao: f.get('profissao') || '',
        momento: f.get('momento') || '',
        origem: origem(),
        site: f.get('site') || ''
      };
      btn.disabled = true; err.style.display = 'none';
      fetch('/api/lead', { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify(body) })
        .then(function(r){
          if (!r.ok) throw new Error(r.status);
          wrap.classList.add('done');
          if (window.fbq) try{ fbq('track','Lead',{ content_name: body.lista }); }catch(_){}
        })
        .catch(function(){ err.style.display = 'block'; btn.disabled = false; });
    });
  });
})();
