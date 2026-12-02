/**
 * LEVANTAMENTO DE 02/12/2026: dados verídicos para o portal (homologação ou desenvolvimento; nunca produção).
 *
 * 1) GRUPOS DE ORAÇÃO — docs/dados/grupos-savic-20261202.csv, conferido linha a linha com o cadastro público
 *    nacional da RCCBRASIL (SAVIC) em 02/12/2026: nome, local, bairro, dia e horário iguais nos 75 grupos.
 *    - O SAVIC NÃO informa coordenador nem paróquia: o grupo entra com paróquia "a confirmar" e sem contato.
 *      Coordenador e telefone só com autorização do próprio coordenador (tabela privada do portal).
 *    - status "a_confirmar" e sem data de confirmação: a página avisa "Informações ainda não confirmadas".
 *    - Já existe cadastro com o mesmo nome no município → mantido (não duplica).
 *    - Divergência com outra fonte (iCatólico) é mostrada ao visitante: "confirme antes de ir".
 * 2) MINISTÉRIOS — nomes oficiais (Manual de Redação da RCCBRASIL, 1.3) e descrições resumidas, em palavras
 *    próprias, das páginas oficiais em rccbrasil.org.br/ministerios (lidas em 02/12/2026), com link da fonte.
 * 3) PÁGINAS "A RCC" — Quem Somos, Batismo no Espírito Santo e Os carismas na vida da Igreja, escritas a partir
 *    do Catecismo da Igreja Católica, do Concílio Vaticano II e de documentos do Magistério (fontes em cada página).
 *    Entram EM REVISÃO pelo fluxo editorial: só vão ao ar depois da aprovação do revisor doutrinal no painel.
 * Os registros de demonstração (grupos e ministérios fictícios) são OCULTADOS do site (continuam no banco).
 *
 * Uso: npx tsx scripts/levantamento-20261202.mts
 *      homologação: docker compose exec -T rcc-portal node scripts/levantamento-20261202.mjs
 */
import "dotenv/config";
import { readFileSync } from "node:fs";
import path from "node:path";
import { and, eq, sql } from "drizzle-orm";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "../src/db/schema";
import type { DB } from "../src/db";
import { contentItem, contentRevision, ministry, municipality, prayerGroup, user } from "../src/db/schema";
import { createDraft, editContent, submitForReview } from "../src/server/content";
import { textToHtml } from "../src/server/richtext";
import type { Subject } from "../src/server/authz";

if (!["development", "homologacao"].includes(process.env.APP_ENV ?? "")) { console.error("Recusado: só em APP_ENV=development ou homologacao."); process.exit(1); }

const client = postgres(process.env.DATABASE_URL!, { max: 2 });
const db = drizzle(client, { schema }) as unknown as DB;
const AUTOR = "levantamento-portal";
await db.insert(user).values({ id: AUTOR, name: "Levantamento do portal (UP Tecnologia)", email: "levantamento@portal.invalid", emailVerified: true, active: false }).onConflictDoNothing();
const editor: Subject = { userId: AUTOR, assignments: [{ role: "editor", scopeType: "global", scopeId: null }], mfa: true, recentAuthAt: new Date() };
const CONSULTA = "02/12/2026";

