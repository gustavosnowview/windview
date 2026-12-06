// Interface text for accounts and the sign-up invitations, per language (kept apart from dict.ts).
// Functions with (name, inPt): inPt is the Portuguese "no Preá" / "em Jeri" form (place-pt.ts).
import type { Locale } from './locales';

type Place = (name: string, inPt: string) => string;
export type AccountDict = {
  signIn: string; myAccount: string;
  sheet: {
    title: string; ledeAlert: Place; ledeKite: string; ledeFav: string; ledeDays: string; ledeGeneric: string;
    benefits: [string, string, string];
    email: string; sendCode: string; codeSent: (email: string) => string; code: string; verify: string;
    resend: string; otherEmail: string; google: string; or: string; legal: [string, string, string, string]; close: string;
    errCode: string; errMany: string; errGeneric: string; welcome: string;
  };
  page: {
    title: string; signedAs: (email: string) => string; profile: string; profileNote: string;
    weight: string; sports: string; sportNames: Record<'kite' | 'wind' | 'wing', string>; level: string;
    levels: Record<'beginner' | 'intermediate' | 'advanced', string>; homeSpot: string; none: string; save: string; saved: string;
    alerts: string; alertsNote: string; alertMin: (kn: number) => string; remove: string; noAlerts: string;
    favorites: (n: number) => string; seeFavorites: string; signOut: string;
    delete: string; deleteConfirm: string; deleted: string; signInTitle: string;
  };
  bell: { ask: string; on: (kn: number) => string; edit: string; min: string; save: string; soon: string; push: string };
  kite: { title: string; generic: (range: string) => string; cta: string; mine: (kg: number) => string; kite: string; wing: string; sail: string; setWeight: string; note: string };
  days: { title: string; badge: string; text: string; cta: string };
  favNudge: { text: string; cta: string };
  banner: { title: string; text: string; cta: string; dismiss: string };
  meta: { account: string; privacy: string; terms: string };
  footer: { privacy: string; terms: string };
};

const pt: AccountDict = {
  signIn: 'Entrar', myAccount: 'Minha conta',
  sheet: {
    title: 'Crie sua conta grátis',
    ledeAlert: (_n, em) => `Os alertas de vento estão chegando. Crie sua conta e o WindView te avisa quando ventar ${em}.`,
    ledeKite: 'Informe seu peso e veja o tamanho certo de pipa, wing ou vela para cada hora.',
    ledeFav: 'Seus spots favoritos no celular e no computador, sem perder nada ao trocar de aparelho.',
    ledeDays: 'A previsão de 14 dias vem com o WindView Premium. Crie sua conta e seja avisado no lançamento.',
    ledeGeneric: 'Leva menos de um minuto e é grátis.',
    benefits: ['Favoritos em qualquer aparelho', 'Tamanho de pipa certo para o seu peso', 'Alertas quando o seu spot ventar'],
    email: 'Seu e-mail', sendCode: 'Receber código', codeSent: (e) => `Enviamos um código de 6 dígitos para ${e}. Confira também o spam.`,
    code: 'Código', verify: 'Entrar', resend: 'Reenviar código', otherEmail: 'Usar outro e-mail', google: 'Continuar com Google', or: 'ou',
    legal: ['Ao continuar, você concorda com os ', 'Termos de Uso', ' e a ', 'Política de Privacidade'], close: 'Fechar',
    errCode: 'Código inválido ou expirado.', errMany: 'Muitas tentativas. Espere alguns minutos e tente de novo.', errGeneric: 'Não deu certo. Tente de novo.',
    welcome: 'Pronto, você entrou!',
  },
  page: {
    title: 'Minha conta', signedAs: (e) => `Conectado como ${e}`, profile: 'Seu perfil', profileNote: 'Usamos seu peso só para calcular o tamanho de pipa, wing e vela.',
    weight: 'Peso (kg)', sports: 'Esportes', sportNames: { kite: 'Kitesurf', wind: 'Windsurf', wing: 'Wingfoil' }, level: 'Nível',
    levels: { beginner: 'Iniciante', intermediate: 'Intermediário', advanced: 'Avançado' }, homeSpot: 'Spot de casa', none: 'Nenhum', save: 'Salvar', saved: 'Salvo!',
    alerts: 'Alertas de vento', alertsNote: 'O envio dos alertas por e-mail começa em breve. Seus pedidos já estão guardados.',
    alertMin: (kn) => `${kn}+ nós`, remove: 'Remover', noAlerts: 'Nenhum alerta ainda. Toque em 🔔 na página de um spot.',
    favorites: (n) => (n === 1 ? '1 spot favorito' : `${n} spots favoritos`), seeFavorites: 'Ver favoritos', signOut: 'Sair',
    delete: 'Excluir minha conta', deleteConfirm: 'Tem certeza? Isso apaga sua conta, perfil, favoritos e alertas, e não dá para desfazer.',
    deleted: 'Sua conta foi excluída.', signInTitle: 'Entre ou crie sua conta',
  },
  bell: { ask: 'Me avise quando ventar', on: (kn) => `Alerta: ${kn}+ nós`, edit: 'Alterar', min: 'Avisar a partir de', save: 'Salvar alerta', soon: 'O envio por e-mail começa em breve.', push: 'Você recebe uma notificação neste celular quando a previsão chegar lá.' },
  kite: {
    title: 'Qual equipamento levar?', generic: (r) => `Pipa para 65 a 85 kg agora: ${r}`, cta: 'Informe seu peso e veja o tamanho certo para cada hora',
    mine: (kg) => `Para você (${kg} kg)`, kite: 'Pipa', wing: 'Wing', sail: 'Vela', setWeight: 'Informar peso', note: 'Estimativa para vento estável. Rajadas fortes pedem um tamanho menor.',
  },
  days: { title: 'Previsão de 14 dias', badge: 'Premium · em breve', text: 'Veja até duas semanas à frente para planejar a sua trip.', cta: 'Quero ser avisado' },
  favNudge: { text: 'Seus favoritos estão salvos só neste aparelho.', cta: 'Entrar para levar para todo lugar' },
  banner: { title: 'Crie sua conta grátis', text: 'Favoritos em qualquer aparelho, pipa certa para o seu peso e alertas de vento.', cta: 'Criar conta', dismiss: 'Agora não' },
  meta: { account: 'Minha conta', privacy: 'Política de Privacidade', terms: 'Termos de Uso' },
  footer: { privacy: 'Privacidade', terms: 'Termos de Uso' },
};

