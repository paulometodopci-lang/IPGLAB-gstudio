import { collection, getDocs, addDoc, updateDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';

export async function seedEditais() {
  const snapshot = await getDocs(collection(db, 'editais'));
  const existingNames = snapshot.docs.map(doc => doc.data().name);

  const editais = [
    {
      name: "Edital Octo Marques 110 Anos (PNAB)",
      description: "Seleção de projetos culturais para fomento à cultura no Município de Goiás através da Lei Aldir Blanc (PNAB).",
      instrumentType: "fomento",
      state: "GO",
      deadline: "2026-04-03T17:00:00Z",
      maxBudget: 23400,
      active: true,
      briefing: `Edital de Chamamento Público nº 01/2026. 
      Objetivo: Seleção de 52 projetos culturais. 
      Categorias: Artes Visuais, Artesanato, Audiovisual, Cultura Popular, Educação Patrimonial, Gastronomia, Literatura e Música.
      Público: Agentes culturais residentes em Goiás/GO há pelo menos 2 anos.
      Critérios: Atuação reconhecida (20 pts), Integração/Inovação (30 pts), Vulnerabilidade (15 pts), Impacto Comunitário (15 pts), Patrimônio (10 pts), Acessibilidade (10 pts).`,
      pdfUrl: "https://cultura.goias.go.gov.br/projetos/24",
      stepsConfig: [
        {
          stepNumber: 1,
          name: "Dados Cadastrais",
          description: "Preencha suas informações pessoais e escolha a modalidade/categoria de inscrição conforme o Anexo II-A e II-B.",
          systemPrompt: "Confirme os dados cadastrais do agente cultural e defina a modalidade e categoria de inscrição."
        },
        {
          stepNumber: 2,
          name: "Identificação e Categoria",
          description: "Defina o nome do projeto e escolha a categoria correta conforme o Anexo I.",
          systemPrompt: "Ajude o usuário a definir um título criativo e a escolher a categoria mais adequada (Artes Visuais, Audiovisual, etc) com base na ideia dele."
        },
        {
          stepNumber: 3,
          name: "Descrição do Projeto",
          description: "O que você realizará? Por que é importante? Conte o contexto.",
          systemPrompt: "Ajude o usuário a escrever uma descrição detalhada. Pergunte sobre o 'quê', 'por que' e 'como'. Garanta que o texto seja persuasivo e técnico."
        },
        {
          stepNumber: 4,
          name: "Objetivos e Metas",
          description: "O que pretende alcançar? Liste metas quantificáveis.",
          systemPrompt: "Ajude a transformar desejos em objetivos claros (3 a 5) e metas mensuráveis (ex: realizar 2 oficinas, atingir 100 pessoas)."
        },
        {
          stepNumber: 5,
          name: "Público e Acessibilidade",
          description: "Quem será beneficiado? Quais medidas de acessibilidade serão adotadas?",
          systemPrompt: "Oriente o usuário sobre o perfil do público (faixa etária, localidade) e sugira medidas de acessibilidade física, atitudinal e comunicacional conforme a IN 10/2023."
        },
        {
          stepNumber: 6,
          name: "Local e Cronograma",
          description: "Onde e quando o projeto acontecerá?",
          systemPrompt: "Ajude a estruturar o local de execução e as etapas do cronograma (Pré-produção, Produção, Pós-produção)."
        },
        {
          stepNumber: 7,
          name: "Equipe e Divulgação",
          description: "Quem trabalha com você? Como as pessoas saberão do projeto?",
          systemPrompt: "Ajude a listar a equipe técnica (mini currículos) e a definir estratégias de divulgação (redes sociais, rádio, cartazes)."
        },
        {
          stepNumber: 8,
          name: "Planilha Orçamentária",
          description: "Quanto custa cada item? Justifique os valores.",
          systemPrompt: "Ajude o usuário a listar despesas (materiais, serviços, pessoal) respeitando o teto da categoria escolhida. Peça justificativas para cada gasto."
        }
      ]
    },
    {
      name: "Edital Otto Marques",
      description: "Fomento a projetos culturais e artísticos no Estado de Goiás.",
      instrumentType: "fomento",
      state: "GO",
      deadline: "2026-05-15T23:59:59Z",
      maxBudget: 50000,
      active: true,
      briefing: `Edital voltado para a difusão cultural e apoio a artistas goianos. 
      Foco em circulação, formação e produção artística.`,
      pdfUrl: "https://cultura.goias.go.gov.br/projetos",
      stepsConfig: [
        {
          stepNumber: 1,
          name: "Dados Cadastrais",
          description: "Preencha suas informações pessoais e escolha a modalidade/categoria de inscrição conforme o Anexo II-A e II-B.",
          systemPrompt: "Confirme os dados cadastrais do agente cultural e defina a modalidade e categoria de inscrição."
        },
        {
          stepNumber: 2,
          name: "Identificação",
          description: "Título e área cultural.",
          systemPrompt: "Ajude a definir um título impactante."
        },
        {
          stepNumber: 3,
          name: "Justificativa",
          description: "Por que este projeto deve ser realizado?",
          systemPrompt: "Ajude a construir uma justificativa sólida baseada na relevância cultural."
        },
        {
          stepNumber: 4,
          name: "Cronograma",
          description: "Datas e etapas.",
          systemPrompt: "Ajude a organizar as atividades no tempo."
        },
        {
          stepNumber: 5,
          name: "Orçamento",
          description: "Custos detalhados.",
          systemPrompt: "Ajude a detalhar os custos e garantir que estejam dentro do limite."
        }
      ]
    }
  ];

  for (const edital of editais) {
    const existing = snapshot.docs.find(doc => doc.data().name === edital.name);
    if (existing) {
      await updateDoc(doc(db, 'editais', existing.id), {
        stepsConfig: edital.stepsConfig,
        description: edital.description,
        briefing: edital.briefing
      });
    } else {
      await addDoc(collection(db, 'editais'), edital);
    }
  }
}
