/**
 * Every user-visible string lives here, in pt-BR. Code stays in English.
 *
 * Keeping copy out of the JSX means a review pass touches one file, and an i18n
 * layer later is a swap rather than a refactor.
 */
export const strings = {
  app: {
    name: "Argus",
    tagline: "Acompanhamento de dispositivos em campo",
  },

  nav: {
    dashboard: "Painel",
    devices: "Dispositivos",
    users: "Usuários",
    logout: "Sair",
  },

  toast: {
    deviceCreated: "Dispositivo cadastrado.",
    deviceKeyRevoked: "Chave revogada.",
    userCreated: "Conta criada.",
  },

  common: {
    loading: "Carregando…",
    empty: "Nada por aqui ainda.",
    cancel: "Cancelar",
    close: "Fechar",
    confirm: "Confirmar",
    copy: "Copiar",
    copied: "Copiado",
    save: "Salvar",
    retry: "Tentar de novo",
    unexpectedError: "Algo deu errado. Tente de novo.",
    requiredField: "Campo obrigatório.",
  },

  connection: {
    connecting: "Conectando…",
    live: "Ao vivo",
    reconnecting: "Reconectando…",
    offline: "Sem conexão com o servidor",
  },

  login: {
    title: "Entrar",
    subtitle: "Use a conta fornecida pelo administrador.",
    email: "E-mail",
    emailPlaceholder: "voce@empresa.com.br",
    password: "Senha",
    submit: "Entrar",
    submitting: "Entrando…",
    invalidCredentials: "E-mail ou senha inválidos.",
    noSelfSignup: "Não há autocadastro. Fale com um administrador.",
    headline: "O instrumento da sua frota no campo.",
  },

  dashboard: {
    title: "Painel",
    subtitle: "Última posição de cada dispositivo.",
    empty: "Nenhum dispositivo reportou posição ainda.",
    coordinates: "Coordenadas",
    speed: "Velocidade",
    course: "Rumo",
    satellites: "Satélites",
    hdop: "HDOP",
    satellitesHelp: "Satélites usados no cálculo da posição. Abaixo de 4 não há fix.",
    hdopHelp:
      "Diluição horizontal de precisão. Quanto menor, melhor a geometria dos satélites.",
    age: "Idade do dado",
    stale: "Dado antigo",
    noFix: "Sem fix",
    noFixHelp: "O dispositivo não tem posição válida no momento.",
    copyCoordinates: "Copiar coordenadas",
  },

  devices: {
    title: "Dispositivos",
    subtitle: "Cadastro e chaves das placas embarcadas.",
    code: "Código",
    label: "Rótulo",
    status: "Situação",
    createdAt: "Criado em",
    lastSeen: "Última posição",
    active: "Ativo",
    revoked: "Chave revogada",
    empty: "Nenhum dispositivo cadastrado.",
    create: "Cadastrar dispositivo",
    createTitle: "Novo dispositivo",
    createSubmit: "Cadastrar",
    codeHint: "Minúsculas, dígitos e hífen. Ex.: trator-01",
    revokeKey: "Revogar chave",
    revokeTitle: "Revogar a chave deste dispositivo?",
    revokeBody:
      "A placa para de enviar posições no próximo envio. Não há como reativar esta chave: seria preciso cadastrar outro dispositivo.",
    revokeConfirm: "Revogar",
    keyTitle: "Chave do dispositivo",
    keyWarning:
      "Esta chave aparece uma única vez. Copie e guarde agora — depois de fechar, não há como recuperá-la.",
    keyCopied: "Chave copiada.",
    keyAcknowledge: "Guardei a chave",
  },

  deviceDetail: {
    history: "Histórico",
    summary: "Resumo do período",
    distance: "Distância percorrida",
    movingTime: "Tempo em movimento",
    firstSample: "Primeira amostra",
    lastSample: "Última amostra",
    sampleCount: "Amostras",
    from: "De",
    to: "Até",
    apply: "Aplicar",
    clear: "Limpar",
    loadMore: "Carregar mais",
    noMore: "Fim do histórico.",
    empty: "Nenhuma posição no período selecionado.",
    mapEmpty: "Nenhuma posição válida para exibir no mapa.",
    mapLoading: "Carregando mapa…",
    mapLabel: "Mapa do trajeto",
    trackStart: "Início do trajeto",
    trackEnd: "Fim do trajeto",
    rawData: "Ver dados das posições",
    timestamp: "Horário (GNSS)",
    receivedAt: "Recebido em",
    track: "Trajeto",
  },

  users: {
    title: "Usuários",
    subtitle: "Contas de acesso ao painel.",
    name: "Nome",
    email: "E-mail",
    role: "Papel",
    createdAt: "Criado em",
    status: "Situação",
    active: "Ativo",
    disabled: "Desativado",
    empty: "Nenhuma conta cadastrada.",
    create: "Criar conta",
    createTitle: "Nova conta",
    createSubmit: "Criar",
    password: "Senha",
    passwordHint: "Mínimo de 8 caracteres.",
    emailTaken: "Já existe uma conta com este e-mail.",
    invalidEmail: "Informe um e-mail válido.",
    adminOnly: "Só administradores podem ver esta tela.",
  },

  roles: {
    ADMIN: "Administrador",
    OPERATOR: "Operador",
    VIEWER: "Leitor",
  },
} as const;
