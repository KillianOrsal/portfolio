

// assets/emailjs-config.js
function initEmailJS() {
  emailjs.init("7iwXYxTkUbLzAmJvp"); // <-- remplace par ta clé publique
  window.EMAILJS_CONFIG = {
    SERVICE_ID: "service_mdgjrje",  // <-- ton Service ID
    TEMPLATE_ID: "template_evv3hmu" // <-- ton Template ID
  };
  return true;
}
