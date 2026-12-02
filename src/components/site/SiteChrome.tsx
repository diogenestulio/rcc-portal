import Link from "next/link";
import { Container, Wordmark } from "@/components/ui";
import { env } from "@/lib/env";
import { instituicaoProvisoria } from "@/config/instituicao";
import { instituicaoProvisoria as INST } from "@/config/instituicao";

/** Menu principal: a MESMA lista no computador e no celular. Ordem e grafia definidas pela coordenação (18/11/2026).
 *  "Sede" mantém a rota /igreja-e-renovacao (links já divulgados continuam valendo). */
export const NAV = [
  { href: "/a-rcc", label: "A RCC" },
  { href: "/igreja-e-renovacao", label: "Sede" },
  { href: "/grupos", label: "Grupos de Oração" },
  { href: "/formacao", label: "Formação" },
  { href: "/noticias", label: "Notícias" },
  { href: "/agenda", label: "Agenda" },
  { href: "/multimidia", label: "Multimídia" },
];

function SearchIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>;
}

/** Cabeçalho claro (proposta de 02/12/2026): fundo BRANCO, onde a assinatura oficial entra sem placa (manual RCC, p. 22).
 *  Verde da RCC nos textos e no botão; amarelo da RCC só como traço (nunca como texto sobre o claro). */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-linha bg-papel shadow-[0_1px_0_rgb(0_0_0/.02),0_6px_18px_rgb(60_40_10/.05)]">
      <a href="#conteudo" className="skip-link">Pular para o conteúdo</a>
      <div aria-hidden="true" className="faixa-marca" />
      {env.APP_ENV !== "producao" && (
        <p className="bg-alerta-claro px-4 py-1 text-center text-sm font-semibold text-alerta">
          Ambiente de {env.APP_ENV === "development" ? "desenvolvimento" : "homologação"}: conteúdos marcados como “Demonstração” são fictícios.
        </p>
      )}
      {/* Faixa 1: assinatura oficial + ações */}
      <Container className="flex items-center justify-between gap-4 py-2.5">
        <Link href="/" className="shrink-0 no-underline" aria-label="Renovação Carismática Católica — Arquidiocese de Cuiabá, página inicial"><Wordmark /></Link>
        <div className="flex items-center gap-1 sm:gap-2">
          <Link href="/busca" className="rounded-full p-3 !text-tinta-2 hover:bg-marca-claro hover:!text-marca-escuro" aria-label="Buscar no portal"><SearchIcon /></Link>
          <Link href="/pedido-de-oracao" className="hidden rounded-full border-2 border-marca px-5 py-2 text-[0.98rem] font-bold !text-marca no-underline transition-colors hover:bg-marca hover:!text-white lg:inline-block">Pedido de oração</Link>
          {/* Menu móvel sem JavaScript: <details> é acessível por teclado e leitor de tela */}
          <details className="group relative lg:hidden">
            <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 rounded-full px-3 font-semibold text-tinta transition-colors hover:bg-marca-claro group-open:bg-marca-claro [&::-webkit-details-marker]:hidden">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
              <span className="sr-only sm:not-sr-only">Menu</span>
            </summary>
            <nav aria-label="Principal (celular)" className="menu-painel absolute right-0 mt-3 w-72 overflow-hidden rounded-[var(--radius-lg)] border border-linha bg-papel p-2 shadow-[var(--sombra-alta)]">
              <ul>
                {NAV.map((n) => <li key={n.href}><Link href={n.href} className="block rounded-[var(--radius-sm)] px-4 py-3 font-medium !text-tinta no-underline hover:bg-marca-claro hover:!text-marca-escuro">{n.label}</Link></li>)}
                <li className="mt-1 border-t border-linha pt-1"><Link href="/pedido-de-oracao" className="block rounded-[var(--radius-sm)] px-4 py-3 !text-tinta no-underline hover:bg-marca-claro">Pedido de oração</Link></li>
                <li><Link href="/contato" className="block rounded-[var(--radius-sm)] px-4 py-3 !text-tinta no-underline hover:bg-marca-claro">Contato</Link></li>
              </ul>
            </nav>
          </details>
        </div>
      </Container>
      {/* Faixa 2: menu principal (telas largas) */}
      <nav aria-label="Principal" className="hidden border-t border-linha/70 lg:block">
        <Container>
          <ul className="flex items-center justify-between">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="relative block whitespace-nowrap px-3 py-3 text-[1.02rem] font-semibold !text-estandarte no-underline after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:origin-left after:scale-x-0 after:rounded-full after:bg-sol after:transition-transform after:duration-[var(--dur)] first:pl-0 first:after:left-0 hover:!text-marca hover:after:scale-x-100">{n.label}</Link>
              </li>
            ))}
          </ul>
        </Container>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="estandarte textura-losangos sobre-estandarte mt-24">
      <div aria-hidden="true" className="filete-ouro" />
      <Container className="grid gap-12 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          {/* Identificação textual (sem símbolo): ver Wordmark em components/ui.tsx e docs/10-design-system.md. */}
          <p className="font-display text-2xl leading-snug text-white">{instituicaoProvisoria.nomeCompleto}</p>
          <p className="mt-5 max-w-md text-marfim-texto">
            Movimento eclesial a serviço da evangelização, em comunhão com a {INST.arquidiocese ?? "Arquidiocese"}.
            {/* PENDENTE: nomenclatura do conselho/coordenação local */}
          </p>
          <p className="mt-4 text-sm text-prata">Atendimento: <Link href="/contato">canais oficiais de contato</Link></p>
        </div>
        <nav aria-label="Institucional">
          <p className="font-titulo text-lg italic text-ouro-suave">Institucional</p>
          <ul className="mt-4 space-y-2.5 [&_a]:!text-marfim-texto [&_a]:no-underline [&_a:hover]:!text-ouro [&_a:hover]:underline">
            <li><Link href="/a-rcc">Quem somos</Link></li>
            <li><Link href="/palavra-norteadora-2027">Palavra Norteadora 2027</Link></li>
            <li><Link href="/privacidade">Privacidade</Link></li>
            <li><Link href="/cookies">Cookies</Link></li>
            <li><Link href="/acessibilidade">Acessibilidade</Link></li>
            <li><Link href="/termos">Termos de uso</Link></li>
            <li><a href="/agenda.ics">Assinar a agenda (iCal)</a></li>
            <li><Link href="/ministerios">Ministérios</Link></li>
          </ul>
        </nav>
        <nav aria-label="Vínculos oficiais">
          <p className="font-titulo text-lg italic text-ouro-suave">Vínculos</p>
          <ul className="mt-4 space-y-3 [&_a]:!text-marfim-texto [&_a]:no-underline [&_a:hover]:!text-ouro [&_a:hover]:underline">
            {instituicaoProvisoria.vinculos.map((v) => (
              <li key={v.url}>
                <a href={v.url} rel="noopener noreferrer external">{v.nome}<span className="sr-only"> (site externo)</span></a>
                <span className="block text-sm text-prata">{v.relacao}, site externo</span>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
      <div className="bg-noite">
        <Container className="py-5 text-sm text-prata">
          © {year} {INST.nomePublico}. Este portal não fala em nome da RCCBRASIL, do Conselho Estadual nem da {INST.arquidiocese ?? "Arquidiocese"}.
        </Container>
      </div>
    </footer>
  );
}
