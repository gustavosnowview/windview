// Privacy Policy and Terms of Use, per language. Plain and short on purpose. Update UPDATED when
// the text changes, and add the company name/CNPJ once it exists.
import type { Locale } from './locales';

export const LEGAL_UPDATED = '2026-12-05';
type Section = [heading: string, paragraphs: string[]];
export type LegalDoc = { title: string; updated: string; intro: string; sections: Section[] };

const PT_PRIVACY: LegalDoc = {
  title: 'Política de Privacidade', updated: 'Atualizada em 5 de dezembro de 2026',
  intro: 'O WindView mostra previsão de vento, ondas e maré para esportes de vento. Esta política explica, de forma direta, quais dados guardamos e por quê, de acordo com a LGPD (Lei 13.709/2018) e o GDPR.',
  sections: [
    ['O que guardamos', [
      'Sem conta: nenhum dado pessoal. Guardamos no seu próprio navegador o idioma escolhido e seus spots favoritos.',
      'Com conta: seu e-mail (para entrar), e o que você mesmo preencher no perfil: peso, esportes, nível e spot de casa. Também guardamos seus favoritos e os alertas de vento que você pedir.',
      'Contagens anônimas de quantas vezes os convites de cadastro foram vistos ou tocados, sem nenhuma informação que identifique você.',
    ]],
    ['Para que usamos', [
      'Para fazer o login, sincronizar seus favoritos entre aparelhos, calcular o tamanho de pipa, wing ou vela para o seu peso e, quando os alertas forem ligados, avisar você por e-mail quando o spot escolhido tiver vento.',
      'Não vendemos seus dados e não os usamos para publicidade direcionada.',
    ]],
    ['Com quem os dados ficam', [
      'Usamos a Supabase (banco de dados e login) e a Vercel (hospedagem do site), que podem processar os dados em servidores fora do Brasil, com proteções contratuais. A previsão vem do Open-Meteo, que não recebe nenhum dado seu.',
    ]],
    ['Por quanto tempo', [
      'Enquanto sua conta existir. Ao excluir a conta, apagamos e-mail, perfil, favoritos e alertas.',
    ]],
    ['Seus direitos', [
      'Você pode ver e corrigir seus dados em Minha conta, e excluir a conta a qualquer momento pelo botão "Excluir minha conta". Para qualquer outro pedido (acesso, portabilidade, dúvidas), fale com a gente pelo contato da página Anuncie.',
    ]],
    ['Cookies e armazenamento local', [
      'Usamos um cookie para lembrar seu idioma e o armazenamento do navegador para favoritos e para manter você conectado. Não usamos cookies de anúncios ou de rastreamento de terceiros.',
    ]],
    ['Menores de idade', ['O WindView não é destinado a menores de 13 anos. Menores de 18 devem usar a conta com o conhecimento dos responsáveis.']],
    ['Mudanças', ['Se esta política mudar, atualizamos a data acima e, se a mudança for importante, avisamos por e-mail quem tem conta.']],
  ],
};
const PT_TERMS: LegalDoc = {
  title: 'Termos de Uso', updated: 'Atualizados em 5 de dezembro de 2026',
  intro: 'Ao usar o WindView você concorda com estes termos.',
  sections: [
    ['A previsão é uma estimativa', [
      'Os dados de vento, ondas e maré vêm de modelos de previsão (Open-Meteo), não de estações no spot, e podem estar errados. Use o WindView como apoio e confira sempre as condições no local antes de entrar na água.',
    ]],
    ['Segurança é responsabilidade de quem veleja', [
      'Kitesurf, windsurf e wingfoil têm riscos. A decisão de velejar, o equipamento escolhido e o respeito às regras locais são de sua responsabilidade. O WindView não responde por danos ou acidentes decorrentes do uso das informações do site.',
    ]],
    ['Conta', [
      'A conta é pessoal. Use um e-mail seu e não tente acessar dados de outras pessoas ou atrapalhar o funcionamento do site. Podemos suspender contas usadas de forma abusiva.',
    ]],
    ['Serviço gratuito e mudanças', [
      'O WindView é gratuito e pode mudar, ganhar recursos pagos (Premium) ou sair do ar. Recursos pagos, quando existirem, terão condições próprias informadas antes da contratação.',
    ]],
    ['Parceiros e anúncios', ['Hotéis, escolas e lojas que aparecem no site são responsáveis pelos próprios serviços.']],
    ['Lei aplicável', ['Estes termos seguem a lei brasileira.']],
  ],
};

