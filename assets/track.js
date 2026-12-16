// Medição do site: Vercel Web Analytics (visitas) + Pixel do Meta (anúncios e remarketing).
(function(){
  // >>> Cole aqui o ID do Pixel do Meta (só números). Vazio = Pixel desligado.
  var PIXEL_ID = '';

  // Vercel Web Analytics
  window.va = window.va || function(){ (window.vaq = window.vaq || []).push(arguments); };
  var va = document.createElement('script');
  va.defer = true; va.src = '/_vercel/insights/script.js';
  document.head.appendChild(va);

  // Pixel do Meta
  if (PIXEL_ID) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', PIXEL_ID);
    fbq('track', 'PageView');
  }

  // Clique em um checkout da Hotmart = início de compra
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href*="pay.hotmart.com"]');
    if (!a) return;
    var nome = (a.querySelector('h3') || a).textContent.trim().slice(0, 100);
    if (window.fbq) try{ fbq('track', 'InitiateCheckout', { content_name: nome }); }catch(_){}
  }, true);
})();
