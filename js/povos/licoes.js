// As lições de cada saber: seis em cada um dos sete. Metade se ganha fazendo, de dia, e metade ouvindo, na roda.
// Os números, a divisão em lições e as falas são ideia do jogo. selo: X fonte antiga, A arqueologia, H Guarani de hoje, I ideia do jogo.
// quando: em que dia aparece. plantas: o que a lição ensina a achar; quem não sabe não vê no mapa.
const L = (n, onde, quando, muda, fala, selo, nota = '', plantas = []) => ({ n, onde, quando, muda, fala, selo, nota, plantas });
export const LICOES = {
  rastro: [
    L('Rastro fresco', 'na beira da mata, de manhã', '', 'Os bichos da mata aparecem mesmo longe de gente.', 'Folha virada, bicho passou faz pouco.', 'I'),
    L('Que bicho passou', 'seguindo uma pegada até o fim', '', 'Você vê qual bicho é antes de ir.', 'Pisa onde o bicho pisou, que ali não estala.', 'I'),
    L('Caminho da água', 'perto do rio, de tarde', '', 'As capivaras aparecem mesmo longe de gente.', 'Todo bicho tem sede na mesma hora.', 'I'),
    L('Fruta que chama bicho', 'no tempo frio, com pinhão no chão', 'yma', 'Perto de pinhão e de fruta, o bicho ouve menos o grupo.', 'Onde cai pinhão, chega queixada.', 'X', 'O guarani antigo tem muitos nomes para “planta de bicho”.'),
    L('Rastro na chuva', 'caçando em dia de chuva', 'chuva', 'A chuva deixa de apagar o rastro.', 'A água leva a pegada, mas não o galho quebrado.', 'I'),
    L('Pegada de fora', 'depois que o bando passa, na trilha', 'trilha', 'O aviso do bando chega mais cedo.', 'Quem pisa assim não é daqui.', 'I'),
  ],
  certeira: [
    L('Arco do pindó', 'quando uma palmeira é cortada', '', 'Até oito pessoas no grupo com arco. Sem isso, seis.', 'Do pindó sai o arco, a flecha e a paciência.', 'X', 'O uso da palmeira em arco e ponta tem registro.', ['jeriva']),
    L('Flecha reta', 'na aldeia, perto do fogo', '', 'A flecha de quem sabe vai um pouco mais longe.', 'Esquenta, endireita, olha de novo.', 'I'),
    L('Mirar no passo', 'com o bicho andando', '', 'Quem sabe acerta mais o bicho que corre.', 'Mira onde o bicho vai estar, não onde está.', 'I'),
    L('Ponta para cada bicho', 'antes de sair para caçar', '', 'O bicho ferido por quem sabe foge menos.', 'Ponta de paca não serve para anta.', 'I'),
    L('Corda na chuva', 'em dia de chuva', 'chuva', 'O arco não perde força quando chove.', 'Corda molhada mente para o braço.', 'I'),
    L('Flecha no peixe', 'no raso, com água clara', 'claro', 'Quem sabe pesca melhor da beira, sem canoa.', 'O peixe está mais embaixo do que parece.', 'I', 'Falta fonte para este povo e este tempo.'),
  ],
  tocaia: [
    L('Vento na cara', 'em qualquer caçada com vento', '', 'Na visão da mata, mostra para onde vai o cheiro do grupo.', 'Com o vento na cara, ninguém sente teu cheiro.', 'I'),
    L('Ficar parado', 'esperando o bicho chegar', '', 'Parado, quem sabe é menos ouvido.', 'Quem tem pressa volta de mão vazia.', 'I'),
    L('Fechar com ramo', 'na mata rala', '', 'Quem sabe se esconde também onde a mata é fraca.', 'Folha da mesma árvore, senão ele estranha.', 'I'),
    L('Hora da queixada', 'na frente de um bando de queixadas', '', 'Quem sabe se fere bem menos no avanço delas.', 'Quando batem o dente, já é tarde.', 'I'),
    L('Chamar no assobio', 'com um parente que vem de fora', '', 'O bicho parado vem na direção do grupo.', 'Assobia pouco. Quem assobia muito é gente.', 'I'),
    L('Sair sem barulho', 'na trilha, com o bando perto', 'trilha', 'Depois de atirar, quem sabe some mais depressa.', 'Primeiro o calcanhar, depois o resto.', 'I'),
  ],
  agua: [
    L('Fundo do bagre', 'pescando no poço escuro', '', 'Quem sabe pega peixe mesmo quando o cardume está fundo.', 'Bagre gosta do fundo e da sombra.', 'A', 'Peixes de couro são os mais comuns nos sítios guarani estudados.'),
    L('Cardume passando', 'de manhã, com água calma', '', 'Os cardumes aparecem mesmo longe de quem pesca.', 'Água arrepiada, cardume passando.', 'I'),
    L('Marisco no raso', 'de pé dentro da água', '', 'Mostra onde tem marisco.', 'O pé acha antes do olho.', 'A', 'Conchas de rio aparecem em sete sítios antigos.', ['marisco']),
    L('Rio que vai subir', 'na margem, em dia de chuva', 'chuva', 'Avisa da cheia antes de ela chegar.', 'Água barrenta desce primeiro.', 'I'),
    L('Canoa na correnteza', 'atravessando o rio', '', 'Com quem sabe, a canoa anda mais depressa.', 'Não briga com o rio, atravessa com ele.', 'I'),
    L('Planta do banhado', 'na beira do banhado', '', 'Mostra o piri para fazer corda.', 'O banhado parece parado e dá de tudo.', 'X', 'O banhado como lugar de colher tem registro. Juntar o piri a esta lição é ideia do jogo.', ['piri']),
  ],
  terra: [
    L('Plantas que se ajudam', 'plantando junto', '', 'Mostra o melhor lugar para cada planta.', 'Planta sozinha cansa, planta junto ajuda.', 'H', 'Entre os Mbya, as sementes vão misturadas em covas.', ['feijao', 'amendoim', 'ananas']),
    L('Tempo de plantar', 'no tempo quente', 'pyau', 'Mostra o que vale plantar agora.', 'Quando a mata floresce, a terra chama.', 'H', 'Os dois tempos do ano são registro moderno.'),
    L('Cinza na cova', 'depois da queimada', '', 'A roça nova começa com mais força.', 'Deixa a cinza esfriar antes de abrir a cova.', 'X', 'A cinza como adubo aparece em relato de 1620.'),
    L('Terra cansada', 'olhando a roça antiga', '', 'Mostra quanta força cada pedaço ainda tem.', 'Se o mato vem fraco, a terra está cansada.', 'X', 'Deixar a roça em descanso tem registro.'),
    L('Guardar semente', 'no tempo frio, depois da colheita', 'yma', 'Quem sabe guarda semente boa quando colhe.', 'A melhor espiga ninguém come.', 'X', 'Só de milho são 13 variedades antigas.', ['porongo', 'algodao']),
    L('Muda da mata', 'na mata, voltando para casa', '', 'Os pés plantados crescem mais depressa.', 'Leva com a terra dela.', 'X', 'Montoya registra a palavra guarani para transplantar.', ['jabuticaba', 'inga', 'butia', 'guajuvira', 'pitanga', 'guabiroba', 'timbauva']),
  ],
  trancado: [
    L('Cipó bom', 'tirando cipó na mata', '', 'Quem sabe constrói mais depressa. Mostra o cipó e o guembé.', 'Cipó bom aperta quando chove.', 'X', 'Casa amarrada com cipó tem registro.', ['timbo', 'guembe']),
    L('Cesto de taquara', 'sentado, perto do fogo', '', 'Quem sabe traz mais da mata. Mostra a tinta e o fio.', 'Aperta o fundo, o resto obedece.', 'I', '', ['catigua', 'urtigao']),
    L('Cobrir com palha', 'em cima da casa', '', 'O telhado aguenta a chuva forte. Mostra o que serve para cobrir.', 'Começa de baixo, como pena de bicho.', 'X', 'Cobertura de palha ou folha de palmeira tem registro.', ['capim', 'caete']),
    L('Casa comprida', 'quando a aldeia ergue uma casa', '', 'Cabe mais gente na casa nova. Mostra o cedro.', 'Casa comprida se amarra com muita mão.', 'X', 'Uma só casa longa abrigava muitas famílias.', ['cedro']),
    L('Emenda molhada', 'consertando em dia de chuva', 'chuva', 'A chuva não atrasa a construção.', 'Molhado estica, seco segura.', 'I'),
    L('Cobrir o fosso', 'quando um deles cai no fosso', 'fosso', 'O fosso fica mais difícil de notar.', 'Põe a mesma folha que já estava ali.', 'X', 'Fosso coberto de palha: relato do século XVI, no Paraguai.', ['caraguata']),
  ],
  ervas: [
    L('Pinhão no ponto', 'no pinhal, no tempo frio', 'yma', 'Mostra que pinheiro já está soltando.', 'Não derruba. Espera cair.', 'X', 'O cuidado com o pinhal tem registro.', ['pinhao']),
    L('Colher e deixar', 'em qualquer coleta', '', 'Mostra que lugar está cansado, e onde tem cogumelo e fruta.', 'Colhe só o que vai usar hoje.', 'H', 'Pedir licença e não exagerar são costumes Mbya de hoje.', ['urupe', 'jucara', 'jaracatia']),
    L('Folha de erva-mate', 'colhendo mate na mata', '', 'Mostra a erva-mate, e a roda com mate rende mais.', 'Deixa o galho novo para o ano que vem.', 'X', 'O mate já era cuidado antes dos espanhóis.', ['erva']),
    L('Caracol da chuva', 'logo depois da chuva', 'chuva', 'Mostra onde tem caracol.', 'Parou de chover, olha no tronco.', 'A', 'Aparece em sete sítios antigos.', ['caracol']),
    L('Palmeira caída', 'voltando a um pindó derrubado', '', 'Mostra onde a larva está pronta.', 'O besouro trabalha, a gente espera.', 'H', 'Prática registrada entre os Mbya.', ['tambu', 'takuaraso']),
    L('Folha para ferida', 'quando alguém se machuca', '', 'Quem se feriu sara mais depressa. Mostra a folha.', 'Olha bem a folha antes de arrancar.', 'I', 'O jogo não ensina a usar planta nenhuma.', ['espinheira']),
  ],
};
export const SELOS = { X: 'Fonte antiga', A: 'Arqueologia', H: 'Guarani de hoje', I: 'Ideia do jogo' };
// o que falta para a lição aparecer, dito de quem espera
export const ESPERA = { chuva: 'espera a chuva', yma: 'espera o tempo frio', pyau: 'espera o tempo quente', trilha: 'só na trilha do bando', claro: 'espera a água clarear', fosso: 'só com um fosso feito' };