const EN_PRIVACY: LegalDoc = {
  title: 'Privacy Policy', updated: 'Updated on 5 December 2026',
  intro: 'WindView shows wind, wave and tide forecasts for wind sports. This policy explains, in plain words, what data we keep and why, in line with Brazil’s LGPD and the EU GDPR.',
  sections: [
    ['What we keep', [
      'Without an account: no personal data. Your chosen language and favourite spots are stored in your own browser.',
      'With an account: your email (to sign in) and what you choose to fill in on your profile: weight, sports, level and home spot. We also keep your favourites and the wind alerts you ask for.',
      'Anonymous counts of how often the sign-up invitations are seen or tapped, with nothing that identifies you.',
    ]],
    ['What we use it for', [
      'To sign you in, sync your favourites across devices, work out kite, wing or sail sizes for your weight and, once alerts are switched on, email you when your chosen spot is windy.',
      'We do not sell your data or use it for targeted advertising.',
    ]],
    ['Who holds the data', [
      'We use Supabase (database and sign-in) and Vercel (website hosting), which may process data on servers outside Brazil under contractual safeguards. Forecasts come from Open-Meteo, which receives none of your data.',
    ]],
    ['How long', ['For as long as your account exists. Deleting your account erases your email, profile, favourites and alerts.']],
    ['Your rights', [
      'You can see and correct your data in My account and delete your account at any time with the "Delete my account" button. For any other request (access, portability, questions), contact us through the Advertise page.',
    ]],
    ['Cookies and local storage', [
      'We use one cookie to remember your language and browser storage for favourites and to keep you signed in. We use no advertising or third-party tracking cookies.',
    ]],
    ['Children', ['WindView is not intended for children under 13. Under-18s should use an account with their parents’ knowledge.']],
    ['Changes', ['If this policy changes we update the date above and, for important changes, email account holders.']],
  ],
};
const EN_TERMS: LegalDoc = {
  title: 'Terms of Use', updated: 'Updated on 5 December 2026',
  intro: 'By using WindView you agree to these terms.',
  sections: [
    ['Forecasts are estimates', ['Wind, wave and tide data come from forecast models (Open-Meteo), not from stations at the spot, and can be wrong. Use WindView as a guide and always check conditions on site before going on the water.']],
    ['Safety is the rider’s responsibility', ['Kitesurfing, windsurfing and wingfoiling are risky. The decision to ride, the gear you choose and following local rules are your responsibility. WindView is not liable for damage or accidents arising from use of the information on the site.']],
    ['Account', ['Your account is personal. Use your own email and do not try to access other people’s data or disrupt the site. We may suspend accounts used abusively.']],
    ['Free service and changes', ['WindView is free and may change, add paid features (Premium) or shut down. Paid features, when they exist, will have their own conditions shown before purchase.']],
    ['Partners and ads', ['Hotels, schools and shops shown on the site are responsible for their own services.']],
    ['Governing law', ['These terms are governed by Brazilian law.']],
  ],
};

