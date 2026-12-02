import Link from "next/link";
import { sql, eq } from "drizzle-orm";
import { db } from "@/db";
import { agenda, displayStatus } from "@/server/events";
import { listIgreja, listPublished } from "@/server/content";
import { CartaoAcontecimento } from "@/components/site/IgrejaCards";
import { filterOptions } from "@/server/groups";
import { ministry } from "@/db/schema";
import { Badge, ButtonLink, Container, DemoBadge, btn, cx, field } from "@/components/ui";
import { cap, dateParts, fmtPublished, TZ, WEEKDAY_OPTIONS } from "@/components/site/format";
import { IconeCalendario, IconeChama, IconeJornal, IconeLivro, IconeMaos } from "@/components/site/Icones";
import { LazyVideo } from "@/components/site/LazyVideo";
import { instituicaoHome } from "@/config/instituicao";
import { Arte2027 } from "@/components/site/Palavra2027";

export const dynamic = "force-dynamic";

function SectionHead({ id, title, intro, href, more, claro, sobre }: { id: string; title: string; intro?: string; href?: string; more?: string; claro?: boolean; sobre?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
      <div className="max-w-2xl">
        {sobre && <p className="sobretitulo mb-3">{sobre}</p>}
        <h2 id={id} className="text-[2.1rem] sm:text-[2.7rem]">{title}</h2>
        {intro && <p className={cx("mt-2 text-lg", claro ? "text-prata" : "text-tinta-2")}>{intro}</p>}
      </div>
      {href && <Link href={href} className="font-semibold">{more}</Link>}
    </div>
  );
}

const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

