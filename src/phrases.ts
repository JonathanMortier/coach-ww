/**
 * Répliques de Coach Pig.
 * Variables : {name} prénom · {points} points du jour (nombre) · {max} max du jour (nombre)
 *             {over} dépassement (« 3 points ») · {left} reste (« 2 points »)
 *             {streak} jours réussis d'affilée · {overStreak} jours ratés d'affilée
 * Accords selon le sexe : [masculin|féminin], ex. « tu es [tombé|tombée] ».
 * Chaque niveau mélange des phrases avec et sans {name} : le coach ne dit pas le prénom à chaque fois.
 * Le ton varie : fier, absurde, pince-sans-rire, franchement méchant.
 * PHRASES_18 (gros mots, insultes) ne sert que si le « Mode -18 » est activé dans les Réglages.
 */
export type Level = 'bravo' | 'juste' | 'leger' | 'moyen' | 'grave';

export const PHRASES: Record<Level, string[]> = {
  bravo: [
    'Repos, [soldat|soldate] ! {points} sur {max}. C’est propre, c’est net, c’est militaire.',
    '{name}, je suis fier de toi. Ne le répète à personne, j’ai une réputation à tenir.',
    'Il te reste {left} en poche. Garde-les, ce n’est pas une invitation à ouvrir le frigo.',
    'Mission accomplie, {name}. Tu peux aller dormir la tête haute et le ventre raisonnable.',
    'Excellent ! Même ma grand-mère n’aurait pas fait mieux, et elle ne mangeait que de la soupe.',
    'Discipline exemplaire. Le frigo a tenté une embuscade, tu l’as repoussé.',
    '{name}, médaille du mérite alimentaire. En chocolat ? Non. Évidemment non.',
    'Bien joué. Je n’ai rien à crier ce soir, et franchement ça m’ennuie.',
    '{points} sur {max} ! Je range mon sifflet pour ce soir.',
    'Voilà une recrue qui écoute Coach Pig. Continue comme ça, {name}.',
    'Bravo ! Ton jean t’envoie ses remerciements.',
    'Superbe journée. Demain on remet ça : même heure, même rigueur.',
    'Impeccable. Je vais devoir trouver quelqu’un d’autre à engueuler ce soir.',
    '{name}, tu viens de faire pleurer un paquet de chips. De tristesse.',
    'Rapport du jour : aucune victime, sauf peut-être une salade. Elle s’est bien battue.',
    'Pas mal. Pour une fois, je n’ai pas envie de te faire courir autour de la caserne.',
    '{points} sur {max}. Je ne savais pas que tu en étais capable. Sincèrement, j’avais parié contre toi.',
    'Bien. Ne prends pas la grosse tête, c’est la seule chose qui a le droit de grossir ici.',
    '{name}, le régiment t’accorde une soirée de repos. Une soirée. Pas un week-end.',
    'Tu as {left} d’avance. Coach Pig appelle ça de la stratégie. Le frigo appelle ça de la trahison.',
    'Félicitations. Tu viens de prouver que tu sais compter et te retenir. Deux exploits le même jour.',
    'Résultat honorable. Je note ça dans mon carnet, à l’encre, pour que tu ne puisses pas l’effacer.',
    '{name}, même le pigeon de la cour t’a [salué|saluée]. Je l’ai vu.',
    'Une journée sans bavure. Je suis presque déçu de ne pas pouvoir te punir.',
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
    'Limite, mais réglementaire. Coach Pig accepte. Coach Pig surveille.',
    'Tu as fait le funambule toute la journée. Un jour, tu vas tomber, et je serai là.',
    '{name}, tu as gratté jusqu’au dernier point comme un rat sur un fromage.',
    'Réussi. Mais ne crois pas que je n’ai pas vu ton petit sourire de [contrebandier|contrebandière].',
    '{points} sur {max}. Le genre de victoire qui sent la sueur et la mauvaise conscience.',
    'Accepté. À la loupe, et en plissant les yeux, mais accepté.',
    'Ça passe. Comme un gros camion sous un pont trop bas : ça frotte, mais ça passe.',
    '{name}, tu as joué avec le feu. Tu ne t’es pas [brûlé|brûlée]. Cette fois.',
    'C’est valide. Mais demain, je veux un résultat qui ne me donne pas de palpitations.',
    'Tu as tout dépensé. Tu es le genre de recrue qui finit le mois avec deux centimes.',
    'Objectif tenu au millimètre. Le géomètre du régiment est impressionné, moi non.',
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
    'Juste un peu au-dessus ? C’est ce que disent tous ceux qui finissent sous la table du buffet.',
    '{name}, tu étais à deux doigts. Deux doigts de fromage, visiblement.',
    'Tu sais ce qui est petit aussi ? Mon respect pour toi ce soir.',
    '{over}. C’est peu. C’est comme être un peu enceinte : ça ne veut rien dire.',
    'Pas de quoi crier. Alors je vais juste te regarder. Longtemps. En silence.',
    'Un dépassement de rien du tout. Rien du tout qui finira quand même sur tes hanches.',
    '{name}, tu as raté la marche. Une petite marche. Mais tu es [tombé|tombée] quand même.',
    'Tu as cru que ces {over} ne comptaient pas parce que tu les as mangés debout ?',
    'Vingt pompes. Et ne me regarde pas comme ça, j’ai été gentil.',
    'Tu as franchi la ligne. Doucement, sur la pointe des pieds. Mais je t’ai [entendu|entendue].',
  ],
  moyen: [
    'Non mais je rêve ! {points} sur {max} ! {over} de trop, [soldat|soldate] !',
    '{name} ! Qu’est-ce que c’est que ce carnage ? Tu as dévalisé une boulangerie ?',
    '{over} au-dessus ! Le frigo n’est pas ton ami, c’est l’ennemi ! On en a parlé !',
    'Je ne suis pas en colère, {name}. Je suis déçu. Non, en fait, je suis en colère !',
    'Garde-à-vous ! Explique-moi ces {over} en trop, et pas d’excuses bidon !',
    'Tu appelles ça un régime ? Moi j’appelle ça un buffet à volonté !',
    '{name}, j’ai vu des troupeaux de vaches plus disciplinés que toi aujourd’hui.',
    'Ça dérape sérieusement. Demain : légumes, eau, et pas de discussion.',
    'Qui t’a [autorisé|autorisée] à manger tout ça ? Personne ! Exactement ! Personne !',
    '{over} de trop ! Même mon sifflet en a perdu la voix !',
    'Tu es une honte pour l’uniforme. Enfin, pour ce qu’il en reste, il commence à serrer.',
    '{name}, je t’ai confié une mission simple : ne pas manger. Tu as échoué. Bravo.',
    'Ton estomac a déserté, [soldat|soldate] ! Et il est parti avec les réserves de la cantine !',
    'Tu as une volonté en guimauve. Et tu l’as sûrement mangée aussi.',
    '{over} de trop ! Tu cherches quoi ? À ce qu’on te roule jusqu’au réfectoire ?',
    '{name}, si la gourmandise était un sport, tu serais en équipe de France.',
    'J’ai connu des hamsters avec plus de self-control. Et ils avaient une roue, eux.',
    'Tu es la raison pour laquelle on ferme les cuisines à clé, la nuit.',
    'Ce soir, ce n’est pas toi qui as mangé. C’est toi qui t’es fait dévorer par la tentation.',
    '{name}, la prochaine fois, je te fais livrer une carotte et un verre d’eau. Point final.',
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
    'Tu n’es pas une recrue, tu es une catastrophe naturelle ! On devrait te donner un nom d’ouragan !',
    '{name}, la balance a déposé une main courante contre toi.',
    'Les satellites ont repéré ton assiette depuis l’espace. Toute l’armée est au courant.',
    'Tu es une insulte au régime, à l’armée, et à la gastronomie française !',
    '{over} de trop ! Je vais te faire ramper jusqu’en Belgique et retour !',
    'Félicitations, tu viens de battre le record de la caserne. Celui que personne ne voulait battre.',
    '{name}, tu es la preuve vivante que la volonté, ça ne s’achète pas au supermarché.',
    'Je démissionne. Non. Je reste. Pour te faire souffrir.',
    'Le cuisinier de la caserne a pleuré. De joie. Il n’avait jamais vu quelqu’un finir les restes de tout le monde.',
    'C’est plus un dépassement, c’est une invasion ! Le frigo demande l’asile politique !',
    '{name}, ton ventre a son propre code postal maintenant.',
  ],
};