const ES_PRIVACY: LegalDoc = {
  title: 'Política de privacidad', updated: 'Actualizada el 5 de diciembre de 2026',
  intro: 'WindView muestra previsiones de viento, olas y marea para deportes de viento. Esta política explica, de forma clara, qué datos guardamos y por qué, conforme a la LGPD de Brasil y al RGPD europeo.',
  sections: [
    ['Qué guardamos', [
      'Sin cuenta: ningún dato personal. Tu idioma y tus spots favoritos se guardan en tu propio navegador.',
      'Con cuenta: tu correo (para entrar) y lo que tú rellenes en el perfil: peso, deportes, nivel y spot de casa. También guardamos tus favoritos y las alertas de viento que pidas.',
      'Recuentos anónimos de cuántas veces se ven o se tocan las invitaciones de registro, sin nada que te identifique.',
    ]],
    ['Para qué los usamos', [
      'Para que entres, sincronizar tus favoritos entre dispositivos, calcular el tamaño de cometa, wing o vela para tu peso y, cuando las alertas estén activas, avisarte por correo cuando haya viento en tu spot.',
      'No vendemos tus datos ni los usamos para publicidad dirigida.',
    ]],
    ['Quién guarda los datos', ['Usamos Supabase (base de datos y acceso) y Vercel (alojamiento web), que pueden tratar los datos en servidores fuera de Brasil con garantías contractuales. La previsión viene de Open-Meteo, que no recibe ningún dato tuyo.']],
    ['Durante cuánto tiempo', ['Mientras exista tu cuenta. Al eliminarla, borramos correo, perfil, favoritos y alertas.']],
    ['Tus derechos', ['Puedes ver y corregir tus datos en Mi cuenta y eliminar la cuenta cuando quieras con el botón «Eliminar mi cuenta». Para cualquier otra solicitud, contáctanos desde la página Anúnciate.']],
    ['Cookies y almacenamiento local', ['Usamos una cookie para recordar tu idioma y el almacenamiento del navegador para favoritos y para mantener la sesión. No usamos cookies publicitarias ni de rastreo de terceros.']],
    ['Menores', ['WindView no está dirigido a menores de 13 años. Los menores de 18 deben usar la cuenta con conocimiento de sus padres o tutores.']],
    ['Cambios', ['Si esta política cambia, actualizamos la fecha de arriba y, si el cambio es importante, avisamos por correo a quien tenga cuenta.']],
  ],
};
const ES_TERMS: LegalDoc = {
  title: 'Términos de uso', updated: 'Actualizados el 5 de diciembre de 2026',
  intro: 'Al usar WindView aceptas estos términos.',
  sections: [
    ['La previsión es una estimación', ['Los datos de viento, olas y marea vienen de modelos de previsión (Open-Meteo), no de estaciones en el spot, y pueden fallar. Usa WindView como apoyo y comprueba siempre las condiciones en el lugar antes de entrar al agua.']],
    ['La seguridad es responsabilidad de quien navega', ['El kitesurf, el windsurf y el wingfoil tienen riesgos. La decisión de navegar, el equipo elegido y el respeto a las normas locales son tu responsabilidad. WindView no responde por daños o accidentes derivados del uso de la información del sitio.']],
    ['Cuenta', ['La cuenta es personal. Usa tu propio correo y no intentes acceder a datos de otras personas ni perjudicar el sitio. Podemos suspender cuentas usadas de forma abusiva.']],
    ['Servicio gratuito y cambios', ['WindView es gratuito y puede cambiar, sumar funciones de pago (Premium) o dejar de funcionar. Las funciones de pago, cuando existan, tendrán condiciones propias informadas antes de la compra.']],
    ['Socios y anuncios', ['Los hoteles, escuelas y tiendas que aparecen en el sitio son responsables de sus propios servicios.']],
    ['Ley aplicable', ['Estos términos se rigen por la ley brasileña.']],
  ],
};

