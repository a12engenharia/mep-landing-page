// Envia os formulários de lista de espera (MEP e Comunidade PP) para o Supabase.
// A tabela public.lista_espera aceita apenas INSERT anônimo (RLS); ninguém consegue ler pelo site.
(function(){
  var URL = 'https://rybziuunmcxvlmxqalgr.supabase.co/rest/v1/lista_espera';
  var KEY = 'sb_publishable_5hn-1TLIJ-MPRQ9PU3ubPw_RAMs8E6-';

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
        nome: (f.get('nome') || '').trim(),
        email: (f.get('email') || '').trim().toLowerCase(),
        whatsapp: (f.get('whatsapp') || '').replace(/[^\d+]/g, '') || null,
        profissao: f.get('profissao') || null,
        momento: f.get('momento') || null,
        origem: origem()
      };
      if (body.whatsapp && body.whatsapp.length < 8) body.whatsapp = null;
      btn.disabled = true; err.style.display = 'none';
      fetch(URL, {
        method:'POST',
        headers:{ 'apikey':KEY, 'Content-Type':'application/json', 'Prefer':'return=minimal' },
        body: JSON.stringify(body)
      }).then(function(r){
        if (!r.ok) throw new Error(r.status);
        wrap.classList.add('done');
        if (window.fbq) try{ fbq('track','Lead'); }catch(_){}
      }).catch(function(){
        err.style.display = 'block';
        btn.disabled = false;
      });
    });
  });
})();