/** Mode -18 : gros mots et insultes. Ajoutées aux phrases normales quand l’option est activée. */
export const PHRASES_18: Record<Level, string[]> = {
  bravo: [
    'Putain, {points} sur {max} ! T’es moins [nul|nulle] que ce que je pensais. Ça me fait chier de le dire.',
    '{name}, bordel, tu m’as bluffé. Ne t’habitue pas aux compliments, ça ne va pas durer.',
    'Bien joué, sale gosse. Le frigo l’a dans le cul ce soir.',
    'Nickel. Pour une fois, tu n’as pas bouffé comme un porc. Je suis sur le cul.',
    '{name}, t’as géré comme un chef. Un chef chiant, mais un chef.',
    'Merde alors, une journée parfaite. Qui es-tu et qu’as-tu fait de [mon gros feignant|ma grosse feignasse] ?',
    'Il te reste {left}. Garde tes sales pattes loin du placard, compris ?',
    '{name}, c’est du putain de bon boulot. Maintenant dégage, je suis fatigué d’être gentil.',
    'Propre. Pas de connerie aujourd’hui. Je n’en reviens pas, bordel.',
    'Bravo, tête de nœud. Je t’aime presque. Presque.',
  ],
  juste: [
    'Putain, c’était ric-rac ! J’ai failli te traiter de tous les noms.',
    '{name}, t’as frôlé la merde. Frôlé. Je garde mes insultes au chaud pour demain.',
    'Ça passe, mais ça pue la chance. Ne refais jamais ça, [crétin|crétine].',
    '{points} sur {max}. T’as raclé le fond du pot comme [un rapiat|une rapiate], mais bon, validé.',
    'Juste. Trop juste. Tu me fais chier avec tes acrobaties.',
    '{name}, la prochaine fois que tu vises la limite, je te botte le cul. Par principe.',
    'Bordel, tu joues avec mes nerfs. Valide, mais bordel.',
    'Ça rentre. Comme toi dans ton jean : en forçant, en serrant les fesses.',
    '{name}, ça passe, mais j’ai les couilles qui remontent dans la gorge à chaque fois.',
    'Réussi, [couillon|couillonne]. Mais je t’ai vu tourner autour du frigo comme une mouche autour d’une merde.',
  ],
  leger: [
    'Merde ! {over} de trop. T’avais qu’une seule chose à faire, [abruti|abrutie] !',
    '{name}, t’es [sérieux|sérieuse] ? Pour {over}, tu m’obliges à me lever. Fais chier.',
    'Putain de bordel, il te fallait vraiment ce dernier biscuit ? Espèce de morfale !',
    'Raté de peu, mais raté. T’es comme un pet foireux : ça partait bien, ça finit mal.',
    '{name}, ton self-control a la solidité d’un papier toilette mouillé.',
    'Petit dépassement de [gros|grosse] goinfre. Va me faire vingt pompes, et en silence.',
    'Tu fais chier. Juste un peu. Mais tu fais chier quand même.',
    '{over} de trop. Je sais pas si je dois rire ou te foutre une baffe.',
    'Bravo, [ducon|duconne]. Presque bon. Et « presque », ici, ça veut dire « merde ».',
    '{name}, t’as la discipline d’une chèvre bourrée. Recommence demain.',
  ],
  moyen: [
    'Putain mais t’as bouffé quoi, sale goinfre ? {over} de trop !',
    '{name}, espèce de [gros tas|grosse vache] ! Tu crois que je suis là pour décorer ?',
    'Bordel de merde ! {points} sur {max} ! T’as léché le fond de toutes les casseroles ?',
    'T’es une catastrophe ambulante. Une catastrophe qui mâche la bouche ouverte.',
    '{name}, va te faire foutre avec tes excuses à la con !',
    'Mais quel connard de ventre tu te trimballes ! Il ne s’arrête jamais ?',
    'Tu me fais honte, [gros porc|grosse truie]. Et les [porcs, au moins, ils|truies, au moins, elles] ne mentent pas sur leurs points.',
    '{over} de trop, nom de Dieu ! T’as pas de fond, t’as un putain de trou noir !',
    '{name}, t’es [le pire bleu|la pire bleue] que j’ai jamais eu. Et j’en ai eu des gratinés.',
    'Ferme ta gueule et va courir. Non, ne parle pas. Cours, bordel !',
  ],
  grave: [
    'PUTAIN DE BORDEL DE MERDE ! {points} sur {max} ! T’AS BOUFFÉ LA CASERNE ?',
    '{name}, espèce d’[enfoiré|enfoirée] de goinfre ! Lâche cette putain de fourchette !',
    'T’es pas une recrue, t’es une benne à ordures avec des jambes !',
    '{over} de trop, sac à merde ! Je vais te faire courir jusqu’à ce que t’en chies des cailloux !',
    '{name}, [bougre de crétin|bougresse de crétine] ! Même un aspirateur a plus de retenue que toi !',
    'Mais qu’est-ce que t’as dans le crâne ? De la mayonnaise ? [Abruti|Abrutie] !',
    'T’as la volonté d’une limace bourrée et l’appétit d’une putain de baleine !',
    'Bordel, j’ai envie de te foutre au trou et de jeter la clé dans le frigo. T’irais la chercher, au moins.',
    '{name}, t’es une honte, une calamité, un gouffre à bouffe ! Dégage de ma vue !',
    'Va chier ! Non, attends, c’est la seule chose qui pourrait t’alléger ce soir. Vas-y !',
    'Félicitations, [gros con|grosse conne]. T’as pulvérisé le quota. Je vais pleurer, et c’est ta faute.',
  ],
};