const FR_PRIVACY: LegalDoc = {
  title: 'Politique de confidentialité', updated: 'Mise à jour le 5 décembre 2026',
  intro: 'WindView affiche des prévisions de vent, de vagues et de marée pour les sports de glisse. Cette politique explique simplement quelles données nous conservons et pourquoi, conformément à la LGPD brésilienne et au RGPD.',
  sections: [
    ['Ce que nous conservons', [
      'Sans compte : aucune donnée personnelle. Votre langue et vos spots favoris sont stockés dans votre propre navigateur.',
      'Avec un compte : votre e-mail (pour la connexion) et ce que vous renseignez dans votre profil : poids, sports, niveau et spot habituel. Nous conservons aussi vos favoris et les alertes vent que vous demandez.',
      'Des comptages anonymes du nombre de fois où les invitations à s’inscrire sont vues ou touchées, sans rien qui vous identifie.',
    ]],
    ['À quoi elles servent', [
      'À vous connecter, synchroniser vos favoris entre appareils, calculer la taille d’aile, de wing ou de voile pour votre poids et, une fois les alertes activées, vous prévenir par e-mail quand votre spot est venté.',
      'Nous ne vendons pas vos données et ne les utilisons pas pour de la publicité ciblée.',
    ]],
    ['Qui héberge les données', ['Nous utilisons Supabase (base de données et connexion) et Vercel (hébergement du site), qui peuvent traiter les données sur des serveurs hors du Brésil avec des garanties contractuelles. Les prévisions viennent d’Open-Meteo, qui ne reçoit aucune de vos données.']],
    ['Durée de conservation', ['Tant que votre compte existe. La suppression du compte efface e-mail, profil, favoris et alertes.']],
    ['Vos droits', ['Vous pouvez consulter et corriger vos données dans Mon compte et supprimer votre compte à tout moment avec le bouton « Supprimer mon compte ». Pour toute autre demande, contactez-nous via la page Publicité.']],
    ['Cookies et stockage local', ['Nous utilisons un cookie pour retenir votre langue et le stockage du navigateur pour les favoris et la connexion. Aucun cookie publicitaire ni de suivi tiers.']],
    ['Mineurs', ['WindView ne s’adresse pas aux moins de 13 ans. Les mineurs doivent utiliser un compte avec l’accord de leurs parents.']],
    ['Modifications', ['Si cette politique change, nous mettons à jour la date ci-dessus et, en cas de changement important, prévenons par e-mail les titulaires de compte.']],
  ],
};
const FR_TERMS: LegalDoc = {
  title: 'Conditions d’utilisation', updated: 'Mises à jour le 5 décembre 2026',
  intro: 'En utilisant WindView, vous acceptez ces conditions.',
  sections: [
    ['Les prévisions sont des estimations', ['Les données de vent, de vagues et de marée proviennent de modèles de prévision (Open-Meteo), pas de stations sur le spot, et peuvent être fausses. Utilisez WindView comme aide et vérifiez toujours les conditions sur place avant d’aller à l’eau.']],
    ['La sécurité relève du pratiquant', ['Le kitesurf, la planche à voile et le wingfoil comportent des risques. La décision de naviguer, le matériel choisi et le respect des règles locales sont sous votre responsabilité. WindView n’est pas responsable des dommages ou accidents liés à l’utilisation des informations du site.']],
    ['Compte', ['Le compte est personnel. Utilisez votre propre e-mail et n’essayez pas d’accéder aux données d’autrui ni de perturber le site. Nous pouvons suspendre les comptes utilisés de façon abusive.']],
    ['Service gratuit et évolutions', ['WindView est gratuit et peut évoluer, proposer des fonctions payantes (Premium) ou s’arrêter. Les fonctions payantes auront leurs propres conditions, présentées avant l’achat.']],
    ['Partenaires et annonces', ['Les hôtels, écoles et boutiques présentés sur le site sont responsables de leurs propres services.']],
    ['Droit applicable', ['Ces conditions sont régies par le droit brésilien.']],
  ],
};

