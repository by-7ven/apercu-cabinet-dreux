const boutonMenu = document.querySelector('.menu-bouton');
const navigation = document.querySelector('#navigation');
const ecranEtroit = window.matchMedia('(max-width: 58rem)');

function actualiserMenu(ouvert) {
  boutonMenu.setAttribute('aria-expanded', String(ouvert));
  navigation.hidden = ecranEtroit.matches && !ouvert;
}

function adapterMenu() {
  const focusDansMenu = navigation.contains(document.activeElement);
  const focusSurBouton = document.activeElement === boutonMenu;

  boutonMenu.hidden = !ecranEtroit.matches;
  actualiserMenu(false);

  if (ecranEtroit.matches && focusDansMenu) boutonMenu.focus();
  if (!ecranEtroit.matches && focusSurBouton) navigation.querySelector('a').focus();
}

boutonMenu.addEventListener('click', () => {
  actualiserMenu(boutonMenu.getAttribute('aria-expanded') === 'false');
});

document.addEventListener('keydown', (evenement) => {
  if (evenement.key === 'Escape' && boutonMenu.getAttribute('aria-expanded') === 'true') {
    actualiserMenu(false);
    boutonMenu.focus();
  }
});

ecranEtroit.addEventListener('change', adapterMenu);
adapterMenu();

const formulaire = document.querySelector('#formulaire');

if (formulaire) {
  const nom = document.querySelector('#nom');
  const telephone = document.querySelector('#telephone');
  const courriel = document.querySelector('#courriel');
  const champs = [nom, telephone, courriel];
  const resume = document.querySelector('#resume-erreurs');
  const confirmation = document.querySelector('#confirmation');
  const titreConfirmation = document.querySelector('#titre-confirmation');
  const recommencer = document.querySelector('#recommencer');
  let validationDeclenchee = false;

  function messageErreur(champ) {
    const valeur = champ.value.trim();

    if (champ === nom && !valeur) return 'Indiquez un nom fictif.';
    if (champ === telephone) {
      if (!valeur) return 'Indiquez un numéro de téléphone fictif.';
      const numero = valeur.replace(/[\s.()-]/g, '').replace(/^00/, '+');
      if (!/^\+?\d{7,15}$/.test(numero)) return 'Vérifiez le numéro de téléphone.';
    }
    if (champ === courriel && champ.validity.typeMismatch) return 'Saisissez une adresse e-mail valide.';
    return '';
  }

  function verifierChamp(champ) {
    const message = messageErreur(champ);
    document.getElementById('erreur-' + champ.id).textContent = message;
    if (message) champ.setAttribute('aria-invalid', 'true');
    else champ.removeAttribute('aria-invalid');
    return Boolean(message);
  }

  function annoncerErreurs(nombre) {
    const message = nombre === 1 ? 'Vérifiez le champ signalé.' : `Vérifiez les ${nombre} champs signalés.`;
    resume.textContent = nombre ? message : '';
  }

  champs.forEach(champ => {
    champ.addEventListener('input', () => {
      if (!validationDeclenchee) return;
      verifierChamp(champ);
      annoncerErreurs(formulaire.querySelectorAll('[aria-invalid="true"]').length);
    });
  });

  formulaire.addEventListener('submit', (evenement) => {
    evenement.preventDefault();
    validationDeclenchee = true;
    const invalides = champs.filter(verifierChamp);
    annoncerErreurs(invalides.length);

    if (invalides.length) {
      // L’erreur est reliée au champ et lue quand le focus y arrive.
      invalides[0].focus();
      return;
    }

    formulaire.reset();
    formulaire.hidden = true;
    confirmation.hidden = false;
    titreConfirmation.focus();
  });

  recommencer.addEventListener('click', () => {
    confirmation.hidden = true;
    formulaire.hidden = false;
    validationDeclenchee = false;
    nom.focus();
  });

  // Le formulaire apparaît après l’installation de la gestion locale.
  formulaire.hidden = false;
}
