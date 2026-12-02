# Decisões de arquitetura (ADRs)

## ADR-001 — Monólito modular em Next.js + PostgreSQL
**Decisão:** um único app Next.js 16.4.6 (App Router, TypeScript) com módulos de domínio em `src/server/*`, PostgreSQL 17 e um worker separado (`scripts/worker.mts`). Sem microserviços nem Redis.
**Motivo:** equipe voluntária pequena, tráfego modesto, um único lugar para auditar. Revisar se houver necessidade medida.

## ADR-002 — Renderização por requisição e Cache Components desligado
**Decisão:** `cacheComponents: false`; páginas com dados usam `dynamic = "force-dynamic"`; publicação chama `revalidatePath`.
**Motivo:** a CSP com nonce exige renderização dinâmica (documentação do Next 16), e evita qualquer risco de dados privados em cache compartilhado. **Custo:** sem cache de HTML na CDN. Medido: ~10 KB de HTML comprimido por página. Se a carga exigir, cachear só páginas públicas sem nonce (CSP por hash) — decisão futura com medição.

## ADR-003 — Uma fonte de verdade por agenda; sem sincronização bidirecional
**Confirmado pela instituição em 10/11/2026: o portal é a fonte de verdade.**
**Decisão:** padrão `cms_to_google` (o CMS manda; o Google recebe projeção via job `gcal.projetar`, com ID estável `rcc<uuid>`). Alternativa `google_to_cms`: importação incremental (syncToken, paginação, 410 → ressincronização completa) como **candidato**, com campos bloqueados no CMS. Cancelamentos marcam, nunca apagam. Notificações push do Google **não** foram implementadas na v1: a reconciliação a cada 15 min cumpre a meta proposta de 15 min.

## ADR-004 — Fusos e datas
Instantes em `timestamptz` (UTC). Dia inteiro em `date`. Recorrência expandida sobre o horário de parede no fuso IANA do evento (`src/server/calendar/recurrence.ts`), testado com fuso com horário de verão. ICS usa UTC para eventos simples e `TZID` + `VTIMEZONE` mínimo para séries; o VTIMEZONE embutido só cobre fusos de deslocamento fixo (America/Cuiaba). Outro fuso com horário de verão exigiria regras completas.

## ADR-005 — Autenticação com better-auth 1.7.20
E-mail + senha (cadastro público desligado), MFA TOTP obrigatório para o painel (`requireAdmin`), códigos de recuperação, rate limit persistido no PostgreSQL, sessão de 12 h, reautenticação ≤ 10 min para ações sensíveis (`SENSITIVE` em `authz.ts`). Contas criadas por `scripts/create-admin.mts`.

## ADR-006 — CSP
`script-src 'self' 'nonce-…' 'strict-dynamic'`, `frame-ancestors 'none'`, `object-src 'none'`, `form-action 'self'`. **Exceção documentada:** `style-src 'unsafe-inline'`, porque o framework injeta estilos inline (observado no navegador). Risco aceito: injeção de CSS é bem menos grave que de script, e todo HTML do CMS é sanitizado sem atributos `style`.

## ADR-007 — Fila durável em PostgreSQL (outbox) e inbox de webhooks
Tabela `job` com `FOR UPDATE SKIP LOCKED`, backoff exponencial com teto de 1 h, estado `morto` após o limite, deduplicação por `dedupe_key`. Webhooks entram em `webhook_inbox` com chave única (provedor, id do evento); o estado é sempre reconsultado no provedor. Nenhum trabalho confiável roda “solto” após uma resposta HTTP.

## ADR-008 — Pagamentos: checkout hospedado, provedor ainda não escolhido
Contrato `PaymentProvider` (`src/server/store/providers.ts`). O portal nunca recebe dados de cartão. Provedor real bloqueado até definir a entidade vendedora; o `SimulatedProvider` é recusado fora de `APP_ENV=development` (validação em `src/lib/env.ts`).

## ADR-009 — Editor de texto simples
Volunteers escrevem num formato leve (parágrafos, `##`, `>`, listas, negrito/itálico, links https), convertido no servidor e sanitizado por lista de permissões. Evita editores pesados e colagem de HTML perigoso. Revisitar se a equipe pedir editor visual.