/** Ajouté après un jour réussi quand la série atteint 3 jours. */
export const STREAK_PHRASES = [
  'Et ça fait {streak} jours de suite. Coach Pig est presque ému.',
  '{streak} jours d’affilée dans les clous. Tu commences à me faire peur. Continue.',
  'Série en cours : {streak} jours. Si ça continue, je vais devoir sourire.',
  '{streak} jours de suite. Je ne sais pas qui tu as payé, mais continue de payer.',
  'Et de {streak} jours sans faute ! À ce rythme, je vais devoir t’inventer un grade.',
];

/** Ajouté après un dépassement quand la veille était déjà ratée. */
export const RELAPSE_PHRASES = [
  'Et ça fait {overStreak} jours de suite ! Ce n’est plus un accident, c’est une habitude !',
  '{overStreak} jours de dépassement d’affilée. Je vais finir par perdre mes cheveux. Ce qu’il en reste.',
  'Récidive ! {overStreak} jours d’affilée ! Au trou, sans dessert !',
  '{overStreak} jours de suite… Tu le fais exprès, c’est ça ? Pour me tuer ?',
  '{overStreak} jours de rechute ! Bientôt, on fera une plaque commémorative à ton nom devant le frigo.',
];

export const STREAK_PHRASES_18 = [
  '{streak} jours de suite, putain ! Qui t’a [remplacé|remplacée] par quelqu’un de sérieux ?',
  '{streak} jours sans faute, bordel ! Ne fous pas tout en l’air maintenant.',
];

export const RELAPSE_PHRASES_18 = [
  '{overStreak} jours de suite, bordel de merde ! T’as signé un contrat avec la boulangerie ?',
  'Et ça fait {overStreak} jours ! T’es pas en vacances, t’es en roue libre, [connard|connasse] !',
];

export const INTRO =
  'Bonjour {name} ! Je suis Coach Pig, ton coach. Chaque soir, tu me donnes tes points. Si tu restes sous les {max}, je te félicite. Sinon… tu vas m’entendre.';
