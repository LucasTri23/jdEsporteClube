/* =====================================================================
   CONTEÚDO INICIAL DO SITE — usado até a primeira publicação pelo painel.
   ---------------------------------------------------------------------
   COMUNICADOS
     id        → identificador único, sem espaços (vira o link: site/#c-id)
     data      → "AAAA-MM-DD"
     categoria → ex.: "Aviso", "Treino", "Jogo", "Inscrições", "Evento"
                 (os filtros são criados automaticamente)
     fixado    → true deixa o comunicado sempre no topo
     resumo    → texto curto do card
     texto     → texto completo (use \n\n para separar parágrafos)

   AGENDA
     data "AAAA-MM-DD", hora "HH:MM", categoria, adversario, local, tipo
     Os compromissos são agrupados pelo mês da data.

   ⚠ Os itens abaixo são EXEMPLOS — troque pelos comunicados reais.
   ===================================================================== */

window.COMUNICADOS = [
  {
    id: "inscricoes-2027",
    data: "2026-12-05",
    categoria: "Inscrições",
    fixado: true,
    titulo: "Inscrições abertas para a temporada 2027",
    resumo: "Vagas para as categorias SUB-07 ao SUB-17. Saiba o que levar e como garantir a vaga.",
    texto:
      "Estão abertas as inscrições para a temporada 2027 do Joana D'Arc Esporte Clube, para as categorias SUB-07 ao SUB-17.\n\n" +
      "Documentos: cópia da certidão de nascimento ou RG do atleta, documento do responsável, comprovante de residência e uma foto 3x4.\n\n" +
      "Para se inscrever, mande uma mensagem no nosso Instagram (@jd_esporte_clube) com o nome e a idade do atleta."
  },
  {
    id: "horario-treinos-dezembro",
    data: "2026-12-03",
    categoria: "Treino",
    fixado: false,
    titulo: "Horários de treino em dezembro",
    resumo: "Confira os dias e horários de cada categoria durante o mês de dezembro.",
    texto:
      "Atenção atletas e responsáveis: durante dezembro os treinos seguem o quadro abaixo.\n\n" +
      "SUB-07 e SUB-09 — terça e quinta, 18h.\nSUB-11 e SUB-13 — terça e quinta, 19h.\nSUB-15 e SUB-17 — segunda e quarta, 19h30.\n\n" +
      "Chegue com 15 minutos de antecedência, de chuteira/tênis e caneleira."
  },
  {
    id: "uniforme-novo",
    data: "2026-11-28",
    categoria: "Aviso",
    fixado: false,
    titulo: "Encomenda do novo uniforme",
    resumo: "A lista para o novo uniforme está aberta. Informe tamanho e número até o fim do mês.",
    texto:
      "A lista de encomenda do novo uniforme está aberta.\n\n" +
      "Informe ao seu treinador o tamanho e o número desejado. Valores e prazo de entrega serão divulgados em breve."
  },
  {
    id: "confraternizacao",
    data: "2026-11-20",
    categoria: "Evento",
    fixado: false,
    titulo: "Confraternização de fim de ano",
    resumo: "Atletas, famílias e comissão técnica: vem aí a nossa festa de encerramento da temporada.",
    texto:
      "Vamos encerrar a temporada juntos! A confraternização terá jogos entre pais e filhos, premiação dos destaques e lanche para todos.\n\n" +
      "Data e local serão confirmados aqui e no Instagram."
  }
];

window.AGENDA = [
  { data: "2026-12-13", hora: "09:00", categoria: "SUB-13", adversario: "A definir", local: "A confirmar", tipo: "Amistoso" },
  { data: "2026-12-14", hora: "15:00", categoria: "Amador", adversario: "A definir", local: "A confirmar", tipo: "Campeonato" },
  { data: "2026-12-20", hora: "08:30", categoria: "SUB-09", adversario: "A definir", local: "A confirmar", tipo: "Festival" }
];
