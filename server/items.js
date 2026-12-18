const t = (text, ...levels) => ({ type: 'truth', text, levels });
const d = (text, ...levels) => ({ type: 'dare', text, levels });

const DEFAULT_ITEMS = [
  // ===================== FÁCIL =====================
  // Verdades
  t('Qual foi seu maior mico em público?', 'facil'),
  t('Qual é a sua comida favorita no mundo?', 'facil'),
  t('Qual é o seu maior medo bobo?', 'facil'),
  t('Qual foi a coisa mais estranha que você já comeu?', 'facil'),
  t('Qual foi a última vez que você chorou e por quê?', 'facil'),
  t('É pavê ou para comer?', 'facil'),
  // Desafios
  d('Imite um animal por 15 segundos.', 'facil'),
  d('Fale uma frase inteira sem usar a letra "a".', 'facil'),
  d('Descreva seu(a) melhor amigo(a) em 20 segundos.', 'facil'),
  d('Mande um emoji aleatório para o último contato do WhatsApp.', 'facil'),

  // ===================== MÉDIO =====================
  // Verdades
  t('Qual foi a maior mentira que você já contou?', 'medio'),
  t('Quem do grupo seria o pior colega de casa?', 'medio'),
  t('Qual mensagem você já se arrependeu de enviar?', 'medio'),
  t('Nunca mais comer arroz ou nunca mais comer feijão?', 'medio'),
  t('Qual foi a coisa mais estranha que você já fez por dinheiro?', 'medio'),
  t('O que te faz corar na hora?', 'medio'),
  // Desafios
  d('Deixe o grupo escolher sua foto de perfil por 10 minutos.', 'medio'),
  d('Deixe a pessoa à sua esquerda escolher seu papel de parede até o final do dia.', 'medio'),
  d('Mande uma foto da primeira coisa que está na sua frente.','medio'),
  d('Cante o refrão da última música que você ouviu.', 'medio'),
  d('Fale com outro sotaque nas próximas 3 rodadas.', 'medio'),

  // ===================== DIFÍCIL =====================
  // Verdades
  t('Qual foi a coisa mais vergonhosa que você já fez por alguém?', 'dificil'),
  t('Qual segredo você nunca contou para este grupo?', 'dificil'),
  t('Já deu um fora em alguém de forma cruel? Conte.', 'dificil'),
  t('Qual o lugar mais inusitado onde você já beijou alguém ou sonharia em beijar?','dificil'),
  t('Qual foi a maior mentira que você já contou para alguém que gosta?', 'dificil'),
  t('Qual foi a coisa mais ousada que você já fez num encontro?', 'dificil'),
  t('O que te faz corar na hora?', 'dificil'),
  // Desafios
  d('Conte uma história constrangedora sem pausar por 30 segundos.', 'dificil'),
  d('Ligue para alguém e cante parabéns sem motivo.', 'dificil'),
  d('Deixe alguém escolher uma palavra (simples) e você deve repiti-la de três jeitos diferentes: inocente, sensual, autoritário.','dificil'),
  d('Faça uma declaração dramática para a pessoa à sua esquerda.', 'dificil'),

  t('Você prefere fazer oral ou que alguém faça com você?', 'hot'),
  t('Qual seu limite absoluto? (O que você não faria nunca na cama)', 'hot'),
  t('Qual a coisa mais ousada que você já fez no ato?', 'hot'),
  t('Qual a fantasia sexual que você mais quer realizar?', 'hot'),
  t('Se você tivesse que dar uma nota de 1 a 10 para seu desempenho sexual, qual seria?', 'hot'),
  t('O que de dá mais prezer na cama?', 'hot'),
  t('Transar com a pessoa à sua direita ou nunca mais transar?','hot'),
  t('Qual é a duração ideal para o sexo para você (incluindo as preliminares)?','hot'),
  t('Existe algo que você gostaria de experimentar sexualmente, mas nunca teve coragem de pedir?','hot'),
  t('Qual o jeito mais inédito que você faria seu parceiro(a) gozar?', 'hot'),
  t('Diga um medo que você tem na hora H.','hot'),
  d('Diga a coisa mais safada para alguém do grupo da sua escolha.', 'hot'),
  d('Mande uma mensagem flertando para alguém (o grupo escolhe o texto).', 'hot'),
  d('Faça uma declaração sexual para a pessoa à sua esquerda.', 'hot'),
  d('Deixe alguém do grupo escolher um papel de parede sexual para você por 10 minutos.', 'hot'),
  // ===================== HOT =====================
  // Verdades
  t('Qual foi seu melhor beijo e por quê?', 'hot'),
  t('Quem do grupo você já achou atraente?', 'hot'),
  t('Qual a coisa mais ousada que você já fez num encontro?', 'hot'),
  t('Qual é a fantasia mais ousada que você contou para quase ninguém?', 'hot'),
  t('O que você faria primeiro se estivéssemos sozinhos atrás de uma porta trancada?', 'hot'),
  t('Você gosta devagar e provocante, ou direto ao ponto e intenso?', 'hot'),
  t('Que tipo de sussurro no seu ouvido te arrepia?', 'hot'),
  t('O que você sussurraria para mim se ninguém mais estivesse por perto?', 'hot'),
  t('Qual toque te deixa mais louco(a)?', 'hot'),
  t('Você se lembra com quantas pessoas você transou durante sua vida.', 'hot'),
  t('Engole ou cospe?', 'hot'),
  t('Já participou de uma orgia?', 'hot'),
  t('Já transou com duas pessoas ao mesmo tempo?', 'hot'),
  t('Qual a melhor posição durante o sexo para você?', 'hot'),
  t('Para você qual a coisa mais broxante durante a hora H?', 'hot'),
  t('Luz baixa ou escuridão total? Por quê?', 'hot'),
  t('Qual parte do seu próprio corpo você acha mais sexy?', 'hot'),
  t('Você já usou comida (chantily, chocolate...) em brincadeiras íntimas?', 'hot'),
  t('O que te dá mais confiança na cama?', 'hot'),
  // Desafios
  d('Faça uma cantada para a pessoa que o grupo escolher.', 'hot'),
  d('Mande uma mensagem flertando para alguém (o grupo escolhe o texto).', 'hot'),
  d('Descreva seu beijo ideal em 20 segundos.', 'hot'),
  d('Faça o elogio mais sedutor que você é capaz.', 'hot'),
  d('Diga a frase que você usaria para conquistar alguém que você quisesse.', 'hot'),
  d('Admita em qual parte de mim você está pensando agora.', 'hot'),
  d('Me diga como você me provocaria até eu não aguentar mais.', 'hot'),
  d('Admita que tipo de toque você quer agora.', 'hot'),
  d('Confesse qual momento desta noite te deixou mais excitado.', 'hot'),
].map((x, i) => ({ id: 'd' + i, ...x }));

module.exports = { DEFAULT_ITEMS };