// ───────────────────────── 1) Grupos de Oração ─────────────────────────
function lerCsv(arquivo: string) {
  const linhas = readFileSync(arquivo, "utf-8").replace(/^﻿/, "").split(/\r?\n/).filter((l) => l.trim());
  const campos = (l: string) => {
    const out: string[] = []; let cur = "", q = false;
    for (let i = 0; i < l.length; i++) {
      const c = l[i];
      if (q) { if (c === '"' && l[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
      else if (c === '"') q = true; else if (c === ";") { out.push(cur); cur = ""; } else cur += c;
    }
    out.push(cur); return out;
  };
  const [cab, ...resto] = linhas.map(campos);
  return resto.map((v) => Object.fromEntries(cab.map((k, i) => [k, (v[i] ?? "").trim()])));
}

/** Nomes do SAVIC vêm em maiúsculas e às vezes sem acento: só a apresentação muda (iniciais maiúsculas e acentos óbvios). */
const ACENTOS: Record<string, string> = {
  academicos: "Acadêmicos", coracao: "Coração", mae: "Mãe", providencia: "Providência", ceu: "Céu", sao: "São", joao: "João",
  jose: "José", mistica: "Mística", familia: "Família", antonio: "Antônio", agua: "Água", santissimo: "Santíssimo",
  sebastiao: "Sebastião", perpetuo: "Perpétuo", operario: "Operário", fatima: "Fátima", conceicao: "Conceição",
  gracas: "Graças", magnificat: "Magnificat", geracao: "Geração", alianca: "Aliança", salvacao: "Salvação",
  cancao: "Canção", espirito: "Espírito", jaco: "Jacó", missao: "Missão", fe: "Fé", oracao: "Oração",
};
const MINUSC = new Set(["de", "da", "do", "das", "dos", "e", "em", "a", "o", "para"]);
function apresentar(s: string) {
  if (!s) return s;
  const temMinusc = /[a-zà-ú]/.test(s) && /[A-ZÀ-Ú]/.test(s);
  if (temMinusc && s !== s.toLowerCase()) return s.replace(/\s+/g, " ");
  return s.toLowerCase().replace(/\s+/g, " ").split(" ").map((w, i) => {
    const base = w.normalize("NFD").replace(/[̀-ͯ]/g, "");
    if (/^\(.*\)$/.test(w) || /^(gou|cpa|ufmt|ns|n\.s\.|iv|iii|ii)$/i.test(w)) return w.toUpperCase();
    if (i > 0 && MINUSC.has(w)) return w;
    const fix = w === base ? ACENTOS[base] : undefined; // só corrige palavra que veio sem acento
    if (fix) return fix;
    return w.charAt(0).toUpperCase() + w.slice(1);
  }).join(" ");
}
const slugify = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const nomeBase = (s: string) => slugify(s).replace(/^grupo-de-oracao-/, "");
const DIAS = ["Domingos", "Segundas", "Terças", "Quartas", "Quintas", "Sextas", "Sábados"];
const hhmm = (t: string) => t.slice(0, 5);
const agendaTexto = (dia: number, ini: string) => `${DIAS[dia]}, ${hhmm(ini).replace(":00", "h").replace(/^(\d\d):(\d\d)$/, "$1h$2")}`;

const linhas = lerCsv(path.resolve(process.cwd(), "docs/dados/grupos-savic-20261202.csv"));
const municipios = new Map<string, { id: string }>();
let gruposNovos = 0, gruposExistentes = 0;
for (const r of linhas) {
  const munSlug = slugify(r.municipio);
  if (!municipios.has(munSlug)) {
    const [m] = await db.insert(municipality).values({ name: r.municipio, slug: munSlug })
      .onConflictDoUpdate({ target: municipality.slug, set: { name: r.municipio } }).returning({ id: municipality.id });
    municipios.set(munSlug, m);
  }
  const mun = municipios.get(munSlug)!;
  const nome = apresentar(r.nome);
  const slug = `savic-${r.savic_id}`;
  const [jaSlug] = await db.select({ id: prayerGroup.id }).from(prayerGroup).where(eq(prayerGroup.slug, slug));
  // Cadastro feito antes no painel (não por esta importação) com o mesmo nome no município: mantém e não duplica.
  const mesmos = await db.select({ name: prayerGroup.name }).from(prayerGroup)
    .where(and(eq(prayerGroup.municipalityId, mun.id), eq(prayerGroup.isDemo, false), sql`${prayerGroup.slug} not like 'savic-%'`));
  if (!jaSlug && mesmos.some((g) => nomeBase(g.name) === nomeBase(nome))) { gruposExistentes++; continue; }
  const dia = Number(r.dia);
  const avisos: string[] = [];
  if (r.agenda_secundaria && r.agenda_secundaria !== agendaTexto(dia, r.inicio))
    avisos.push(`Outra fonte divulga “${r.agenda_secundaria}”. Confirme o dia e o horário antes de ir.`);
  if (/itinerante/i.test(r.observacao)) avisos.push("Grupo itinerante: confirme o local do próximo encontro.");
  if (/anuncia grupo às 19h30/.test(r.observacao)) avisos.push("A página da paróquia anuncia um grupo às 19h30. Confirme o horário antes de ir.");
  const perfil = r.perfil && r.perfil !== "Misto" ? `Grupo voltado a: ${r.perfil.toLowerCase()}. ` : "";
  const descricao = `${perfil}Dados do cadastro nacional de Grupos de Oração da RCCBRASIL (SAVIC, ficha ${r.savic_id}), consultado em ${CONSULTA}, ainda não confirmados pela coordenação da RCC na Arquidiocese.${avisos.length ? " " + avisos.join(" ") : ""}`;
  const endereco = [r.endereco_referencia, r.bairro && apresentar(r.bairro)].filter(Boolean).join(" — ") || null;
  const valores = {
    name: nome, slug, parishId: null, municipalityId: mun.id, venue: apresentar(r.local) || "Local a confirmar", publicAddress: endereco,
    weekday: dia, startTime: hhmm(r.inicio), description: descricao, status: "a_confirmar" as const, published: true, isDemo: false,
  };
  if (jaSlug) { await db.update(prayerGroup).set({ ...valores, updatedAt: new Date() }).where(eq(prayerGroup.id, jaSlug.id)); continue; }
  await db.insert(prayerGroup).values(valores);
  gruposNovos++;
}
const ocultosG = await db.update(prayerGroup).set({ published: false }).where(and(eq(prayerGroup.isDemo, true), eq(prayerGroup.published, true))).returning({ id: prayerGroup.id });

// ───────────────────────── 2) Ministérios ─────────────────────────
const FONTE_MIN = "https://rccbrasil.org.br/ministerios";
const LOCAL = `Na Arquidiocese de Cuiabá, a coordenação, os encontros e os contatos deste ministério serão publicados depois de confirmados pela coordenação da RCC.`;
const MINISTERIOS: { nome: string; slug: string; resumo: string; texto: string; url: string }[] = [
  { nome: "Ministério de Formação", slug: "formacao", url: `${FONTE_MIN}/ministerio-de-formacao/`,
    resumo: "Aprofunda a fé de quem fez a experiência do batismo no Espírito Santo, em sintonia com o Magistério da Igreja.",
    texto: `Depois da experiência do batismo no Espírito Santo, a pessoa precisa crescer no conhecimento de Jesus Cristo e da fé da Igreja. O Ministério de Formação cuida desse caminho, seguindo os critérios de eclesialidade do Magistério.\n\nOferece o Módulo Básico de formação, a formação de coordenadores e de formadores e acompanha os Grupos de Perseverança.` },
  { nome: "Ministério de Intercessão", slug: "intercessao", url: `${FONTE_MIN}/ministerio-de-intercessao/`,
    resumo: "Forma intercessores e sustenta em oração os Grupos de Oração e os trabalhos da RCC.",
    texto: `O Ministério de Intercessão forma pessoas para rezar pelas necessidades da Igreja, do mundo e de cada irmão. Apoia os grupos de intercessão que existem nos Grupos de Oração.\n\nEm âmbito nacional, está ligado à Rede de Intercessão da RCCBRASIL, que sustenta em oração os projetos do Movimento.` },
  { nome: "Ministério de Pregação", slug: "pregacao", url: `${FONTE_MIN}/ministerio-de-pregacao/`,
    resumo: "Forma pregadores para anunciar a Palavra nos Grupos de Oração, Seminários de Vida e encontros.",
    texto: `O Ministério de Pregação forma tanto quem nunca pregou quanto quem já prega e deseja se aperfeiçoar. O caminho formativo começa pelo anúncio querigmático, passa pelo Módulo Básico e segue com formações específicas.\n\nPrepara pregadores para as reuniões dos Grupos de Oração, os Seminários de Vida no Espírito Santo e os encontros de experiência de oração.` },
  { nome: "Ministério de Música e Artes", slug: "musica-e-artes", url: `${FONTE_MIN}/musica-e-artes/`,
    resumo: "Serve ao louvor e à adoração com música, dança, teatro e artes visuais.",
    texto: `O Ministério de Música e Artes difunde a cultura de Pentecostes por meio do louvor e da adoração. Serve aos Grupos de Oração e às demais atividades do Movimento.\n\nUsa a música, a dança, o teatro e as artes visuais como caminhos de oração e de evangelização.` },
  { nome: "Ministério de Oração por Cura e Libertação", slug: "oracao-por-cura-e-libertacao", url: `${FONTE_MIN}/ministerio-de-oracao-por-cura-e-libertacao/`,
    resumo: "Serviço de oração nos Grupos de Oração para quem busca cura e libertação em Jesus.",
    texto: `É um serviço prestado aos Grupos de Oração. Servos designados rezam com quem precisa e orientam a pessoa a buscar a cura e a libertação em Jesus Cristo, que continua agindo hoje.\n\nO ministério atua segundo as orientações da Igreja e conta com material de formação próprio, preparado pela RCCBRASIL.` },
  { nome: "Ministério Jovem", slug: "jovem", url: `${FONTE_MIN}/ministerio-jovem/`,
    resumo: "Acompanha a juventude em sua formação integral, a partir dos Grupos de Oração.",
    texto: `O Ministério Jovem cuida da evangelização e da formação integral dos jovens. Incentiva momentos de evangelização juvenil a partir dos Grupos de Oração.\n\nTambém produz materiais pensados para as atividades e as necessidades da juventude.` },
  { nome: "Ministério para as Famílias", slug: "familias", url: `${FONTE_MIN}/ministerio-para-as-familias/`,
    resumo: "Evangeliza, forma e acompanha as famílias, junto com a coordenação dos Grupos de Oração.",
    texto: `O Ministério para as Famílias está a serviço dos Grupos de Oração na evangelização, na formação e no acompanhamento das famílias. Também procura acolher novas famílias nos grupos.\n\nEntre suas atividades estão a visita às famílias e a consagração dos lares a Nossa Senhora.` },
  { nome: "Ministério para Crianças e Adolescentes", slug: "criancas-e-adolescentes", url: `${FONTE_MIN}/ministerio-para-criancas-e-adolescentes/`,
    resumo: "Apresenta Jesus às crianças e aos adolescentes, em linguagem adequada à idade.",
    texto: `O Ministério para Crianças e Adolescentes apresenta Deus aos pequenos por meio da oração, da música e da leitura da Palavra, numa linguagem adequada a cada idade.\n\nSeu objetivo é que as crianças e os adolescentes descubram que Jesus está vivo e os acompanha em todos os momentos.` },
  { nome: "Ministério de Comunicação Social", slug: "comunicacao-social", url: `${FONTE_MIN}/comunicacao/`,
    resumo: "Anuncia o senhorio de Jesus pelos meios de comunicação e divulga as atividades da RCC.",
    texto: `O Ministério de Comunicação Social anuncia o senhorio de Jesus em todas as instâncias da RCC por meio dos meios de comunicação. Organiza a evangelização nas mídias e cuida da divulgação e da cobertura dos eventos.\n\nTambém dá apoio aos demais ministérios.` },
  { nome: "Ministério de Promoção Humana", slug: "promocao-humana", url: `${FONTE_MIN}/ministerio-de-promocao-humana/`,
    resumo: "Serviço de misericórdia que busca devolver a dignidade às pessoas, à luz da Doutrina Social da Igreja.",
    texto: `Movido pela misericórdia, o Ministério de Promoção Humana busca resgatar a dignidade da pessoa ferida pelo pecado pessoal ou social. Parte de um ensinamento da Doutrina Social da Igreja: evangelizar inclui promover a pessoa humana.\n\nTrabalha com três pilares (acolhida, pastoreio e caridade social) e tem o Grupo de Oração como primeiro campo de missão.` },
  { nome: "Ministério Universidades Renovadas", slug: "universidades-renovadas", url: `${FONTE_MIN}/ministerio-universidades-renovadas/`,
    resumo: "Presença da RCC no meio universitário, por meio dos Grupos de Oração Universitários.",
    texto: `O Ministério Universidades Renovadas leva ao ambiente acadêmico a experiência do batismo no Espírito Santo e a vivência dos carismas. Atua por meio dos Grupos de Oração Universitários (GOU) e de outras expressões do ministério.\n\nBusca contribuir para a civilização do amor e para o diálogo entre fé e razão.` },
  { nome: "Ministério de Fé e Política", slug: "fe-e-politica", url: `${FONTE_MIN}/ministerio-fe-e-politica/`,
    resumo: "Evangeliza a política e forma a consciência dos cristãos, sem partido nem campanha eleitoral.",
    texto: `O Ministério de Fé e Política atua na evangelização da política a partir da experiência do batismo no Espírito Santo. Não forma partidos nem faz campanha eleitoral.\n\nAjuda os cristãos a formar a consciência para o voto e para a participação na vida pública, por meio de formação, evangelização e acompanhamento.` },
  { nome: "Ministério para Ministros Ordenados", slug: "ministros-ordenados", url: `${FONTE_MIN}/ministerio-cristo-sacerdote/`,
    resumo: "Acompanha e fortalece padres e diáconos que vivem a espiritualidade da Renovação.",
    texto: `O Ministério para Ministros Ordenados acompanha, reúne e fortalece sacerdotes e diáconos que fizeram a experiência do batismo no Espírito Santo. Organiza-se em três eixos: formação, fraternidade sacerdotal e missão.\n\nPromove encontros e retiros para o clero.` },
  { nome: "Ministério para Seminaristas", slug: "seminaristas", url: `${FONTE_MIN}/ministerio-para-seminaristas/`,
    resumo: "Serve aos seminaristas que vêm dos Grupos de Oração ou vivem a espiritualidade carismática.",
    texto: `O Ministério para Seminaristas incentiva a vida no Espírito entre os vocacionados que vêm dos Grupos de Oração ou de outras expressões carismáticas. Organiza Grupos de Oração para seminaristas, encontros e partilhas.\n\nEm âmbito nacional, realiza os retiros chamados RENASEM.` },
  { nome: "Ministério para Religiosas e Consagradas Celibatárias", slug: "religiosas-e-consagradas", url: `${FONTE_MIN}/ministerio-para-religiosas-e-consagradas-celibatarias/`,
    resumo: "Cultiva a espiritualidade do batismo no Espírito Santo entre religiosas e consagradas.",
    texto: `Inspirado no Magnificat de Maria, este ministério ajuda religiosas e consagradas celibatárias a viver a espiritualidade do batismo no Espírito Santo e a crescer na fraternidade.\n\nBusca fortalecer a consagração de cada uma a partir do carisma da Renovação.` },
];
let minNovos = 0, minAtualizados = 0;
for (const m of MINISTERIOS) {
  const descricao = `${m.texto}\n\n${LOCAL}\n\nFonte: [página oficial do ministério na RCCBRASIL](${m.url}), consultada em ${CONSULTA}.`;
  const [ja] = await db.select({ id: ministry.id }).from(ministry).where(eq(ministry.slug, m.slug));
  if (ja) { await db.update(ministry).set({ name: m.nome, summary: m.resumo, description: descricao, published: true, isDemo: false, updatedAt: new Date() }).where(eq(ministry.id, ja.id)); minAtualizados++; }
  else { await db.insert(ministry).values({ name: m.nome, slug: m.slug, summary: m.resumo, description: descricao, published: true, isDemo: false }); minNovos++; }
}
const ocultosM = await db.update(ministry).set({ published: false }).where(and(eq(ministry.isDemo, true), eq(ministry.published, true))).returning({ id: ministry.id });

// ───────────────────────── 3) Páginas "A RCC" (em revisão) ─────────────────────────
const CIC = "Catecismo da Igreja Católica (https://www.vatican.va/archive/cathechism_po/index_new/prima-pagina-cic_po.html)";
const PAGINAS: { slug: string; titulo: string; resumo: string; natureza: "institucional" | "doutrina"; fontes: string; texto: string }[] = [
  {
    slug: "quem-somos", titulo: "Quem somos", natureza: "institucional",
    resumo: "A Renovação Carismática Católica é uma corrente de graça na Igreja que leva cada pessoa a experimentar o amor de Deus e a vida no Espírito Santo.",
    fontes: `${CIC}, n. 688, 731–732 e 799–801; Concílio Vaticano II, Lumen Gentium, n. 12; São Paulo VI, discurso ao congresso internacional da Renovação (19/5/1975); Papa Francisco, discurso à RCC no Estádio Olímpico de Roma (1/6/2014); CHARIS (https://www.charis.international); RCCBRASIL (https://rccbrasil.org.br).`,
    texto: `A Renovação Carismática Católica (RCC) é um movimento eclesial da Igreja Católica. Sua missão é ajudar cada pessoa a fazer a experiência pessoal do amor de Deus, pela ação do Espírito Santo, e a viver essa experiência na comunidade da Igreja.

## Como nasceu

A RCC nasceu em fevereiro de 1967, num retiro de estudantes e professores da Universidade de Duquesne, em Pittsburgh (Estados Unidos). Eles rezaram pedindo uma renovação da graça de Pentecostes, e essa experiência se espalhou pelo mundo. No Brasil, a Renovação começou em 1969, em Campinas (SP), com os padres jesuítas Haroldo Rahm e Eduardo Dougherty.

## Na Igreja e com a Igreja

A Renovação não é uma Igreja à parte nem um caminho paralelo. Ela vive em comunhão com o Papa, com os bispos e com os párocos. Os papas acolheram a Renovação como um dom para a Igreja. São Paulo VI, em 1975, viu nela uma oportunidade para a Igreja e para o mundo. O Papa Francisco, em 2014, chamou-a de “corrente de graça”.

Desde 2019, a Renovação no mundo tem um serviço único de comunhão, o CHARIS, criado pelo Papa Francisco. No Brasil, a RCCBRASIL organiza o Movimento em todo o país, em sintonia com os bispos.

## O que vivemos

- **O batismo no Espírito Santo:** a experiência viva da graça recebida no Batismo e na Crisma, que renova a fé e a oração.
- **O Grupo de Oração:** a célula da Renovação. Toda semana, as pessoas se reúnem para louvar a Deus, ouvir a Palavra e partilhar a vida.
- **Os carismas:** dons do Espírito Santo para edificar a Igreja, sempre vividos com caridade e sob o discernimento dos pastores (Catecismo, n. 799–801).
- **A formação e a missão:** crescer no conhecimento da fé e levar o anúncio de Jesus a quem ainda não o conhece.

## Na Arquidiocese de Cuiabá

Na Arquidiocese de Cuiabá, a RCC está presente em Grupos de Oração de Cuiabá, Várzea Grande e de outros municípios, nas paróquias e comunidades. Para participar, procure um grupo perto de você na página **Grupos de Oração**.`,
  },
  {
    slug: "batismo-no-espirito-santo", titulo: "Batismo no Espírito Santo", natureza: "doutrina",
    resumo: "O que a Renovação chama de batismo no Espírito Santo, à luz do Catecismo: uma renovação viva da graça do Batismo e da Crisma, não um novo sacramento.",
    fontes: `${CIC}, n. 1213, 1265–1266, 1285, 1302–1303, 799–801 e 1832; Concílio Vaticano II, Lumen Gentium, n. 12; Comissão Doutrinal do ICCRS, documento “Batismo no Espírito Santo” (2012); Bíblia: At 1,5; At 2,1-4; Gl 5,22-23.`,
    texto: `Na Renovação Carismática Católica, fala-se muito em “batismo no Espírito Santo”. A expressão vem das palavras de Jesus aos apóstolos: “Vós sereis batizados no Espírito Santo” (At 1,5).

## Não é um novo sacramento

O batismo no Espírito Santo **não é um sacramento** e não substitui nenhum deles. Pelo Batismo, o cristão já recebeu o Espírito Santo e se tornou filho de Deus (Catecismo, n. 1213 e 1265). Pela Crisma, recebeu uma efusão especial do Espírito, como os apóstolos em Pentecostes (Catecismo, n. 1302).

O que a Renovação chama de batismo no Espírito Santo é a **experiência pessoal e viva dessa graça já recebida**. É como se a graça dos sacramentos, que estava “guardada”, se despertasse na vida da pessoa.

## Como acontece

Normalmente, acontece depois de um tempo de preparação, como o Seminário de Vida no Espírito Santo, quando a comunidade reza pedindo que o Espírito Santo renove a vida da pessoa. Não depende de sensações nem de manifestações extraordinárias: é Deus quem age, e a pessoa acolhe com fé.

## Os frutos

Os sinais de uma experiência autêntica são os frutos do Espírito, como o amor, a alegria, a paz, a paciência, a bondade, a fidelidade, a mansidão e o domínio de si (Gl 5,22-23; Catecismo, n. 1832). Também costumam aparecer:

- mais desejo de rezar e de louvar a Deus;
- amor à Palavra de Deus e aos sacramentos, sobretudo à Eucaristia e à Confissão;
- conversão de vida e mais caridade com os irmãos;
- disponibilidade para servir, com os carismas que o Espírito dá para o bem de todos (Catecismo, n. 799–800).

## Com discernimento

Os dons do Espírito são vividos dentro da Igreja. Cabe aos pastores discernir os carismas, e ninguém deve buscá-los por si mesmos nem desprezá-los (Lumen Gentium, n. 12; Catecismo, n. 801). O maior de todos os dons é a caridade (1Cor 13).`,
  },
  {
    slug: "carismas-na-vida-da-igreja", titulo: "Os carismas na vida da Igreja", natureza: "doutrina",
    resumo: "O que a Igreja ensina sobre os carismas: dons do Espírito Santo para o bem comum, vividos com caridade e sob o discernimento dos pastores.",
    fontes: `${CIC}, n. 688, 768, 798–801 e 2003–2004; Concílio Vaticano II, Lumen Gentium, n. 4 e 12; São João Paulo II, Christifideles Laici, n. 24; Congregação para a Doutrina da Fé, carta Iuvenescit Ecclesia (2016); Bíblia: 1Cor 12–14.`,
    texto: `A palavra “carisma” vem do grego e quer dizer “dom gratuito”. A Igreja ensina que os carismas são graças especiais do Espírito Santo, dadas a cada um para o bem de todos (Catecismo, n. 799 e 2003).

## Para que servem

Os carismas servem para **edificar a Igreja**, ajudar os irmãos e responder às necessidades do mundo (Catecismo, n. 799). São Paulo os compara aos membros de um só corpo: cada um tem a sua função, e todos se completam (1Cor 12).

Há carismas extraordinários, como os de cura e de profecia, e carismas simples e comuns, como o de ensinar, servir, consolar e administrar. Todos devem ser acolhidos com gratidão (Lumen Gentium, n. 12).

## A caridade acima de tudo

Os carismas não tornam ninguém mais santo do que os outros. São Paulo ensina que, sem a caridade, eles não valem nada, e que a caridade é o caminho mais excelente (1Cor 13; Catecismo, n. 800).

## O discernimento dos pastores

Nenhum carisma dispensa a comunhão com a Igreja. Cabe aos pastores julgar se os carismas são autênticos e orientar o seu uso, “não para extinguir o Espírito”, mas para examinar tudo e ficar com o que é bom (Catecismo, n. 801; Lumen Gentium, n. 12; 1Ts 5,19-21).

Em 2016, a carta Iuvenescit Ecclesia lembrou que os dons hierárquicos e os dons carismáticos vêm do mesmo Espírito e caminham juntos na vida da Igreja.

## Na Renovação

Nos Grupos de Oração, os carismas são vividos com simplicidade, a serviço do louvor, da Palavra e da edificação dos irmãos, sempre sob a orientação da coordenação e dos pastores.`,
  },
];
let enviados = 0;
for (const p of PAGINAS) {
  const entrada = { title: p.titulo, summary: p.resumo, bodyHtml: textToHtml(p.texto), nature: p.natureza, authorName: "Equipe do portal",
    sourceReference: p.fontes, rightsNotice: "Texto original do portal, com citações das fontes indicadas." };
  const [ja] = await db.select({ id: contentItem.id, status: contentItem.status, cur: contentItem.currentRevisionId }).from(contentItem)
    .where(and(eq(contentItem.kind, "pagina"), eq(contentItem.slug, p.slug)));
  if (ja) {
    const [rev] = ja.cur ? await db.select({ title: contentRevision.title, summary: contentRevision.summary }).from(contentRevision).where(eq(contentRevision.id, ja.cur)) : [];
    if (rev?.summary === p.resumo && ja.status === "em_revisao") continue; // já enviado
    await editContent(db, editor, ja.id, entrada);
    await submitForReview(db, editor, ja.id);
    // O texto anterior era de DEMONSTRAÇÃO: sai do ar; o novo só entra depois da aprovação do revisor.
    await db.update(contentItem).set({ publishedRevisionId: null, publishedAt: null }).where(eq(contentItem.id, ja.id));
  } else {
    const { itemId } = await createDraft(db, editor, { kind: "pagina", slug: p.slug, ...entrada });
    await submitForReview(db, editor, itemId);
  }
  await db.update(contentItem).set({ isDemo: false }).where(and(eq(contentItem.kind, "pagina"), eq(contentItem.slug, p.slug)));
  enviados++;
}

await client.end();
console.log(`Grupos: ${gruposNovos} novos, ${gruposExistentes} já cadastrados (mantidos), ${ocultosG.length} de demonstração ocultados.`);
console.log(`Ministérios: ${minNovos} novos, ${minAtualizados} atualizados, ${ocultosM.length} de demonstração ocultados.`);
console.log(`Páginas "A RCC": ${enviados} enviada(s) para revisão doutrinal (aprovar em /admin/conteudo).`);
process.exit(0);
