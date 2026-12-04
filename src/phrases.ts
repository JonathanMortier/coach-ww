/**
 * Répliques du sergent.
 * Variables : {name} prénom · {points} points du jour (nombre) · {max} max du jour (nombre)
 *             {over} dépassement (« 3 points ») · {left} reste (« 2 points »)
 *             {streak} jours réussis d'affilée · {overStreak} jours ratés d'affilée
 * Chaque niveau mélange des phrases avec et sans {name} : le coach ne dit pas le prénom à chaque fois.
 */
export type Level = 'bravo' | 'juste' | 'leger' | 'moyen' | 'grave';

export const PHRASES: Record<Level, string[]> = {
  bravo: [
    'Repos, soldat ! {points} sur {max}. C’est propre, c’est net, c’est militaire.',
    '{name}, je suis fier de toi. Ne le répète à personne, j’ai une réputation à tenir.',
    'Il te reste {left} en poche. Garde-les, ce n’est pas une invitation à ouvrir le frigo.',
    'Mission accomplie, {name}. Tu peux aller dormir la tête haute et le ventre raisonnable.',
    'Excellent ! Même ma grand-mère n’aurait pas fait mieux, et elle ne mangeait que de la soupe.',
    'Discipline exemplaire. Le frigo a tenté une embuscade, tu l’as repoussé.',
    '{name}, médaille du mérite alimentaire. En chocolat ? Non. Évidemment non.',
    'Bien joué. Je n’ai rien à crier ce soir, et franchement ça m’ennuie.',
    '{points} sur {max} ! Je range mon sifflet pour ce soir.',
    'Voilà une recrue qui écoute son sergent. Continue comme ça, {name}.',
    'Bravo ! Ton jean t’envoie ses remerciements.',
    'Superbe journée. Demain on remet ça : même heure, même rigueur.',
  ],
  juste: [
    'Pile dans les clous. {points} sur {max}. On frôle la ligne, mais on ne la franchit pas.',
    '{name}, c’était juste. Très juste. J’ai failli sortir le sifflet.',
    'Ça passe… de justesse. Comme un chat qui se faufile sous une porte qui se ferme.',
    'Objectif tenu. Mais je t’ai vu lorgner sur ce dernier biscuit, ne mens pas.',
    'Validé, {name}. Mais demain je veux de la marge, pas de l’acrobatie.',
    '{points} sur {max}. Tu as vidé le chargeur, mais tu n’as pas tiré à côté.',
    'Réussi, mais sans panache. Demain, on vise un peu plus bas.',
    'Dans les règles, {name}. Tout juste dans les règles. Je t’ai à l’œil.',
    'C’est bon. Et non, ça ne mérite pas un dessert pour fêter ça.',
    'Limite, mais réglementaire. Le sergent accepte. Le sergent surveille.',
  ],
  leger: [
    'Hé ho ! {over} de trop. Tu croyais que je ne compterais pas ?',
    '{name}… {points} sur {max}. Ce n’est pas un drame, mais c’est une faute. Vingt pompes !',
    'Petit dépassement, grosse déception. Je m’attendais à mieux.',
    '{over} en trop. C’était quoi ? Le carré de chocolat « juste pour goûter » ? Je connais la chanson.',
    'Attention, {name}. Un petit écart aujourd’hui, une grande pente demain.',
    'Tu as débordé de {over}. Rentrer un quart d’heure après le couvre-feu, c’est quand même en retard.',
    'Raté de peu. De peu, mais raté. Demain tu te rattrapes, compris ?',
    '{name}, ta balance m’a appelé. Elle est inquiète.',
    'Écart constaté. Le rapport est sur mon bureau. Ne recommence pas.',
    'Pas loin. Mais « pas loin », au régiment, on appelle ça « à côté ».',
  ],
  moyen: [
    'Non mais je rêve ! {points} sur {max} ! {over} de trop, soldat !',
    '{name} ! Qu’est-ce que c’est que ce carnage ? Tu as dévalisé une boulangerie ?',
    '{over} au-dessus ! Le frigo n’est pas ton ami, c’est l’ennemi ! On en a parlé !',
    'Je ne suis pas en colère, {name}. Je suis déçu. Non, en fait, je suis en colère !',
    'Garde-à-vous ! Explique-moi ces {over} en trop, et pas d’excuses bidon !',
    'Tu appelles ça un régime ? Moi j’appelle ça un buffet à volonté !',
    '{name}, j’ai vu des troupeaux de vaches plus disciplinés que toi aujourd’hui.',
    'Ça dérape sérieusement. Demain : légumes, eau, et pas de discussion.',
    'Qui t’a autorisé à manger tout ça ? Personne ! Exactement ! Personne !',
    '{over} de trop ! Même mon sifflet en a perdu la voix !',
  ],
  grave: [
    'C’EST UNE CATASTROPHE ! {points} sur {max} ! Tu as mangé pour toute la caserne ou quoi ?',
    '{name} ! Je n’en crois pas mes yeux ! Pose cette fourchette immédiatement !',
    'Alerte rouge ! Alerte rouge ! Dépassement de {over} ! Tout le monde aux abris !',
    'Ah bravo ! Tu veux une médaille ? Elle serait en chocolat et tu la mangerais !',
    '{name}, je vais devoir appeler ta mère. Et ton médecin. Et le pape.',
    'Mais c’est pas possible ! J’ai formé des centaines de recrues, aucune n’a fait ça !',
    '{points} points ?! Tu as confondu ton carnet avec un ticket de loto ?',
    'Inadmissible ! Demain, réveil à cinq heures, et on court jusqu’à ce que ces {over} demandent pardon !',
    '{name}, je ne crie pas. Si, je crie ! JE CRIE !',
    'Même le frigo a honte ce soir. Il me l’a dit.',
    'Tu as mangé quoi, un mammouth ? Un mammouth entier, avec les défenses ?',
  ],
};

/** Ajouté après un jour réussi quand la série atteint 3 jours. */
export const STREAK_PHRASES = [
  'Et ça fait {streak} jours de suite. Le sergent est presque ému.',
  '{streak} jours d’affilée dans les clous. Tu commences à me faire peur. Continue.',
  'Série en cours : {streak} jours. Si ça continue, je vais devoir sourire.',
];

/** Ajouté après un dépassement quand la veille était déjà ratée. */
export const RELAPSE_PHRASES = [
  'Et ça fait {overStreak} jours de suite ! Ce n’est plus un accident, c’est une habitude !',
  '{overStreak} jours de dépassement d’affilée. Je vais finir par perdre mes cheveux. Ce qu’il en reste.',
  'Récidive ! {overStreak} jours d’affilée ! Au trou, sans dessert !',
];

export const INTRO =
  'Bonjour {name} ! Je suis ton sergent. Chaque soir, tu me donnes tes points. Si tu restes sous les {max}, je te félicite. Sinon… tu vas m’entendre.';
