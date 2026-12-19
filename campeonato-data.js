/**
 * Dados oficiais do Campeonato — Associação Alto do Calhau
 *
 * COMO ATUALIZAR OS PLACARES MANUALMENTE:
 * Basta preencher `golsCasa` e `golsFora` com números (ex: 2 e 1).
 * Deixe como `null` para partidas ainda não realizadas.
 * Você também pode usar o botão "Editar Placares" direto no site
 * e clicar em "Exportar Dados" para gerar este arquivo atualizado.
 */
window.CAMPEONATO_AAC_DATA = {
  titulo: "Campeonato AAC",
  subtitulo: "Associação Alto do Calhau",
  edicao: "Dezembro • Pontos Corridos + Mata-Mata",
  regras: {
    duracaoMinutos: 30,
    tempos: "2×15 min",
    intervaloMinutos: 5,
    atletasEmCampo: 7,
    limiteFaltasColetivas: 6,
    diasSemana: "Terças e Quintas-feiras",
    horarioInicio: "20h00",
    vitoriaPontos: 3,
    empatePontos: 1,
    derrotaPontos: 0,
    classificadosMataMata: 4
  },
  times: [
    {
      id: "maconhistas",
      nome: "Maconhistas",
      sigla: "MAC",
      cor: "#19A957",
      corEscura: "#0E4D2B",
      cabecaDeChave: "Arthur",
      elenco: ["Wilson (fixo)", "Kaio", "Ricardo M", "Jamil", "Garcia", "Ramon", "Peteka", "Mateus Danone", "Zé Filho"]
    },
    {
      id: "tadalados",
      nome: "Tadalados",
      sigla: "TAD",
      cor: "#2563EB",
      corEscura: "#16337A",
      cabecaDeChave: "João",
      elenco: ["Barros (fixo)", "Digão", "Wesley", "Pedrinho", "Tibério", "Darlison", "Jean Galvão", "Welder", "Keno", "Diego Martins"],
      lesionados: ["Diego Martins"]
    },
    {
      id: "alcoolatras",
      nome: "Alcoólatras",
      sigla: "ALC",
      cor: "#E5A00D",
      corEscura: "#6B4707",
      cabecaDeChave: "Weslly",
      elenco: ["Guga (fixo)", "Diego", "Luís", "Jarbas (Jabi)", "Mineiro", "Paulo Rocha", "Leandro"]
    },
    {
      id: "cachorro-preta",
      nome: "Cachorra Preta",
      sigla: "CAP",
      cor: "#F05A1F",
      corEscura: "#7A280A",
      cabecaDeChave: "Clebinho",
      elenco: ["André (fixo)", "Luiz", "Jonas Marques", "Kekel", "Giuliano", "Cadidi", "Israel", "Igo", "Hugo"],
      lesionados: ["Luiz"]
    },
    {
      id: "os-nao-transa",
      nome: "Os Não Transa",
      sigla: "ONT",
      cor: "#06A3B8",
      corEscura: "#0B4C59",
      cabecaDeChave: "Fred",
      elenco: ["Bruno (fixo)", "Mister", "Ronilson", "Raylson", "Danilo", "Dayvidson", "Luis Eduardo"]
    },
    {
      id: "monjauro",
      nome: "Mounjaro",
      sigla: "MOU",
      cor: "#E12D58",
      corEscura: "#6E1329",
      cabecaDeChave: "Gabriel",
      elenco: ["Laercio (fixo)", "Celsinho", "Pimenta", "Thiago Borgneth", "Rodolfo", "Luis Carlos", "Marcílio", "Dioilson (Cibuca)"]
    }
  ],
  rodadas: [
    {
      numero: 1,
      data: "01/12",
      dataIso: "2026-12-01",
      diaSemana: "Terça-feira",
      jogos: [
        {
          id: "r1-j1",
          horario: "20:00",
          casa: "maconhistas",
          fora: "tadalados",
          golsCasa: 1,
          golsFora: 0,
          artilheirosCasa: ["Gustavo Menezes"],
          artilheirosFora: [],
          vermelhosCasa: [],
          vermelhosFora: ["Barros"]
        },
        {
          id: "r1-j2",
          horario: "20:30",
          casa: "alcoolatras",
          fora: "cachorro-preta",
          golsCasa: 1,
          golsFora: 1,
          artilheirosCasa: ["Weslly"],
          artilheirosFora: ["Cleber"]
        },
        {
          id: "r1-j3",
          horario: "21:00",
          casa: "os-nao-transa",
          fora: "monjauro",
          golsCasa: 4,
          golsFora: 1,
          artilheirosCasa: ["Raylson (3)", "Dayvidson"],
          artilheirosFora: ["Gabriel"],
          vermelhosCasa: ["Fred"],
          vermelhosFora: ["Gabriel"]
        }
      ]
    },
    {
      numero: 2,
      data: "03/12",
      dataIso: "2026-12-03",
      diaSemana: "Quinta-feira",
      jogos: [
        {
          id: "r2-j1",
          horario: "20:00",
          casa: "maconhistas",
          fora: "alcoolatras",
          golsCasa: 3,
          golsFora: 1,
          artilheirosCasa: ["Kaio", "Garcia", "Gustavo Menezes"],
          artilheirosFora: ["Mineiro"],
          amarelosCasa: ["Ramon"],
          amarelosFora: ["Jarbas"]
        },
        {
          id: "r2-j2",
          horario: "20:30",
          casa: "tadalados",
          fora: "os-nao-transa",
          golsCasa: 2,
          golsFora: 2,
          artilheirosCasa: ["Welder (2)"],
          artilheirosFora: ["Dayvidson (2)"]
        },
        {
          id: "r2-j3",
          horario: "21:00",
          casa: "cachorro-preta",
          fora: "monjauro",
          golsCasa: 2,
          golsFora: 1,
          artilheirosCasa: ["Jonas", "Kekel"],
          artilheirosFora: ["Marcílio"],
          amarelosCasa: [],
          amarelosFora: ["Marcílio"]
        }
      ]
    },
    {
      numero: 3,
      data: "08/12",
      dataIso: "2026-12-08",
      diaSemana: "Terça-feira",
      jogos: [
        {
          id: "r3-j1",
          horario: "20:00",
          casa: "maconhistas",
          fora: "cachorro-preta",
          golsCasa: 3,
          golsFora: 0,
          artilheirosCasa: ["Garcia", "Ricardo M", "Israel (GC)"],
          artilheirosFora: []
        },
        {
          id: "r3-j2",
          horario: "20:30",
          casa: "tadalados",
          fora: "monjauro",
          golsCasa: 4,
          golsFora: 2,
          artilheirosCasa: ["Welder (3)", "Pedrinho"],
          artilheirosFora: ["Celsinho", "Thiago Borgneth"]
        },
        {
          id: "r3-j3",
          horario: "21:00",
          casa: "alcoolatras",
          fora: "os-nao-transa",
          golsCasa: 3,
          golsFora: 0,
          artilheirosCasa: ["Jarbas (3)"],
          artilheirosFora: [],
          amarelosCasa: ["Luís"],
          amarelosFora: []
        }
      ]
    },
    {
      numero: 4,
      data: "10/12",
      dataIso: "2026-12-10",
      diaSemana: "Quinta-feira",
      jogos: [
        {
          id: "r4-j1",
          horario: "20:00",
          casa: "maconhistas",
          fora: "os-nao-transa",
          golsCasa: 1,
          golsFora: 0,
          artilheirosCasa: ["Ramon"],
          artilheirosFora: []
        },
        {
          id: "r4-j2",
          horario: "20:30",
          casa: "tadalados",
          fora: "cachorro-preta",
          golsCasa: 0,
          golsFora: 4,
          artilheirosCasa: [],
          artilheirosFora: ["Kekel (3)", "Igo"],
          amarelosCasa: ["Keno"],
          amarelosFora: ["Cadidi"],
          vermelhosCasa: ["Pedrinho"],
          vermelhosFora: []
        },
        {
          id: "r4-j3",
          horario: "21:00",
          casa: "alcoolatras",
          fora: "monjauro",
          golsCasa: 3,
          golsFora: 1,
          artilheirosCasa: ["Weslly (2)", "Luís"],
          artilheirosFora: ["Gabriel"]
        }
      ]
    },
    {
      numero: 5,
      data: "15/12",
      dataIso: "2026-12-15",
      diaSemana: "Terça-feira",
      jogos: [
        {
          id: "r5-j1",
          horario: "20:00",
          casa: "maconhistas",
          fora: "monjauro",
          golsCasa: 4,
          golsFora: 1,
          artilheirosCasa: ["Garcia (2)", "Ramon", "Thiago (GC)"],
          artilheirosFora: ["Marcílio"]
        },
        {
          id: "r5-j2",
          horario: "20:30",
          casa: "tadalados",
          fora: "alcoolatras",
          golsCasa: 0,
          golsFora: 0,
          artilheirosCasa: [],
          artilheirosFora: []
        },
        {
          id: "r5-j3",
          horario: "21:00",
          casa: "cachorro-preta",
          fora: "os-nao-transa",
          golsCasa: 1,
          golsFora: 2,
          artilheirosCasa: ["Kekel"],
          artilheirosFora: ["Raylson (2)"]
        }
      ]
    }
  ],
  mataMata: {
    semifinais: {
      data: "17/12",
      dataIso: "2026-12-17",
      diaSemana: "Quinta-feira",
      jogos: [
        {
          id: "sf-1",
          titulo: "Semifinal 1",
          horario: "20:00",
          seedCasa: 1,
          seedFora: 4,
          golsCasa: 2,
          golsFora: 1,
          penCasa: null,
          penFora: null,
          artilheirosCasa: ["Garcia", "Israel (GC)"],
          artilheirosFora: ["Jonas"]
        },
        {
          id: "sf-2",
          titulo: "Semifinal 2",
          horario: "20:30",
          seedCasa: 2,
          seedFora: 3,
          golsCasa: 0,
          golsFora: 0,
          penCasa: 3,
          penFora: 4,
          artilheirosCasa: [],
          artilheirosFora: []
        }
      ]
    },
    final: {
      id: "grande-final",
      titulo: "Grande Final",
      opcaoData: "sabado", // "a-definir" | "sexta" (18/12) | "sabado" (19/12)
      horario: "16:30",
      golsCasa: 2,
      golsFora: 3,
      penCasa: null,
      penFora: null,
      artilheirosCasa: ["Garcia", "Peteka"],
      artilheirosFora: ["Ronilson", "Raylson", "Peteka (GC)"]
    }
  }
};