const DE_PRIVACY: LegalDoc = {
  title: 'Datenschutzerklärung', updated: 'Aktualisiert am 5. Dezember 2026',
  intro: 'WindView zeigt Wind-, Wellen- und Gezeitenvorhersagen für Windsportarten. Diese Erklärung beschreibt klar, welche Daten wir speichern und warum – gemäß der brasilianischen LGPD und der DSGVO.',
  sections: [
    ['Was wir speichern', [
      'Ohne Konto: keine personenbezogenen Daten. Sprache und Lieblingsspots werden in deinem eigenen Browser gespeichert.',
      'Mit Konto: deine E-Mail-Adresse (zum Anmelden) und was du selbst im Profil angibst: Gewicht, Sportarten, Niveau und Hausspot. Außerdem deine Favoriten und die Windalarme, die du anforderst.',
      'Anonyme Zählungen, wie oft die Einladungen zur Registrierung gesehen oder angetippt werden, ohne Bezug zu deiner Person.',
    ]],
    ['Wofür wir sie nutzen', [
      'Zum Anmelden, um Favoriten zwischen Geräten abzugleichen, Kite-, Wing- und Segelgrößen für dein Gewicht zu berechnen und – sobald die Alarme aktiv sind – dich per E-Mail zu benachrichtigen, wenn dein Spot läuft.',
      'Wir verkaufen deine Daten nicht und nutzen sie nicht für personalisierte Werbung.',
    ]],
    ['Wer die Daten verarbeitet', ['Wir nutzen Supabase (Datenbank und Anmeldung) und Vercel (Hosting), die Daten mit vertraglichen Garantien auch auf Servern außerhalb Brasiliens verarbeiten können. Die Vorhersagen stammen von Open-Meteo, das keine Daten von dir erhält.']],
    ['Speicherdauer', ['Solange dein Konto besteht. Beim Löschen des Kontos werden E-Mail, Profil, Favoriten und Alarme gelöscht.']],
    ['Deine Rechte', ['Du kannst deine Daten unter „Mein Konto“ einsehen und korrigieren und dein Konto jederzeit mit „Mein Konto löschen“ entfernen. Für alle anderen Anliegen kontaktiere uns über die Seite „Werben“.']],
    ['Cookies und lokaler Speicher', ['Wir verwenden ein Cookie für deine Sprache und den Browserspeicher für Favoriten und die Anmeldung. Keine Werbe- oder Drittanbieter-Tracking-Cookies.']],
    ['Kinder', ['WindView richtet sich nicht an Kinder unter 13 Jahren. Minderjährige sollten ein Konto mit Wissen der Eltern nutzen.']],
    ['Änderungen', ['Ändert sich diese Erklärung, aktualisieren wir das Datum oben und informieren Kontoinhaber bei wichtigen Änderungen per E-Mail.']],
  ],
};
const DE_TERMS: LegalDoc = {
  title: 'Nutzungsbedingungen', updated: 'Aktualisiert am 5. Dezember 2026',
  intro: 'Mit der Nutzung von WindView akzeptierst du diese Bedingungen.',
  sections: [
    ['Vorhersagen sind Schätzungen', ['Wind-, Wellen- und Gezeitendaten stammen aus Vorhersagemodellen (Open-Meteo), nicht von Messstationen am Spot, und können falsch sein. Nutze WindView als Hilfe und prüfe die Bedingungen immer vor Ort, bevor du aufs Wasser gehst.']],
    ['Sicherheit liegt in deiner Verantwortung', ['Kitesurfen, Windsurfen und Wingfoilen sind mit Risiken verbunden. Die Entscheidung zu fahren, das gewählte Material und die Einhaltung lokaler Regeln liegen in deiner Verantwortung. WindView haftet nicht für Schäden oder Unfälle aus der Nutzung der Informationen.']],
    ['Konto', ['Das Konto ist persönlich. Verwende deine eigene E-Mail-Adresse und versuche nicht, auf fremde Daten zuzugreifen oder die Seite zu stören. Missbräuchlich genutzte Konten können gesperrt werden.']],
    ['Kostenloser Dienst und Änderungen', ['WindView ist kostenlos und kann sich ändern, kostenpflichtige Funktionen (Premium) erhalten oder eingestellt werden. Kostenpflichtige Funktionen haben eigene Bedingungen, die vor dem Kauf angezeigt werden.']],
    ['Partner und Anzeigen', ['Hotels, Schulen und Shops auf der Seite sind für ihre eigenen Leistungen verantwortlich.']],
    ['Anwendbares Recht', ['Es gilt brasilianisches Recht.']],
  ],
};