## ADR-010 — Identidade visual a partir do brasão da RCC (14/11/2026)
**Decisão do coordenador:** a cor do portal deriva do brasão da RCC (verde #007437, amarelo #FFCB04, petróleo #004159, prata #B8D0DC), em harmonia com RCC Brasil e RCCMT. Substitui a cor vinho provisória. O amarelo só aparece como decoração ou sobre fundo escuro (contraste 1,5:1 no claro). Brasão como imagem decorativa (`alt=""`) ao lado do nome em texto. **Pendente:** autorização formal de uso da marca e versão vetorial oficial. Detalhes em `docs/10-design-system.md`.

## ADR-011 — Layout "Verde majestoso" (16/11/2026)
**Decisão do coordenador** (escolhida entre três direções: Cenáculo, Luz clara e Verde majestoso): o verde-escuro do brasão vira **estandarte** no cabeçalho, nas aberturas de página e no rodapé, com **ouro e prata** como metais (filete dourado com losango, selo do brasão com aro de ouro, botão de destaque em ouro). O conteúdo continua claro.
- **Tipografia:** Libre Caslon (Display e Text), a letra de missais e Bíblias impressas, nos títulos; Albert Sans no texto.
- **Movimento:** um único momento ao carregar, o medalhão do brasão na página inicial. Os cartões não "pulam" mais no hover; mudam só a borda e a sombra.
- **Sem rótulos em caixa alta:** os rótulos de seção passam a usar itálico Caslon.
- **Verificação:** contrastes AA e Lighthouse com acessibilidade 100 nas páginas verificadas. Detalhes em `docs/10-design-system.md`.

## ADR-012 — Página inicial mais rica e brasão livre (16/11/2026)
**Decisão do coordenador:** o layout do ADR-011 ficou simples demais. A paleta "Verde majestoso" foi mantida e o brasão saiu do círculo: agora é o **brasão livre**, com contorno claro fino (gerado a partir do PNG em `public/marca/rcc-livre*.webp`) e brilho dourado.
- **Abertura:** raios dourados de Pentecostes, textura "semeada" de pequenos losangos e **buscador de grupos** (município e dia) sobreposto ao filete.
- **"Por onde começar":** blocos para explorar o site, com ícones próprios (chama, calendário, livro, pomba e mãos). O bloco maior é Grupos de Oração, com contagens reais.
- **Agenda:** o próximo encontro em destaque, com a data grande em ouro.
- **Faixa da Palavra:** At 2,4.
- **Notícias:** em cartões.
- **Ministérios:** em selos que ficam verdes ao passar o mouse.
- **Pedido de oração:** em painel próprio.
- **Verificação:** Lighthouse com acessibilidade 100 no celular e no computador, sem rolagem lateral em 390 px.
- **Pendente:** a imagem do brasão é ampliada a partir de um PNG de 283 px. A versão vetorial oficial deixará a abertura nítida em telas de alta resolução.

## ADR-013 — Marca conforme o Manual de Identidade Visual da RCC (16/11/2026)
O coordenador enviou o manual oficial (PDF). O símbolo, que estava em vetor no próprio PDF, foi extraído para SVG (`public/marca/rcc-simbolo.svg`) e substitui as imagens ampliadas: fica nítido em qualquer tela.
- **Cores e fonte:** cores alinhadas às do manual (#006036, #004058, #FDC800, #B8D0DC e os gradientes oficiais). Lato, a fonte principal do manual, entra na assinatura e no texto; Caslon fica só nos títulos editoriais.
- **Assinatura:** "Renovação Carismática Católica" + "Arquidiocese de Cuiabá", conforme as páginas 23 e 24 do manual.
- **Cabeçalho:** reorganizado em duas faixas (assinatura e ações; menu), porque o nome oficial é mais longo.
- **Fundo verde:** sobre o verde, o símbolo leva um contorno claro finíssimo para cumprir a proibição de "fundo da mesma cor".

## ADR-014 — Marca sem montagem, A RCC abre Quem Somos e menu com Sede (18/11/2026)
- **Marca:** o revisor apontou que "símbolo + texto HTML" equivale a improvisar o logotipo e que o símbolo ampliado sobre grafismos fere o manual (p. 5–11, 21–22). Até chegar a assinatura oficial da instância, o site usa identificação textual e capa tipográfica (`docs/10`).
- **A RCC:** `/a-rcc` mostra direto a página fixa **Quem Somos**, ligada por chave estável (`content_item.chave = 'quem-somos'`, migração 0005), independente de título e endereço. O link antigo `/a-rcc/<endereço>` redireciona com 308 e a URL canônica é `/a-rcc`. No painel, a ligação fica em **Conteúdo → A RCC → Quem Somos** (permissão `conteudo.estrutura`, só o gestor).
- **Menu:** a mesma lista no computador e no celular: A RCC, Sede, Grupos de Oração, Formação, Notícias, Agenda, Multimídia. "Sede" substitui o rótulo "Igreja e Renovação" e **mantém a rota** `/igreja-e-renovacao`, para que os links já divulgados continuem valendo. A loja fica fora do menu e do rodapé enquanto estiver fechada.

## ADR-015 — Assinatura com o nome da instância, conforme as p. 23–24 do manual (18/11/2026)
O coordenador pediu o símbolo junto com o logotipo, parametrizado pelo manual e sobre fundo branco, com a informação "Renovação Carismática Católica / Arquidiocese de Cuiabá".
- **Como foi feito:** a partir das artes oficiais vetoriais, trocou-se apenas o nome de instância, segundo as regras do manual: 70% e alinhado à esquerda na horizontal; 60% e centralizado na vertical; Lato Bold; margem da barra do "i".
- **Onde aparece:** o cabeçalho usa a horizontal numa placa branca; a capa usa a vertical num painel branco.
- **Substitui a identificação só em texto** do ADR-014.
- **Continua pendente:** confirmar com a coordenação estadual se existe o arquivo oficial da instância e, se existir, adotá-lo.

## ADR-016 — NewStyle 2027: Palavra Norteadora, Manual de Redação e endurecimentos (01/12/2026)
O coordenador enviou três manuais: Identidade Visual da RCC (o mesmo já aplicado no ADR-015), Manual de Redação da RCCBRASIL e o Manual de Aplicação da Arte da Palavra Norteadora 2027. Pediu a arte de 2027 no site, um estilo renovado e uma revisão de falhas e de segurança.
- **Arte 2027 sem redesenho:** `scripts/marca/extrair-arte-2027.py` copia os caminhos vetoriais do PDF oficial.
  - A versão colorida vem da capa (p. 1) e o negativo branco do quadrado bordô (p. 13).
  - Proporção de 63% (p. 7), só as cores da p. 8, área de proteção (p. 11) e mínimo de 300 px de altura em tela (p. 12), conferido a 375 px.
  - Nada sobre a arte, e a frase nunca é recomposta em outra fonte (p. 14).
- **Paleta do ano como acento:** o verde institucional continua como estrutura (cabeçalho, rodapé, botões principais). A paleta 2027 entra em faixas próprias:
  - `aquarela-bordo`: faixa na página inicial com o negativo;
  - `aquarela-creme`: página `/palavra-norteadora-2027` com a versão colorida;
  - selo "2027" na abertura;
  - `filete-chama`, fitas de chama decorativas fora da área da arte e sobretítulos nas seções.
  - Contrastes: branco/bordô 9,9; bordô/creme 9,3; goiaba/branco 6,9. Laranja só decorativo. Lighthouse: acessibilidade 100.
- **Manual de Redação:** "RCC Brasil" passou a "RCCBRASIL" para a instância nacional (1.1); "Conselho Estadual" com iniciais maiúsculas (1.6); usa-se "Palavra Norteadora", não "tema do ano" (1.5.1).
- **Auditoria de 01/12/2026:**
  - 120 páginas públicas percorridas, sem link nem imagem quebrada e sem erro no console ou no servidor;
  - ações do painel conferidas: todas exigem sessão e permissão;
  - mídia com chave validada (sem caminho arbitrário) e PDF isolado em sandbox;
  - texto rico escapado e sanitizado;
  - links externos só `https`.
- **Correção:** o `x-correlation-id` vindo de fora só é aceito se for um identificador simples (8 a 64 caracteres `A-Za-z0-9._-`); senão, é gerado outro.
- **Riscos aceitos e registrados:**
  - `npm audit`: 4 avisos moderados do esbuild dentro do `drizzle-kit`, que é ferramenta de desenvolvimento e não entra na imagem;
  - a senha de acesso da homologação no nginx não tem limite de tentativas (nenhuma tentativa errada em 72 h); deixa de existir na produção;
  - HSTS desligado até haver domínio próprio.
- **Ambiente local:** o Windows passou a reservar a porta 55432; o banco de desenvolvimento foi para 127.0.0.1:54329, com o mesmo volume de dados.

## ADR-017 — Layout claro da proposta do coordenador, ajustado aos manuais (02/12/2026)
O coordenador enviou uma proposta de layout: cabeçalho claro, abertura luminosa com a Palavra Norteadora, cruz e pomba, botão bordô e a faixa "Participe da vida da RCC". Pediu para melhorá-la seguindo os manuais, com as cores da RCC predominando.
- **Cabeçalho branco:** a assinatura oficial entra sem placa, porque o fundo é branco (manual RCC, p. 22). O menu fica em verde-escuro, com um traço amarelo da RCC no passar do mouse, e "Pedido de oração" ganha contorno verde. A ordem do menu é a definida pela coordenação; a "Loja" da proposta ficou fora porque as vendas estão desligadas.
- **Abertura:** a frase "Amamos, porque Deus nos amou primeiro" **não** virou título em outra fonte, porque o manual 2027 proíbe isso (p. 14). Quem mostra a frase é a **arte oficial**, colorida sobre o centro claro da luz. O título é próprio ("O amor de Deus vem primeiro"); o versículo aparece citado no texto.
- **Sem foto da proposta:** a imagem de cruz com pomba não tem licença nem autorização, então a luz foi desenhada em CSS (`.aurora`, `.raios-sol`). Uma foto autorizada pode entrar depois.
- **Cores:** o verde da RCC fica no título, nos botões, nos links, nos ícones e nas faixas institucionais. O amarelo da RCC aparece em traços e no botão sobre o verde. O bordô e o creme da proposta ficam como complemento: o rótulo do ano, "vem primeiro" e o fundo creme.
- **Página inicial, na ordem:**
  - abertura;
  - "Participe da vida da RCC": Grupos, Agenda, Formação e Notícias, com divisórias douradas;
  - buscador de grupos;
  - agenda;
  - Sede;
  - faixa verde de Pentecostes com a **assinatura vertical** em painel branco (a assinatura continua no corpo da página);
  - notícias, formação e ministérios;
  - pedido de oração.
  - A faixa bordô do ADR-016 saiu da página inicial para não repetir a arte; o conteúdo dela continua em `/palavra-norteadora-2027`.
- **Verificado:** acessibilidade 100 no Lighthouse em celular, sem rolagem lateral a 375 px, arte com 300 px no celular e 105 testes passando.

## ADR-018 — Levantamento de grupos, ministérios e páginas da RCC (02/12/2026)
O coordenador enviou o levantamento público dos Grupos de Oração (`docs/dados/grupos-savic-20261202.csv` e `pendencias-grupos-20261202.csv`). Pediu dados verídicos e textos de acordo com a Igreja.

**Grupos de Oração**
- **Validação:** os 75 grupos foram conferidos com o cadastro público da RCCBRASIL (SAVIC) em 02/12/2026. Nome, local, bairro, dia e horário estão iguais.
- **Coordenador e paróquia:** o SAVIC não informa nenhum dos dois. Por isso a paróquia do grupo passou a ser **opcional** (migração 0006), e a página mostra "Paróquia a confirmar".
- **Contato:** coordenador e telefone só entram pelo painel, no contato privado, com autorização do próprio coordenador (LGPD).
- **Status:** todos entram como `a_confirmar`, sem data de confirmação. A página avisa que os dados ainda não foram confirmados.
- **Divergências** com outra fonte (iCatólico) aparecem para o visitante como "confirme antes de ir": São José (ficha 10350), São Rafael Arcanjo (6651) e Pequena Semente (11676).
- **Já cadastrado:** um grupo feito antes no painel, com o mesmo nome no município, é mantido e não é duplicado.
- **Demonstração:** os grupos de demonstração foram ocultados do site; continuam no banco.

**Ministérios**
- Os 15 ministérios têm o nome oficial do Manual de Redação (1.3).
- Os resumos foram escritos com palavras próprias a partir das páginas oficiais em rccbrasil.org.br/ministerios, com link e data da consulta.
- Fotos e vídeos ficaram de fora: as páginas oficiais não trazem vídeo próprio de cada ministério, e as fotos não têm autorização de uso.
- O "Serviço para os Profissionais do Reino" ficou de fora porque a página oficial não descreve o serviço.
- Os ministérios de demonstração foram ocultados.

**Páginas "A RCC"**
- Três textos: Quem Somos, Batismo no Espírito Santo e Os carismas na vida da Igreja.
- **Fontes:** Catecismo da Igreja Católica (n. 688, 731–732, 799–801, 1213, 1265–1266, 1285, 1302–1303, 1832, 2003–2004), Lumen Gentium 4 e 12, Christifideles Laici 24, Iuvenescit Ecclesia (2016), o documento do ICCRS "Batismo no Espírito Santo" (2012), São Paulo VI (1975), Papa Francisco (2014), CHARIS e RCCBRASIL.
- **Status:** entram **em revisão** pelo fluxo editorial, sem publicação direta. O revisor doutrinal aprova em `/admin/conteudo` e só então o texto vai ao ar.
- **Quem Somos:** o texto de demonstração saiu do ar. Até a aprovação, `/a-rcc` mostra "em preparação".

Script: `scripts/levantamento-20261202.mts`. Não duplica dados se rodar de novo e é recusado em produção.
