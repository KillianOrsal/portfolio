/* Burger menu */
const burger = document.getElementById('burger');
const mainNav = document.getElementById('mainNav');
if (burger) {
  burger.addEventListener('click', () => {
    const open = mainNav.style.display === 'flex';
    mainNav.style.display = open ? 'none' : 'flex';
    burger.setAttribute('aria-expanded', String(!open));
  });
}

/* Footer year */
const y = document.getElementById('year');
if (y) y.textContent = new Date().getFullYear();

/* Typing effect */
const typingEl = document.querySelector('.typing');
if (typingEl) {
  const phrases = typingEl.dataset.text.split('·').map(s => s.trim());
  let i = 0, j = 0, erase = false;
  let display = '';
  function step(){
    const target = phrases[i];
    if (!erase) {
      display = target.slice(0, j++);
      if (j > target.length + 12) erase = true;
    } else {
      display = target.slice(0, j--);
      if (j <= 0){ erase = false; i = (i+1) % phrases.length; }
    }
    typingEl.textContent = display;
    requestAnimationFrame(step);
  }
  step();
}

/* Canvas background — subtle dev grid/particles */
const canvas = document.getElementById('bgCanvas');
if (canvas) {
  const ctx = canvas.getContext('2d');
  let dpr = window.devicePixelRatio || 1;
  function resize(){
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
  }
  window.addEventListener('resize', resize);
  resize();

  const dots = Array.from({length: 90}, ()=>({
    x: Math.random()*canvas.width,
    y: Math.random()*canvas.height,
    vx: (Math.random()-0.5)*0.2*dpr,
    vy: (Math.random()-0.5)*0.2*dpr
  }));

  function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = '#93a7ff22';
    ctx.strokeStyle = '#93a7ff15';
    dots.forEach((a, idx)=>{
      a.x += a.vx; a.y += a.vy;
      if (a.x<0||a.x>canvas.width) a.vx*=-1;
      if (a.y<0||a.y>canvas.height) a.vy*=-1;
      ctx.beginPath();
      ctx.arc(a.x, a.y, 2*dpr, 0, Math.PI*2);
      ctx.fill();
      for (let j=idx+1;j<dots.length;j++){
        const b = dots[j];
        const dx = a.x-b.x, dy=a.y-b.y;
        const dist = Math.hypot(dx,dy);
        if (dist < 110*dpr){
          ctx.globalAlpha = 1 - dist/(110*dpr);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    });
    requestAnimationFrame(draw);
  }
  draw();
}

/* Contact form with EmailJS */
const form = document.getElementById('contactForm');
const statusEl = document.getElementById('formStatus');

// Initialize EmailJS
let emailjsInitialized = false;
if (typeof initEmailJS === 'function') {
  emailjsInitialized = initEmailJS();
}

if (form) {
  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    
    // Vérifier si EmailJS est disponible
    if (!emailjsInitialized || typeof EMAILJS_CONFIG === 'undefined') {
      // Fallback vers mailto si EmailJS n'est pas configuré
      const data = Object.fromEntries(new FormData(form));
      const body = encodeURIComponent(`${data.message}

— ${data.name} (${data.email})`);
      const subject = encodeURIComponent(data.subject || 'Contact Portfolio');
      window.location.href = `mailto:killian.orsal@gmail.com?subject=${subject}&body=${body}`;
      if (statusEl) statusEl.textContent = "Merci ! Votre client mail va s'ouvrir pour finaliser l'envoi.";
      return;
    }
    
    // Mode démonstration
    if (emailjsInitialized === 'demo') {
      const data = Object.fromEntries(new FormData(form));
      if (statusEl) statusEl.textContent = 'Mode démonstration : Email simulé avec succès !';
      console.log('Données du formulaire (mode démo):', data);
      
      // Réinitialiser le formulaire après 2 secondes
      setTimeout(() => {
        form.reset();
        if (statusEl) statusEl.textContent = '';
      }, 2000);
      return;
    }

    // Désactiver le bouton pendant l'envoi
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Envoi en cours...';
    
    if (statusEl) statusEl.textContent = 'Envoi en cours...';

    // Envoyer l'email avec EmailJS
    console.log("Config:", EMAILJS_CONFIG);
    emailjs.sendForm(EMAILJS_CONFIG.SERVICE_ID, EMAILJS_CONFIG.TEMPLATE_ID, form)
      .then((response) => {
        console.log('Email envoyé avec succès!', response.status, response.text);
        if (statusEl) statusEl.textContent = 'Message envoyé avec succès ! Je vous répondrai bientôt.';
        form.reset();
      })
      .catch((error) => {
        console.error('Erreur lors de l\'envoi:', error);
        if (statusEl) statusEl.textContent = 'Erreur lors de l\'envoi. Veuillez réessayer ou me contacter directement.';
      })
      .finally(() => {
        // Réactiver le bouton
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      });
  });
}