const IT_PRIVACY: LegalDoc = {
  title: 'Informativa sulla privacy', updated: 'Aggiornata il 5 dicembre 2026',
  intro: 'WindView mostra previsioni di vento, onde e marea per gli sport di vento. Questa informativa spiega in modo semplice quali dati conserviamo e perché, nel rispetto della LGPD brasiliana e del GDPR.',
  sections: [
    ['Cosa conserviamo', [
      'Senza account: nessun dato personale. Lingua e spot preferiti restano salvati nel tuo browser.',
      'Con un account: la tua e-mail (per accedere) e ciò che inserisci nel profilo: peso, sport, livello e spot di casa. Conserviamo anche i tuoi preferiti e gli avvisi di vento che richiedi.',
      'Conteggi anonimi di quante volte gli inviti alla registrazione vengono visti o toccati, senza nulla che ti identifichi.',
    ]],
    ['A cosa servono', [
      'Per farti accedere, sincronizzare i preferiti tra dispositivi, calcolare la misura di aquilone, wing o vela per il tuo peso e, quando gli avvisi saranno attivi, avvisarti via e-mail quando c’è vento nel tuo spot.',
      'Non vendiamo i tuoi dati e non li usiamo per pubblicità mirata.',
    ]],
    ['Chi tratta i dati', ['Usiamo Supabase (database e accesso) e Vercel (hosting), che possono trattare i dati su server fuori dal Brasile con garanzie contrattuali. Le previsioni provengono da Open-Meteo, che non riceve alcun tuo dato.']],
    ['Per quanto tempo', ['Finché esiste il tuo account. Eliminandolo cancelliamo e-mail, profilo, preferiti e avvisi.']],
    ['I tuoi diritti', ['Puoi vedere e correggere i tuoi dati in Il mio account ed eliminare l’account in qualsiasi momento con il pulsante «Elimina il mio account». Per ogni altra richiesta, contattaci dalla pagina Pubblicità.']],
    ['Cookie e memoria locale', ['Usiamo un cookie per ricordare la lingua e la memoria del browser per i preferiti e per mantenere l’accesso. Nessun cookie pubblicitario o di tracciamento di terze parti.']],
    ['Minori', ['WindView non è rivolto ai minori di 13 anni. I minorenni devono usare l’account con il consenso dei genitori.']],
    ['Modifiche', ['Se questa informativa cambia, aggiorniamo la data qui sopra e, per modifiche importanti, avvisiamo via e-mail chi ha un account.']],
  ],
};
const IT_TERMS: LegalDoc = {
  title: 'Termini di utilizzo', updated: 'Aggiornati il 5 dicembre 2026',
  intro: 'Usando WindView accetti questi termini.',
  sections: [
    ['Le previsioni sono stime', ['I dati di vento, onde e marea provengono da modelli di previsione (Open-Meteo), non da stazioni sullo spot, e possono essere sbagliati. Usa WindView come supporto e verifica sempre le condizioni sul posto prima di entrare in acqua.']],
    ['La sicurezza è responsabilità di chi esce', ['Kitesurf, windsurf e wingfoil comportano rischi. La decisione di uscire, l’attrezzatura scelta e il rispetto delle regole locali sono tua responsabilità. WindView non risponde di danni o incidenti derivanti dall’uso delle informazioni del sito.']],
    ['Account', ['L’account è personale. Usa la tua e-mail e non cercare di accedere ai dati altrui o di disturbare il sito. Possiamo sospendere gli account usati in modo abusivo.']],
    ['Servizio gratuito e modifiche', ['WindView è gratuito e può cambiare, aggiungere funzioni a pagamento (Premium) o chiudere. Le funzioni a pagamento avranno condizioni proprie, mostrate prima dell’acquisto.']],
    ['Partner e annunci', ['Hotel, scuole e negozi presenti sul sito sono responsabili dei propri servizi.']],
    ['Legge applicabile', ['Questi termini sono regolati dalla legge brasiliana.']],
  ],
};