const en: AccountDict = {
  signIn: 'Sign in', myAccount: 'My account',
  sheet: {
    title: 'Create your free account',
    ledeAlert: (n) => `Wind alerts are coming soon. Create your account and WindView will tell you when ${n} is on.`,
    ledeKite: 'Add your weight and see the right kite, wing or sail size for every hour.',
    ledeFav: 'Your favourite spots on your phone and computer, never lost when you switch devices.',
    ledeDays: 'The 14-day forecast comes with WindView Premium. Create your account and hear first when it launches.',
    ledeGeneric: 'It takes less than a minute and it is free.',
    benefits: ['Favourites on every device', 'The right kite size for your weight', 'Alerts when your spot is on'],
    email: 'Your email', sendCode: 'Get a code', codeSent: (e) => `We sent a 6-digit code to ${e}. Check your spam folder too.`,
    code: 'Code', verify: 'Sign in', resend: 'Resend code', otherEmail: 'Use another email', google: 'Continue with Google', or: 'or',
    legal: ['By continuing you agree to the ', 'Terms of Use', ' and the ', 'Privacy Policy'], close: 'Close',
    errCode: 'Invalid or expired code.', errMany: 'Too many attempts. Wait a few minutes and try again.', errGeneric: 'Something went wrong. Please try again.',
    welcome: 'You are signed in!',
  },
  page: {
    title: 'My account', signedAs: (e) => `Signed in as ${e}`, profile: 'Your profile', profileNote: 'Your weight is only used to work out kite, wing and sail sizes.',
    weight: 'Weight (kg)', sports: 'Sports', sportNames: { kite: 'Kitesurf', wind: 'Windsurf', wing: 'Wingfoil' }, level: 'Level',
    levels: { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' }, homeSpot: 'Home spot', none: 'None', save: 'Save', saved: 'Saved!',
    alerts: 'Wind alerts', alertsNote: 'Email alerts start soon. Your requests are already saved.',
    alertMin: (kn) => `${kn}+ knots`, remove: 'Remove', noAlerts: 'No alerts yet. Tap 🔔 on a spot page.',
    favorites: (n) => (n === 1 ? '1 favourite spot' : `${n} favourite spots`), seeFavorites: 'See favourites', signOut: 'Sign out',
    delete: 'Delete my account', deleteConfirm: 'Are you sure? This deletes your account, profile, favourites and alerts, and cannot be undone.',
    deleted: 'Your account has been deleted.', signInTitle: 'Sign in or create your account',
  },
  bell: { ask: 'Tell me when it’s windy', on: (kn) => `Alert: ${kn}+ knots`, edit: 'Change', min: 'Alert from', save: 'Save alert', soon: 'Email delivery starts soon.', push: 'You’ll get a notification on this phone when the forecast gets there.' },
  kite: {
    title: 'What gear to bring?', generic: (r) => `Kite for 65–85 kg right now: ${r}`, cta: 'Add your weight to see the right size for every hour',
    mine: (kg) => `For you (${kg} kg)`, kite: 'Kite', wing: 'Wing', sail: 'Sail', setWeight: 'Add weight', note: 'Estimate for steady wind. Strong gusts call for a smaller size.',
  },
  days: { title: '14-day forecast', badge: 'Premium · coming soon', text: 'See up to two weeks ahead to plan your trip.', cta: 'Tell me when it’s out' },
  favNudge: { text: 'Your favourites are only saved on this device.', cta: 'Sign in to take them everywhere' },
  banner: { title: 'Create your free account', text: 'Favourites on every device, the right kite for your weight and wind alerts.', cta: 'Create account', dismiss: 'Not now' },
  meta: { account: 'My account', privacy: 'Privacy Policy', terms: 'Terms of Use' },
  footer: { privacy: 'Privacy', terms: 'Terms of Use' },
};

const es: AccountDict = {
  signIn: 'Entrar', myAccount: 'Mi cuenta',
  sheet: {
    title: 'Crea tu cuenta gratis',
    ledeAlert: (n) => `Las alertas de viento llegan pronto. Crea tu cuenta y WindView te avisará cuando haya viento en ${n}.`,
    ledeKite: 'Indica tu peso y mira el tamaño correcto de cometa, wing o vela para cada hora.',
    ledeFav: 'Tus spots favoritos en el móvil y en el ordenador, sin perder nada al cambiar de dispositivo.',
    ledeDays: 'La previsión de 14 días llega con WindView Premium. Crea tu cuenta y te avisamos en el lanzamiento.',
    ledeGeneric: 'Tarda menos de un minuto y es gratis.',
    benefits: ['Favoritos en cualquier dispositivo', 'El tamaño de cometa adecuado a tu peso', 'Alertas cuando sopla en tu spot'],
    email: 'Tu correo', sendCode: 'Recibir código', codeSent: (e) => `Enviamos un código de 6 dígitos a ${e}. Revisa también el spam.`,
    code: 'Código', verify: 'Entrar', resend: 'Reenviar código', otherEmail: 'Usar otro correo', google: 'Continuar con Google', or: 'o',
    legal: ['Al continuar aceptas los ', 'Términos de uso', ' y la ', 'Política de privacidad'], close: 'Cerrar',
    errCode: 'Código no válido o caducado.', errMany: 'Demasiados intentos. Espera unos minutos y vuelve a intentarlo.', errGeneric: 'Algo salió mal. Inténtalo de nuevo.',
    welcome: '¡Listo, has entrado!',
  },
  page: {
    title: 'Mi cuenta', signedAs: (e) => `Conectado como ${e}`, profile: 'Tu perfil', profileNote: 'Tu peso solo se usa para calcular el tamaño de cometa, wing y vela.',
    weight: 'Peso (kg)', sports: 'Deportes', sportNames: { kite: 'Kitesurf', wind: 'Windsurf', wing: 'Wingfoil' }, level: 'Nivel',
    levels: { beginner: 'Principiante', intermediate: 'Intermedio', advanced: 'Avanzado' }, homeSpot: 'Spot de casa', none: 'Ninguno', save: 'Guardar', saved: '¡Guardado!',
    alerts: 'Alertas de viento', alertsNote: 'El envío de alertas por correo empieza pronto. Tus peticiones ya están guardadas.',
    alertMin: (kn) => `${kn}+ nudos`, remove: 'Quitar', noAlerts: 'Aún no hay alertas. Toca 🔔 en la página de un spot.',
    favorites: (n) => (n === 1 ? '1 spot favorito' : `${n} spots favoritos`), seeFavorites: 'Ver favoritos', signOut: 'Salir',
    delete: 'Eliminar mi cuenta', deleteConfirm: '¿Seguro? Esto elimina tu cuenta, perfil, favoritos y alertas, y no se puede deshacer.',
    deleted: 'Tu cuenta ha sido eliminada.', signInTitle: 'Entra o crea tu cuenta',
  },
  bell: { ask: 'Avísame cuando haya viento', on: (kn) => `Alerta: ${kn}+ nudos`, edit: 'Cambiar', min: 'Avisar desde', save: 'Guardar alerta', soon: 'El envío por correo empieza pronto.', push: 'Recibirás una notificación en este móvil cuando el pronóstico llegue ahí.' },
  kite: {
    title: '¿Qué equipo llevar?', generic: (r) => `Cometa para 65–85 kg ahora: ${r}`, cta: 'Indica tu peso y mira el tamaño correcto para cada hora',
    mine: (kg) => `Para ti (${kg} kg)`, kite: 'Cometa', wing: 'Wing', sail: 'Vela', setWeight: 'Indicar peso', note: 'Estimación para viento estable. Con rachas fuertes, elige un tamaño menor.',
  },
  days: { title: 'Previsión de 14 días', badge: 'Premium · muy pronto', text: 'Mira hasta dos semanas por delante para planear tu viaje.', cta: 'Quiero que me avisen' },
  favNudge: { text: 'Tus favoritos solo están guardados en este dispositivo.', cta: 'Entra para llevarlos a todas partes' },
  banner: { title: 'Crea tu cuenta gratis', text: 'Favoritos en cualquier dispositivo, la cometa adecuada a tu peso y alertas de viento.', cta: 'Crear cuenta', dismiss: 'Ahora no' },
  meta: { account: 'Mi cuenta', privacy: 'Política de privacidad', terms: 'Términos de uso' },
  footer: { privacy: 'Privacidad', terms: 'Términos de uso' },
};

const fr: AccountDict = {
  signIn: 'Connexion', myAccount: 'Mon compte',
  sheet: {
    title: 'Créez votre compte gratuit',
    ledeAlert: (n) => `Les alertes vent arrivent bientôt. Créez votre compte et WindView vous préviendra quand ça souffle à ${n}.`,
    ledeKite: 'Indiquez votre poids et voyez la bonne taille d’aile, de wing ou de voile pour chaque heure.',
    ledeFav: 'Vos spots favoris sur votre téléphone et votre ordinateur, sans rien perdre en changeant d’appareil.',
    ledeDays: 'La prévision à 14 jours arrive avec WindView Premium. Créez votre compte pour être prévenu au lancement.',
    ledeGeneric: 'Cela prend moins d’une minute et c’est gratuit.',
    benefits: ['Favoris sur tous vos appareils', 'La bonne taille d’aile pour votre poids', 'Des alertes quand votre spot est bon'],
    email: 'Votre e-mail', sendCode: 'Recevoir un code', codeSent: (e) => `Nous avons envoyé un code à 6 chiffres à ${e}. Vérifiez aussi les spams.`,
    code: 'Code', verify: 'Se connecter', resend: 'Renvoyer le code', otherEmail: 'Utiliser un autre e-mail', google: 'Continuer avec Google', or: 'ou',
    legal: ['En continuant, vous acceptez les ', 'Conditions d’utilisation', ' et la ', 'Politique de confidentialité'], close: 'Fermer',
    errCode: 'Code invalide ou expiré.', errMany: 'Trop de tentatives. Attendez quelques minutes et réessayez.', errGeneric: 'Une erreur est survenue. Réessayez.',
    welcome: 'C’est fait, vous êtes connecté !',
  },
  page: {
    title: 'Mon compte', signedAs: (e) => `Connecté en tant que ${e}`, profile: 'Votre profil', profileNote: 'Votre poids sert uniquement à calculer la taille d’aile, de wing et de voile.',
    weight: 'Poids (kg)', sports: 'Sports', sportNames: { kite: 'Kitesurf', wind: 'Windsurf', wing: 'Wingfoil' }, level: 'Niveau',
    levels: { beginner: 'Débutant', intermediate: 'Intermédiaire', advanced: 'Confirmé' }, homeSpot: 'Spot habituel', none: 'Aucun', save: 'Enregistrer', saved: 'Enregistré !',
    alerts: 'Alertes vent', alertsNote: 'L’envoi des alertes par e-mail commence bientôt. Vos demandes sont déjà enregistrées.',
    alertMin: (kn) => `${kn}+ nœuds`, remove: 'Retirer', noAlerts: 'Aucune alerte pour l’instant. Touchez 🔔 sur la page d’un spot.',
    favorites: (n) => (n === 1 ? '1 spot favori' : `${n} spots favoris`), seeFavorites: 'Voir les favoris', signOut: 'Se déconnecter',
    delete: 'Supprimer mon compte', deleteConfirm: 'Êtes-vous sûr ? Cela supprime votre compte, votre profil, vos favoris et vos alertes, sans retour possible.',
    deleted: 'Votre compte a été supprimé.', signInTitle: 'Connectez-vous ou créez votre compte',
  },
  bell: { ask: 'Prévenez-moi quand ça souffle', on: (kn) => `Alerte : ${kn}+ nœuds`, edit: 'Modifier', min: 'Alerter à partir de', save: 'Enregistrer l’alerte', soon: 'L’envoi par e-mail commence bientôt.', push: 'Vous recevrez une notification sur ce téléphone quand la prévision y arrive.' },
  kite: {
    title: 'Quel matériel prendre ?', generic: (r) => `Aile pour 65 à 85 kg maintenant : ${r}`, cta: 'Indiquez votre poids pour voir la bonne taille heure par heure',
    mine: (kg) => `Pour vous (${kg} kg)`, kite: 'Aile', wing: 'Wing', sail: 'Voile', setWeight: 'Indiquer le poids', note: 'Estimation pour un vent régulier. Avec de fortes rafales, prenez plus petit.',
  },
  days: { title: 'Prévision à 14 jours', badge: 'Premium · bientôt', text: 'Voyez jusqu’à deux semaines à l’avance pour préparer votre trip.', cta: 'Prévenez-moi' },
  favNudge: { text: 'Vos favoris ne sont enregistrés que sur cet appareil.', cta: 'Connectez-vous pour les retrouver partout' },
  banner: { title: 'Créez votre compte gratuit', text: 'Favoris sur tous vos appareils, la bonne aile pour votre poids et des alertes vent.', cta: 'Créer un compte', dismiss: 'Plus tard' },
  meta: { account: 'Mon compte', privacy: 'Politique de confidentialité', terms: 'Conditions d’utilisation' },
  footer: { privacy: 'Confidentialité', terms: 'Conditions d’utilisation' },
};

const de: AccountDict = {
  signIn: 'Anmelden', myAccount: 'Mein Konto',
  sheet: {
    title: 'Kostenloses Konto erstellen',
    ledeAlert: (n) => `Windalarme kommen bald. Erstelle dein Konto und WindView sagt dir Bescheid, wenn es in ${n} weht.`,
    ledeKite: 'Gib dein Gewicht an und sieh die passende Kite-, Wing- oder Segelgröße für jede Stunde.',
    ledeFav: 'Deine Lieblingsspots auf Handy und Computer, auch beim Gerätewechsel.',
    ledeDays: 'Die 14-Tage-Vorhersage kommt mit WindView Premium. Erstelle dein Konto und erfahre es als Erster.',
    ledeGeneric: 'Dauert weniger als eine Minute und ist kostenlos.',
    benefits: ['Favoriten auf allen Geräten', 'Die richtige Kitegröße für dein Gewicht', 'Alarme, wenn dein Spot läuft'],
    email: 'Deine E-Mail', sendCode: 'Code anfordern', codeSent: (e) => `Wir haben einen 6-stelligen Code an ${e} geschickt. Schau auch im Spam nach.`,
    code: 'Code', verify: 'Anmelden', resend: 'Code erneut senden', otherEmail: 'Andere E-Mail verwenden', google: 'Weiter mit Google', or: 'oder',
    legal: ['Mit dem Fortfahren akzeptierst du die ', 'Nutzungsbedingungen', ' und die ', 'Datenschutzerklärung'], close: 'Schließen',
    errCode: 'Ungültiger oder abgelaufener Code.', errMany: 'Zu viele Versuche. Warte ein paar Minuten und versuche es erneut.', errGeneric: 'Das hat nicht geklappt. Bitte versuche es erneut.',
    welcome: 'Fertig, du bist angemeldet!',
  },
  page: {
    title: 'Mein Konto', signedAs: (e) => `Angemeldet als ${e}`, profile: 'Dein Profil', profileNote: 'Dein Gewicht wird nur zur Berechnung der Kite-, Wing- und Segelgröße verwendet.',
    weight: 'Gewicht (kg)', sports: 'Sportarten', sportNames: { kite: 'Kitesurfen', wind: 'Windsurfen', wing: 'Wingfoilen' }, level: 'Niveau',
    levels: { beginner: 'Anfänger', intermediate: 'Fortgeschritten', advanced: 'Profi' }, homeSpot: 'Hausspot', none: 'Keiner', save: 'Speichern', saved: 'Gespeichert!',
    alerts: 'Windalarme', alertsNote: 'Der Versand per E-Mail startet bald. Deine Wünsche sind schon gespeichert.',
    alertMin: (kn) => `${kn}+ Knoten`, remove: 'Entfernen', noAlerts: 'Noch keine Alarme. Tippe auf einer Spotseite auf 🔔.',
    favorites: (n) => (n === 1 ? '1 Lieblingsspot' : `${n} Lieblingsspots`), seeFavorites: 'Favoriten ansehen', signOut: 'Abmelden',
    delete: 'Mein Konto löschen', deleteConfirm: 'Bist du sicher? Konto, Profil, Favoriten und Alarme werden endgültig gelöscht.',
    deleted: 'Dein Konto wurde gelöscht.', signInTitle: 'Anmelden oder Konto erstellen',
  },
  bell: { ask: 'Sag mir, wenn es weht', on: (kn) => `Alarm: ${kn}+ Knoten`, edit: 'Ändern', min: 'Alarm ab', save: 'Alarm speichern', soon: 'Der Versand per E-Mail startet bald.', push: 'Du bekommst eine Mitteilung auf diesem Handy, sobald die Vorhersage so weit ist.' },
  kite: {
    title: 'Welches Material mitnehmen?', generic: (r) => `Kite für 65–85 kg gerade: ${r}`, cta: 'Gib dein Gewicht an und sieh die richtige Größe für jede Stunde',
    mine: (kg) => `Für dich (${kg} kg)`, kite: 'Kite', wing: 'Wing', sail: 'Segel', setWeight: 'Gewicht angeben', note: 'Schätzung für gleichmäßigen Wind. Bei starken Böen eine Nummer kleiner.',
  },
  days: { title: '14-Tage-Vorhersage', badge: 'Premium · bald', text: 'Bis zu zwei Wochen vorausschauen und den Trip planen.', cta: 'Benachrichtige mich' },
  favNudge: { text: 'Deine Favoriten sind nur auf diesem Gerät gespeichert.', cta: 'Anmelden und überall dabeihaben' },
  banner: { title: 'Kostenloses Konto erstellen', text: 'Favoriten auf allen Geräten, der richtige Kite für dein Gewicht und Windalarme.', cta: 'Konto erstellen', dismiss: 'Jetzt nicht' },
  meta: { account: 'Mein Konto', privacy: 'Datenschutzerklärung', terms: 'Nutzungsbedingungen' },
  footer: { privacy: 'Datenschutz', terms: 'Nutzungsbedingungen' },
};

const it: AccountDict = {
  signIn: 'Accedi', myAccount: 'Il mio account',
  sheet: {
    title: 'Crea il tuo account gratuito',
    ledeAlert: (n) => `Gli avvisi di vento arrivano presto. Crea il tuo account e WindView ti avviserà quando c’è vento a ${n}.`,
    ledeKite: 'Indica il tuo peso e scopri la misura giusta di aquilone, wing o vela per ogni ora.',
    ledeFav: 'I tuoi spot preferiti su telefono e computer, senza perderli quando cambi dispositivo.',
    ledeDays: 'La previsione a 14 giorni arriva con WindView Premium. Crea il tuo account e sarai avvisato al lancio.',
    ledeGeneric: 'Ci vuole meno di un minuto ed è gratis.',
    benefits: ['Preferiti su ogni dispositivo', 'La misura di aquilone giusta per il tuo peso', 'Avvisi quando il tuo spot entra'],
    email: 'La tua e-mail', sendCode: 'Ricevi il codice', codeSent: (e) => `Abbiamo inviato un codice di 6 cifre a ${e}. Controlla anche lo spam.`,
    code: 'Codice', verify: 'Accedi', resend: 'Invia di nuovo', otherEmail: 'Usa un’altra e-mail', google: 'Continua con Google', or: 'oppure',
    legal: ['Continuando accetti i ', 'Termini di utilizzo', ' e l’', 'Informativa sulla privacy'], close: 'Chiudi',
    errCode: 'Codice non valido o scaduto.', errMany: 'Troppi tentativi. Attendi qualche minuto e riprova.', errGeneric: 'Qualcosa è andato storto. Riprova.',
    welcome: 'Fatto, hai effettuato l’accesso!',
  },
  page: {
    title: 'Il mio account', signedAs: (e) => `Accesso come ${e}`, profile: 'Il tuo profilo', profileNote: 'Il tuo peso serve solo a calcolare la misura di aquilone, wing e vela.',
    weight: 'Peso (kg)', sports: 'Sport', sportNames: { kite: 'Kitesurf', wind: 'Windsurf', wing: 'Wingfoil' }, level: 'Livello',
    levels: { beginner: 'Principiante', intermediate: 'Intermedio', advanced: 'Esperto' }, homeSpot: 'Spot di casa', none: 'Nessuno', save: 'Salva', saved: 'Salvato!',
    alerts: 'Avvisi di vento', alertsNote: 'L’invio degli avvisi via e-mail inizia presto. Le tue richieste sono già salvate.',
    alertMin: (kn) => `${kn}+ nodi`, remove: 'Rimuovi', noAlerts: 'Nessun avviso per ora. Tocca 🔔 nella pagina di uno spot.',
    favorites: (n) => (n === 1 ? '1 spot preferito' : `${n} spot preferiti`), seeFavorites: 'Vedi preferiti', signOut: 'Esci',
    delete: 'Elimina il mio account', deleteConfirm: 'Sei sicuro? Account, profilo, preferiti e avvisi verranno eliminati per sempre.',
    deleted: 'Il tuo account è stato eliminato.', signInTitle: 'Accedi o crea il tuo account',
  },
  bell: { ask: 'Avvisami quando c’è vento', on: (kn) => `Avviso: ${kn}+ nodi`, edit: 'Modifica', min: 'Avvisa da', save: 'Salva avviso', soon: 'L’invio via e-mail inizia presto.', push: 'Riceverai una notifica su questo telefono quando la previsione ci arriva.' },
  kite: {
    title: 'Che attrezzatura portare?', generic: (r) => `Aquilone per 65–85 kg ora: ${r}`, cta: 'Indica il tuo peso per vedere la misura giusta ora per ora',
    mine: (kg) => `Per te (${kg} kg)`, kite: 'Aquilone', wing: 'Wing', sail: 'Vela', setWeight: 'Indica il peso', note: 'Stima per vento costante. Con raffiche forti, scegli una misura più piccola.',
  },
  days: { title: 'Previsione a 14 giorni', badge: 'Premium · in arrivo', text: 'Guarda fino a due settimane avanti per pianificare il tuo viaggio.', cta: 'Avvisami' },
  favNudge: { text: 'I tuoi preferiti sono salvati solo su questo dispositivo.', cta: 'Accedi per averli ovunque' },
  banner: { title: 'Crea il tuo account gratuito', text: 'Preferiti su ogni dispositivo, l’aquilone giusto per il tuo peso e avvisi di vento.', cta: 'Crea account', dismiss: 'Non ora' },
  meta: { account: 'Il mio account', privacy: 'Informativa sulla privacy', terms: 'Termini di utilizzo' },
  footer: { privacy: 'Privacy', terms: 'Termini di utilizzo' },
};

const ja: AccountDict = {
  signIn: 'ログイン', myAccount: 'マイアカウント',
  sheet: {
    title: '無料アカウントを作成',
    ledeAlert: (n) => `風アラートはまもなく開始します。アカウントを作成すると、${n}で風が吹いたときにWindViewがお知らせします。`,
    ledeKite: '体重を入力すると、時間ごとに最適なカイト・ウイング・セールのサイズがわかります。',
    ledeFav: 'お気に入りのスポットをスマホでもパソコンでも。機種変更しても消えません。',
    ledeDays: '14日間予報はWindView Premiumで提供予定です。アカウントを作成して、開始時にお知らせを受け取りましょう。',
    ledeGeneric: '1分もかからず、無料です。',
    benefits: ['どの端末でもお気に入り', '体重に合ったカイトサイズ', 'スポットに風が吹いたらアラート'],
    email: 'メールアドレス', sendCode: 'コードを受け取る', codeSent: (e) => `${e} に6桁のコードを送信しました。迷惑メールフォルダもご確認ください。`,
    code: 'コード', verify: 'ログイン', resend: 'コードを再送信', otherEmail: '別のメールアドレスを使う', google: 'Googleで続ける', or: 'または',
    legal: ['続行すると、', '利用規約', 'と', 'プライバシーポリシー'], close: '閉じる',
    errCode: 'コードが無効か、期限切れです。', errMany: '試行回数が多すぎます。数分待ってから再度お試しください。', errGeneric: 'うまくいきませんでした。もう一度お試しください。',
    welcome: 'ログインしました！',
  },
  page: {
    title: 'マイアカウント', signedAs: (e) => `${e} でログイン中`, profile: 'プロフィール', profileNote: '体重はカイト・ウイング・セールのサイズ計算にのみ使用します。',
    weight: '体重（kg）', sports: 'スポーツ', sportNames: { kite: 'カイトサーフィン', wind: 'ウインドサーフィン', wing: 'ウイングフォイル' }, level: 'レベル',
    levels: { beginner: '初心者', intermediate: '中級者', advanced: '上級者' }, homeSpot: 'ホームスポット', none: 'なし', save: '保存', saved: '保存しました！',
    alerts: '風アラート', alertsNote: 'メールでのアラート配信はまもなく開始します。リクエストはすでに保存されています。',
    alertMin: (kn) => `${kn}ノット以上`, remove: '削除', noAlerts: 'アラートはまだありません。スポットのページで🔔をタップしてください。',
    favorites: (n) => `お気に入り ${n} 件`, seeFavorites: 'お気に入りを見る', signOut: 'ログアウト',
    delete: 'アカウントを削除', deleteConfirm: '本当に削除しますか？アカウント、プロフィール、お気に入り、アラートが削除され、元に戻せません。',
    deleted: 'アカウントを削除しました。', signInTitle: 'ログインまたはアカウント作成',
  },
  bell: { ask: '風が吹いたら知らせて', on: (kn) => `アラート：${kn}ノット以上`, edit: '変更', min: '通知する風速', save: 'アラートを保存', soon: 'メール配信はまもなく開始します。', push: '予報が設定値に達したら、この端末に通知が届きます。' },
  kite: {
    title: 'どの道具を持っていく？', generic: (r) => `体重65〜85kgの今のカイト：${r}`, cta: '体重を入力すると、時間ごとの最適サイズがわかります',
    mine: (kg) => `あなた向け（${kg}kg）`, kite: 'カイト', wing: 'ウイング', sail: 'セール', setWeight: '体重を入力', note: '安定した風での目安です。強い突風があるときは小さめを選んでください。',
  },
  days: { title: '14日間予報', badge: 'Premium・近日公開', text: '最大2週間先まで見て、旅行の計画を立てましょう。', cta: '公開時に知らせて' },
  favNudge: { text: 'お気に入りはこの端末にだけ保存されています。', cta: 'ログインしてどこでも使う' },
  banner: { title: '無料アカウントを作成', text: 'どの端末でもお気に入り、体重に合ったカイト、風アラート。', cta: 'アカウント作成', dismiss: '今はしない' },
  meta: { account: 'マイアカウント', privacy: 'プライバシーポリシー', terms: '利用規約' },
  footer: { privacy: 'プライバシー', terms: '利用規約' },
};

const DICTS: Record<Locale, AccountDict> = { pt, en, es, fr, de, it, ja };
export const accountDict = (lang: Locale) => DICTS[lang];

/** Gear size estimates (m²) for steady wind; null when it is too light to ride. */
export function gearSizes(kn: number, kg: number) {
  if (kn < 8) return { kite: null, wing: null, sail: null };
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
  return {
    kite: clamp(Math.round((kg * 2.2) / kn), 5, 17),
    wing: clamp(Math.round(((kg * 1.0) / kn) * 2) / 2, 2, 8),
    sail: clamp(Math.round(((kg * 1.45) / kn) * 2) / 2, 3, 10),
  };
}
