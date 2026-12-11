const t = (text, ...levels) => ({ type: 'truth', text, levels });
const d = (text, ...levels) => ({ type: 'dare', text, levels });

const DEFAULT_ITEMS = [
  // ===================== FÁCIL =====================
  // Verdades
  t('Qual foi seu maior mico em público?', 'facil'),
  t('Qual é a sua comida favorita no mundo?', 'facil'),
  t('Qual é o seu maior medo bobo?', 'facil'),
  // Desafios
  d('Imite um animal por 15 segundos.', 'facil'),
  d('Fale uma frase inteira sem usar a letra "a".', 'facil'),
  d('Mande um emoji aleatório para o último contato do WhatsApp.', 'facil'),

  // ===================== MÉDIO =====================
  // Verdades
  t('Qual foi a maior mentira que você já contou?', 'medio'),
  t('Quem do grupo seria o pior colega de casa?', 'medio'),
  t('Qual mensagem você já se arrependeu de enviar?', 'medio'),
  t('O que te faz corar na hora?', 'medio'),
  // Desafios
  d('Deixe o grupo escolher sua foto de perfil por 10 minutos.', 'medio'),
  d('Cante o refrão da última música que você ouviu.', 'medio'),
  d('Fale com outro sotaque nas próximas 3 rodadas.', 'medio'),

  // ===================== DIFÍCIL =====================
  // Verdades
  t('Qual foi a coisa mais vergonhosa que você já fez por alguém?', 'dificil'),
  t('Qual segredo você nunca contou para este grupo?', 'dificil'),
  t('Já deu um fora em alguém de forma cruel? Conte.', 'dificil'),
  // Desafios
  d('Conte uma história constrangedora sem pausar por 30 segundos.', 'dificil'),
  d('Ligue para alguém e cante parabéns sem motivo.', 'dificil'),
  d('Faça uma declaração dramática para a pessoa à sua esquerda.', 'dificil'),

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