const JA_PRIVACY: LegalDoc = {
  title: 'プライバシーポリシー', updated: '2026年12月5日更新',
  intro: 'WindViewはウインドスポーツ向けに風・波・潮の予報を表示します。本ポリシーでは、ブラジルのLGPDおよびEUのGDPRに沿って、どのデータをなぜ保存するかをわかりやすく説明します。',
  sections: [
    ['保存するデータ', [
      'アカウントなし：個人データは保存しません。言語とお気に入りのスポットはお使いのブラウザに保存されます。',
      'アカウントあり：ログイン用のメールアドレスと、プロフィールにご自身で入力した体重・スポーツ・レベル・ホームスポット。お気に入りとリクエストした風アラートも保存します。',
      '登録案内が表示・タップされた回数の匿名カウント（個人を特定する情報は含みません）。',
    ]],
    ['利用目的', [
      'ログイン、端末間でのお気に入りの同期、体重に合わせたカイト・ウイング・セールのサイズ計算、そしてアラート開始後は、選んだスポットに風が吹いたときのメール通知に使います。',
      'データを販売したり、ターゲティング広告に使ったりすることはありません。',
    ]],
    ['データの保管先', ['Supabase（データベースとログイン）とVercel（ウェブホスティング）を利用しており、契約上の保護のもとブラジル国外のサーバーで処理される場合があります。予報はOpen-Meteoから取得しますが、Open-Meteoにお客様のデータは送られません。']],
    ['保存期間', ['アカウントがある間保存します。アカウントを削除すると、メールアドレス、プロフィール、お気に入り、アラートを消去します。']],
    ['お客様の権利', ['マイアカウントでデータの確認・修正ができ、「アカウントを削除」ボタンでいつでも削除できます。その他のご要望は「広告掲載」ページの連絡先からお問い合わせください。']],
    ['Cookieとローカルストレージ', ['言語を記憶するCookieを1つ使用し、お気に入りとログイン状態の保持にブラウザのストレージを使います。広告や第三者のトラッキングCookieは使用しません。']],
    ['未成年の方', ['WindViewは13歳未満の方を対象としていません。18歳未満の方は保護者の了承のもとでご利用ください。']],
    ['変更', ['本ポリシーを変更した場合は上記の日付を更新し、重要な変更はアカウント保有者にメールでお知らせします。']],
  ],
};
const JA_TERMS: LegalDoc = {
  title: '利用規約', updated: '2026年12月5日更新',
  intro: 'WindViewを利用することで、本規約に同意したものとみなします。',
  sections: [
    ['予報は推定です', ['風・波・潮のデータは予報モデル（Open-Meteo）によるもので、スポットの観測所のデータではなく、外れることがあります。WindViewは参考として使い、海に入る前に必ず現地の状況を確認してください。']],
    ['安全は利用者の責任です', ['カイトサーフィン、ウインドサーフィン、ウイングフォイルには危険が伴います。出艇の判断、道具の選択、現地ルールの遵守はご自身の責任です。サイトの情報の利用により生じた損害や事故について、WindViewは責任を負いません。']],
    ['アカウント', ['アカウントは個人用です。ご自身のメールアドレスを使用し、他人のデータへのアクセスやサイトの妨害を試みないでください。不正な利用が認められたアカウントは停止することがあります。']],
    ['無料サービスと変更', ['WindViewは無料で、内容の変更、有料機能（Premium）の追加、サービス終了を行う場合があります。有料機能には、購入前に提示する独自の条件があります。']],
    ['パートナーと広告', ['サイトに掲載されるホテル、スクール、ショップは、それぞれのサービスに責任を負います。']],
    ['準拠法', ['本規約はブラジル法に準拠します。']],
  ],
};

const DOCS: Record<Locale, { privacy: LegalDoc; terms: LegalDoc }> = {
  pt: { privacy: PT_PRIVACY, terms: PT_TERMS }, en: { privacy: EN_PRIVACY, terms: EN_TERMS }, es: { privacy: ES_PRIVACY, terms: ES_TERMS },
  fr: { privacy: FR_PRIVACY, terms: FR_TERMS }, de: { privacy: DE_PRIVACY, terms: DE_TERMS }, it: { privacy: IT_PRIVACY, terms: IT_TERMS },
  ja: { privacy: JA_PRIVACY, terms: JA_TERMS },
};
export const legalDoc = (lang: Locale, kind: 'privacy' | 'terms') => DOCS[lang][kind];
