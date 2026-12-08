const t = (text, ...levels) => ({ type: 'truth', text, levels });
const d = (text, ...levels) => ({ type: 'dare', text, levels });

const DEFAULT_ITEMS = [
  t('Qual foi seu maior mico em público?', 'facil'),
  t('Qual é a sua comida favorita no mundo?', 'facil'),
  t('Qual é o seu maior medo bobo?', 'facil'),
  d('Imite um animal por 15 segundos.', 'facil'),
  d('Fale uma frase inteira sem usar a letra "a".', 'facil'),
  d('Mande um emoji aleatório para o último contato do WhatsApp.', 'facil'),

  t('Qual foi a maior mentira que você já contou?', 'medio'),
  t('Quem do grupo seria o pior colega de casa?', 'medio'),
  t('Qual mensagem você já se arrependeu de enviar?', 'medio'),
  d('Deixe o grupo escolher sua foto de perfil por 10 minutos.', 'medio'),
  d('Cante o refrão da última música que você ouviu.', 'medio'),
  d('Fale com outro sotaque nas próximas 3 rodadas.', 'medio'),

  t('Qual foi a coisa mais vergonhosa que você já fez por alguém?', 'dificil'),
  t('Qual segredo você nunca contou para este grupo?', 'dificil'),
  t('Já deu um fora em alguém de forma cruel? Conte.', 'dificil'),
  d('Conte uma história constrangedora sem pausar por 30 segundos.', 'dificil'),
  d('Ligue para alguém e cante parabéns sem motivo.', 'dificil'),
  d('Faça uma declaração dramática para a pessoa à sua esquerda.', 'dificil'),

  t('Qual foi seu melhor beijo e por quê?', 'hot'),
  t('Quem do grupo você já achou atraente?', 'hot'),
  t('Qual a coisa mais ousada que você já fez num encontro?', 'hot'),
  d('Faça uma cantada para a pessoa que o grupo escolher.', 'hot'),
  d('Mande uma mensagem flertando para alguém (o grupo escolhe o texto).', 'hot'),
  d('Descreva seu beijo ideal em 20 segundos.', 'hot'),
].map((x, i) => ({ id: 'd' + i, ...x }));

module.exports = { DEFAULT_ITEMS };