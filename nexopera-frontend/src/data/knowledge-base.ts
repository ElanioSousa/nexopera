export interface Article {
  id: string
  title: string
  summary: string
  category: string
  views: number
  content: string
}

export const articles: Article[] = [
  {
    id: '1',
    title: 'Como redefinir sua senha',
    summary: 'Passo a passo para recuperar o acesso à sua conta.',
    category: 'Conta e Acesso',
    views: 320,
    content: 'Acesse a tela de login e clique em "Esqueci minha senha". Informe o e-mail cadastrado e siga as instruções enviadas para redefinir a senha. Escolha uma senha forte com pelo menos 8 caracteres, letras maiúsculas, minúsculas, números e caracteres especiais.',
  },
  {
    id: '2',
    title: 'Configurando e-mail corporativo',
    summary: 'Guia para configurar o Outlook com sua conta corporativa.',
    category: 'Suporte Técnico',
    views: 210,
    content: 'Abra o Outlook e clique em "Adicionar conta". Informe seu e-mail corporativo e a senha fornecida pela TI. Se solicitado, configure o servidor de entrada e saída de acordo com os dados enviados pela equipe de suporte.',
  },
  {
    id: '3',
    title: 'Conexão com VPN',
    summary: 'Como se conectar à rede da empresa de forma segura.',
    category: 'Rede',
    views: 185,
    content: 'Instale o cliente VPN disponibilizado pela TI. Abra o aplicativo, informe seu usuário corporativo e senha, e conecte-se ao servidor da região mais próxima. Mantenha a VPN ativa enquanto acessa sistemas internos.',
  },
  {
    id: '4',
    title: 'Instalação de softwares padrão',
    summary: 'Solicite e instale os softwares aprovados pela TI.',
    category: 'Software',
    views: 140,
    content: 'Verifique a lista de softwares aprovados na base de conhecimento. Abra um chamado na categoria Software informando qual aplicativo deseja instalar. A TI disponibilizará o pacote de instalação aprovado.',
  },
  {
    id: '5',
    title: 'Acesso ao sistema NexOpera',
    summary: 'Primeiros passos no sistema de gestão de chamados.',
    category: 'Conta e Acesso',
    views: 260,
    content: 'Acesse o portal e faça login com seu e-mail corporativo. No dashboard você acompanha seus chamados e estatísticas. Use "Novo Chamado" para abrir uma solicitação e "Meus Chamados" para acompanhar o andamento.',
  },
  {
    id: '6',
    title: 'Impressoras e scanners',
    summary: 'Como configurar e resolver problemas comuns de impressão.',
    category: 'Hardware',
    views: 95,
    content: 'Verifique se a impressora está ligada e conectada à rede. Abra um chamado na categoria Hardware se não for possível imprimir. Informe o modelo e o setor para que a TI possa diagnosticar com mais rapidez.',
  },
]