export default async function Home() {
  const now = new Date();
  const hoje = new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(now);
  const [proximos, noticias, formacao, ministerios, opts, [contagem], igreja] = await Promise.all([
    agenda(db, now, new Date(now.getTime() + 90 * 86_400_000)),
    listPublished(db, "noticia", 4),
    listPublished(db, "formacao", 3),
    db.select().from(ministry).where(eq(ministry.published, true)).orderBy(ministry.name).limit(8),
    filterOptions(db),
    db.execute<{ grupos: number; municipios: number }>(sql`select count(*)::int as grupos, count(distinct municipality_id)::int as municipios
      from prayer_group where published and status <> 'encerrado'`),
    listIgreja(db, { proximos: true, hoje, limit: 3 }),
  ]);
  const eventos = proximos.filter((o) => !o.cancelled).slice(0, 4);
  const [principal, ...seguintes] = eventos;
  const [destaque, ...outras] = noticias;
  const totalGrupos = contagem?.grupos ?? 0, totalMun = contagem?.municipios ?? 0;

  return (
    <>
      {/* ───── Abertura luminosa (proposta de 02/12/2026, ajustada aos manuais):
           - a frase da Palavra Norteadora NÃO é recomposta em outra fonte (manual 2027, p. 14): quem a mostra é a ARTE OFICIAL;
           - a luz é desenhada em CSS (sem foto de banco de imagens sem licença); quando houver foto autorizada, ela entra aqui;
           - verde da RCC no título e no botão principal; bordô só no rótulo do ano. ───── */}
      <section aria-labelledby="destaque" className="aurora relative isolate overflow-hidden border-b border-linha">
        <div aria-hidden="true" className="raios-sol -z-10" />
        <Container className="grid items-center gap-8 py-12 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-6 lg:py-20">
          <div className="subir max-w-2xl">
            <p className="rotulo-abertura">Palavra Norteadora 2027</p>
            <h1 id="destaque" className="mt-6 text-monumental text-estandarte">
              O amor de Deus <span className="font-titulo italic text-bordo">vem primeiro.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-tinta-2 sm:text-xl">
              <strong className="text-tinta">“Amamos, porque Deus nos amou primeiro”</strong> (cf. 1Jo 4,19) é a Palavra que conduz
              a RCC do Brasil em 2027. Nos Grupos de Oração da Arquidiocese de Cuiabá, há um lugar para você viver esse amor.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
              <ButtonLink href="/grupos" className="rounded-full px-7 text-[1.05rem]">Encontrar um Grupo de Oração</ButtonLink>
              <Link href="/agenda" className="group inline-flex items-center gap-2 border-b-2 border-marca pb-0.5 text-[1.05rem] font-semibold no-underline">
                Ver agenda <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
              </Link>
            </div>
            <p className="mt-6 text-sm"><Link href="/palavra-norteadora-2027" className="font-semibold">Conheça a Palavra Norteadora e os temas de 2027</Link></p>
          </div>
          <figure className="subir-2 justify-self-center lg:justify-self-end lg:pr-6">
            <Arte2027 className="h-[clamp(300px,40vw,470px)] w-auto drop-shadow-[0_18px_30px_rgb(132_20_44/.14)]" />
          </figure>
        </Container>
      </section>

      {/* ───── Participe da vida da RCC (proposta): quatro caminhos, ícones de traço verdes ───── */}
      <section aria-labelledby="participe" className="py-14 sm:py-16">
        <Container>
          <h2 id="participe" className="titulo-linha text-[2.1rem] text-estandarte sm:text-[2.6rem]">Participe da vida da RCC</h2>
          <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-ouro-suave/60">
            {[
              { href: "/grupos", t: "Grupos de Oração", ir: "Ver grupos", I: IconeChama },
              { href: "/agenda", t: "Agenda de encontros", ir: "Ver calendário", I: IconeCalendario },
              { href: "/formacao", t: "Formação", ir: "Acessar conteúdos", I: IconeLivro },
              { href: "/noticias", t: "Notícias", ir: "Ler notícias", I: IconeJornal },
            ].map(({ href, t, ir, I }) => (
              <li key={href} className="caminho group relative flex items-start gap-4 lg:px-7 lg:first:pl-0 lg:last:pr-0">
                <I className="caminho-icone h-12 w-12 shrink-0 text-marca" />
                <div>
                  <h3 className="text-[1.35rem] leading-tight"><Link href={href} className="text-estandarte no-underline after:absolute after:inset-0 group-hover:text-marca">{t}</Link></h3>
                  <p aria-hidden="true" className="mt-1.5 inline-flex items-center gap-1.5 whitespace-nowrap border-b border-marca/60 font-semibold text-marca">{ir} <span className="transition-transform group-hover:translate-x-1">→</span></p>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* ───── Buscador de grupos ───── */}
      <Container className="pb-6">
        <form method="get" action="/grupos" role="search" aria-labelledby="buscar-grupo"
          className="grid gap-5 rounded-[var(--radius-xl)] border border-linha bg-papel p-6 shadow-[var(--sombra-alta)] sm:p-8 lg:grid-cols-[1.3fr_1fr_1fr_auto] lg:items-end">
          <div className="flex items-start gap-4 lg:pr-4">
            <IconeChama className="caminho-icone mt-1 h-10 w-10 shrink-0 text-marca" />
            <div>
              <h2 id="buscar-grupo" className="font-titulo text-[1.45rem] font-bold leading-tight">Encontre um Grupo de Oração</h2>
              <p className="mt-1 text-tinta-2">{totalGrupos > 0 ? `${plural(totalGrupos, "grupo", "grupos")} em ${plural(totalMun, "município", "municípios")}. Escolha onde e quando.` : "Escolha onde e quando."}</p>
            </div>
          </div>
          <div>
            <label htmlFor="h-municipio" className={field.label}>Município</label>
            <select id="h-municipio" name="municipio" defaultValue="" className={field.input}>
              <option value="">Todos</option>
              {opts.municipios.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="h-dia" className={field.label}>Dia</label>
            <select id="h-dia" name="dia" defaultValue="" className={field.input}>
              <option value="">Qualquer dia</option>
              {WEEKDAY_OPTIONS.map((d) => <option key={d.value} value={d.value}>{cap(d.label)}</option>)}
            </select>
          </div>
          <button className={cx(btn.primario, "rounded-full")}>Buscar grupos</button>
        </form>
      </Container>

      {/* ───── Agenda: o próximo encontro em destaque, os seguintes como calendário ───── */}
      <section aria-labelledby="proximos" className="bg-papel py-20 sm:py-24">
        <Container>
          <SectionHead id="proximos" sobre="Agenda" title="Próximos encontros" href="/agenda" more="Agenda completa" />
          {!principal ? (
            <p className="mt-8 text-lg text-tinta-2">Nenhum evento publicado para os próximos dias. Os Grupos de Oração continuam se reunindo semanalmente: <Link href="/grupos">veja dias e horários</Link>.</p>
          ) : (
            <div className="mt-10 grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
              {(() => {
                const p = dateParts(principal.start, principal.date);
                return (
                  <article className="estandarte textura-losangos sobre-estandarte group relative flex flex-col overflow-hidden rounded-[var(--radius-lg)] p-8 sm:p-10">
                    <p className="flex items-baseline gap-4" aria-hidden="true">
                      <span className="font-display text-[5.5rem] leading-none text-ouro">{p.dia}</span>
                      <span className="leading-tight"><span className="block font-titulo text-xl italic text-ouro-suave">{p.mes}</span><span className="block text-prata">{cap(p.semana)}{p.hora ? `, ${p.hora}` : ""}</span></span>
                    </p>
                    <h3 className="mt-6 font-display text-[2rem] font-normal leading-tight">
                      <Link href={`/agenda/${principal.ev.slug}`} className="!text-white no-underline after:absolute after:inset-0">
                        <span className="sr-only">{p.dia} de {p.mes}: </span>{principal.ev.title}
                      </Link>
                    </h3>
                    {principal.ev.location && <p className="mt-2 text-marfim-texto">{principal.location ?? principal.ev.location}</p>}
                    <div className="mt-5 flex flex-wrap gap-2">
                      {principal.ev.registrationEnabled && <Badge tone="sucesso">Inscrições abertas</Badge>}
                      {displayStatus(principal.ev) === "adiado" && <Badge tone="alerta">Adiado</Badge>}
                      <DemoBadge show={principal.ev.isDemo} />
                    </div>
                    <p aria-hidden="true" className="mt-auto pt-8 font-semibold text-ouro-suave group-hover:underline">{principal.ev.registrationEnabled ? "Ver detalhes e fazer inscrição" : "Ver detalhes"}</p>
                  </article>
                );
              })()}
              {seguintes.length > 0 && (
                <ol className="divide-y divide-linha self-start border-y border-linha">
                  {seguintes.map((o) => {
                    const p = dateParts(o.start, o.date);
                    return (
                      <li key={`${o.eventId}-${o.key}`} className="group relative grid grid-cols-[4.5rem_1fr] gap-5 py-6">
                        <p className="text-center leading-none" aria-hidden="true">
                          <span className="block font-display text-[2.8rem] text-marca">{p.dia}</span>
                          <span className="mt-1 block font-titulo italic text-sol-texto">{p.mes}</span>
                        </p>
                        <div>
                          <h3 className="text-xl"><Link href={`/agenda/${o.ev.slug}`} className="text-tinta no-underline after:absolute after:inset-0 group-hover:text-marca-escuro group-hover:underline"><span className="sr-only">{p.dia} de {p.mes}: </span>{o.ev.title}</Link></h3>
                          <p className="mt-1 text-tinta-2">{cap(p.semana)}{p.hora ? `, às ${p.hora}` : ", dia inteiro"}</p>
                          {o.ev.location && <p className="text-tinta-3">{o.location ?? o.ev.location}</p>}
                          {(o.ev.registrationEnabled || o.ev.isDemo) && <div className="mt-2 flex flex-wrap gap-2">{o.ev.registrationEnabled && <Badge tone="sucesso">Inscrições abertas</Badge>}<DemoBadge show={o.ev.isDemo} /></div>}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          )}
        </Container>
      </section>

      {/* ───── Sede (rota /igreja-e-renovacao): grandes acontecimentos da Igreja e da RCC ───── */}
      {igreja.length > 0 && (
        <section aria-labelledby="igreja" className="py-20 sm:py-24">
          <Container>
            <SectionHead id="igreja" sobre="Igreja e Renovação" title="Sede" intro="Grandes encontros, campanhas e celebrações da Igreja Católica e da RCC, no Brasil e no mundo." href="/igreja-e-renovacao" more="Ver todos os acontecimentos" />
            <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {igreja.map((c) => <li key={c.id}><CartaoAcontecimento c={c} /></li>)}
            </ul>
          </Container>
        </section>
      )}

      {/* ───── A RCC: Pentecostes, a origem da Renovação, com a assinatura oficial vertical (p. 24) em painel branco ───── */}
      <section aria-labelledby="palavra" className="estandarte textura-losangos sobre-estandarte relative isolate overflow-hidden py-20 sm:py-24">
        <div aria-hidden="true" className="raios -z-10 opacity-80 [inset:-30%_-10%_-30%_-10%]" />
        <Container className="grid items-center gap-12 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <h2 id="palavra" className="sr-only">A Renovação Carismática Católica</h2>
            <blockquote>
              <p className="font-display text-[2.2rem] leading-[1.15] text-white sm:text-[3.1rem]">“Todos ficaram cheios do Espírito Santo.”</p>
              <footer className="mt-4 font-titulo text-lg italic text-ouro-suave">Atos dos Apóstolos 2,4</footer>
            </blockquote>
            <p className="mt-7 max-w-xl text-lg text-marfim-texto">A Renovação Carismática Católica vive a graça de Pentecostes: a experiência pessoal do amor de Deus, a oração de louvor e a vida em comunidade.</p>
            <div className="mt-8"><ButtonLink href="/a-rcc" variant="ouro" className="rounded-full px-7">Conheça a RCC</ButtonLink></div>
          </div>
          <figure className="w-full max-w-[24rem] justify-self-center rounded-[var(--radius-xl)] bg-white p-6 shadow-[var(--sombra-alta)] sm:p-8 lg:justify-self-end">
            {/* eslint-disable-next-line @next/next/no-img-element -- SVG vetorial da assinatura oficial */}
            <img src="/marca/assinatura-vertical.svg" alt="Renovação Carismática Católica — Arquidiocese de Cuiabá" width={182} height={90} className="block h-auto w-full" />
          </figure>
        </Container>
      </section>

      {/* ───── Notícias ───── */}
      <section aria-labelledby="noticias" className="py-20 sm:py-24">
        <Container>
          <SectionHead id="noticias" sobre="Acontece" title="Notícias da Arquidiocese" href="/noticias" more="Todas as notícias" />
          {!destaque ? (
            <p className="mt-8 text-lg text-tinta-2">Ainda não há notícias publicadas.</p>
          ) : (
            <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
              <article className="group relative rounded-[var(--radius-lg)] border border-linha bg-papel p-8 shadow-[var(--sombra)] transition-shadow hover:shadow-[var(--sombra-alta)] sm:p-10">
                <div aria-hidden="true" className="mb-6 h-1 w-16 bg-ouro" />
                <p className="text-sm text-tinta-3"><time dateTime={new Date(destaque.published_at).toISOString()}>{fmtPublished(destaque.published_at)}</time> <DemoBadge show={destaque.is_demo} /></p>
                <h3 className="mt-3 font-display text-[2rem] font-normal leading-tight sm:text-[2.5rem]">
                  <Link href={`/noticias/${destaque.slug}`} className="text-tinta no-underline after:absolute after:inset-0 group-hover:text-marca-escuro">{destaque.title}</Link>
                </h3>
                {destaque.summary && <p className="mt-4 max-w-prose text-lg text-tinta-2">{destaque.summary}</p>}
                <p aria-hidden="true" className="mt-6 font-semibold text-marca group-hover:underline">Ler a notícia</p>
              </article>
              {outras.length > 0 && (
                <ul className="grid gap-4">
                  {outras.map((n) => (
                    <li key={n.id} className="group relative rounded-[var(--radius-lg)] border border-linha bg-papel p-6 transition-[border-color,box-shadow] hover:border-ouro-suave hover:shadow-[var(--sombra)]">
                      <p className="text-sm text-tinta-3"><time dateTime={new Date(n.published_at).toISOString()}>{fmtPublished(n.published_at)}</time> <DemoBadge show={n.is_demo} /></p>
                      <h3 className="mt-1 text-lg"><Link href={`/noticias/${n.slug}`} className="text-tinta no-underline after:absolute after:inset-0 group-hover:text-marca-escuro group-hover:underline">{n.title}</Link></h3>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </Container>
      </section>

      {/* ───── Formação e ministérios ───── */}
      <section aria-label="Formação e ministérios" className="border-y border-linha bg-marfim-2/70 py-20 sm:py-24">
        <Container className="grid gap-16 lg:grid-cols-2">
          <div>
            <SectionHead id="formacao" sobre="Para crescer" title="Formação" href="/formacao" more="Ver formação" />
            {formacao.length === 0 ? <p className="mt-6 text-tinta-2">Os primeiros conteúdos de formação estão em revisão.</p> : (
              <ul className="mt-6 divide-y divide-linha border-y border-linha">
                {formacao.map((f) => (
                  <li key={f.id} className="group relative flex gap-4 py-5">
                    <IconeLivro className="mt-0.5 h-7 w-7 shrink-0 text-sol-texto" />
                    <div>
                      <h3 className="text-lg"><Link href={`/formacao/${f.slug}`} className="text-tinta no-underline after:absolute after:inset-0 group-hover:text-marca-escuro group-hover:underline">{f.title}</Link></h3>
                      {f.summary && <p className="mt-1 text-tinta-2">{f.summary}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <SectionHead id="ministerios" sobre="Para servir" title="Ministérios" href="/ministerios" more="Todos os ministérios" />
            {ministerios.length === 0 ? <p className="mt-6 text-tinta-2">A lista de ministérios será publicada após confirmação da coordenação.</p> : (
              <ul className="mt-6 flex flex-wrap gap-3">
                {ministerios.map((m) => (
                  <li key={m.id}>
                    <Link href={`/ministerios/${m.slug}`} className="inline-flex items-center gap-2.5 rounded-full border border-linha bg-papel px-5 py-3 font-titulo text-tinta no-underline transition-colors hover:border-ouro-suave hover:bg-estandarte hover:!text-white">
                      <span aria-hidden="true" className="h-2 w-2 shrink-0 rotate-45 bg-ouro" />{m.name} <DemoBadge show={m.isDemo} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Container>
      </section>

      {/* Vídeo em destaque: só aparece quando configurado; o player só carrega após o clique */}
      {instituicaoHome.videoDestaque && (
        <section aria-labelledby="video" className="py-20">
          <Container narrow>
            <h2 id="video" className="text-[2.1rem]">Em destaque</h2>
            <div className="mt-6"><LazyVideo id={instituicaoHome.videoDestaque.youtubeId} title={instituicaoHome.videoDestaque.titulo} /></div>
          </Container>
        </section>
      )}

      {/* ───── Pedido de oração ───── */}
      <section aria-labelledby="oracao" className="pt-20 sm:pt-24">
        <Container>
          <div className="estandarte textura-losangos sobre-estandarte relative grid items-center gap-8 overflow-hidden rounded-[var(--radius-lg)] p-8 sm:p-12 md:grid-cols-[auto_1fr_auto]">
            <IconeMaos className="h-20 w-20 text-ouro" />
            <div>
              <h2 id="oracao" className="text-[2.1rem] sm:text-[2.5rem]">Precisa de oração?</h2>
              <p className="mt-2 max-w-xl text-lg text-marfim-texto">Envie sua intenção. Ela é lida somente pela equipe de intercessão e não é publicada.</p>
            </div>
            <ButtonLink href="/pedido-de-oracao" variant="ouro">Enviar pedido de oração</ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
