/* Dados fictícios do protótipo */
const CATEGORIAS = ['Tecnologia','Idiomas','Design','Música','Culinária','Negócios','Bem-estar'];

const HABILIDADES = {
  'Programação em C#':'Tecnologia','Excel':'Tecnologia','Banco de dados SQL':'Tecnologia',
  'Inglês':'Idiomas','Espanhol':'Idiomas','Libras':'Idiomas',
  'Figma':'Design','Fotografia':'Design','Edição de vídeo':'Design',
  'Violão':'Música','Canto':'Música',
  'Confeitaria':'Culinária','Cozinha vegetariana':'Culinária',
  'Marketing digital':'Negócios','Oratória':'Negócios','Finanças pessoais':'Negócios',
  'Yoga':'Bem-estar','Meditação':'Bem-estar'
};

/* oferece: [habilidade, nível, verificada] */
const PESSOAS = [
  {id:'ana',nome:'Ana Beatriz Lima',cidade:'Recife, PE',nota:4.9,desc:'Designer de produto. Gosto de ensinar com projetos pequenos e reais.',oferece:[['Figma','Avançado',true],['Fotografia','Intermediário',false]],deseja:['Excel','Inglês'],
   avaliacoes:[['João P.',5,'Explicou componentes com muita paciência.'],['Carla M.',5,'Saí com um protótipo pronto.']]},
  {id:'bruno',nome:'Bruno Tavares',cidade:'Curitiba, PR',nota:4.7,desc:'Professor de inglês e músico nas horas vagas.',oferece:[['Inglês','Avançado',true],['Violão','Intermediário',false]],deseja:['Programação em C#','Fotografia'],
   avaliacoes:[['Marina C.',5,'Conversação leve e muito útil.'],['Rafa S.',4,'Ótimo material de apoio.']]},
  {id:'camila',nome:'Camila Nogueira',cidade:'Belo Horizonte, MG',nota:4.8,desc:'Confeiteira. Ensino do básico ao bolo de festa.',oferece:[['Confeitaria','Avançado',true],['Cozinha vegetariana','Intermediário',false]],deseja:['Marketing digital','Excel'],
   avaliacoes:[['Luana R.',5,'Meu primeiro brigadeiro gourmet deu certo.']]},
  {id:'diego',nome:'Diego Martins',cidade:'São Paulo, SP',nota:4.6,desc:'Desenvolvedor back-end. Aulas práticas de C# e SQL.',oferece:[['Programação em C#','Avançado',true],['Banco de dados SQL','Avançado',true]],deseja:['Espanhol','Violão'],
   avaliacoes:[['Pedro H.',5,'Finalmente entendi orientação a objetos.'],['Bia F.',4,'Exemplos claros.']]},
  {id:'elisa',nome:'Elisa Moraes',cidade:'Porto Alegre, RS',nota:5.0,desc:'Instrutora de yoga e meditação.',oferece:[['Yoga','Avançado',true],['Meditação','Avançado',false]],deseja:['Edição de vídeo','Figma'],
   avaliacoes:[['Nina A.',5,'Aula calma e bem guiada.']]},
  {id:'felipe',nome:'Felipe Andrade',cidade:'Fortaleza, CE',nota:4.5,desc:'Trabalho com marketing e adoro falar em público.',oferece:[['Marketing digital','Avançado',false],['Oratória','Intermediário',false]],deseja:['Inglês','Confeitaria'],
   avaliacoes:[['Sara T.',4,'Dicas diretas para minha loja.']]}
];
