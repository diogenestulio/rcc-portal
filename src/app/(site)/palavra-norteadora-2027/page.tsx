import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, Container } from "@/components/ui";
import { Arte2027, FitasChama } from "@/components/site/Palavra2027";

export const metadata: Metadata = {
  title: "Palavra Norteadora 2027",
  description: "“Amamos, porque Deus nos amou primeiro” (cf. 1Jo 4,19): a Palavra Norteadora da RCC do Brasil para 2027, os temas dos encontros e o significado da arte.",
  alternates: { canonical: "/palavra-norteadora-2027" },
};

/*
 * Conteúdo resumido do "Manual de Aplicação — Arte da Palavra Norteadora 2027" (RCCBRASIL): apresentação (p. 3),
 * construção (p. 4) e cores (p. 8). Nada inventado: só o que o manual oficial descreve, em palavras simples
 * (Manual de Redação da RCCBRASIL, 4.2). Nomenclatura: "Palavra Norteadora", não "tema do ano" (1.5.1).
 */
const ELEMENTOS = [
  { t: "A cruz e as chamas", d: "A cruz envolvida pelas chamas representa o Sagrado Coração de Jesus: o amor de Cristo e a presença viva do Espírito Santo." },
  { t: "As pessoas e o coração", d: "Pessoas unidas num abraço formam a silhueta de um coração. É a fraternidade e a comunhão de quem foi alcançado pelo amor de Deus." },
  { t: "O movimento das chamas", d: "As ondas na base lembram o amor e a graça de Deus derramados sobre as pessoas: um amor vivo, que transborda e sustenta a união." },
  { t: "A escrita", d: "A letra cursiva acompanha o movimento do símbolo e lembra algo escrito à mão: o amor vivido e partilhado entre as pessoas." },
];

const CORES = [
  { nome: "Bordô", hex: "#84142C", classe: "bg-bordo" },
  { nome: "Vermelho", hex: "#AE1D46", classe: "bg-goiaba" },
  { nome: "Rosa-goiaba", hex: "#CF3C66", classe: "bg-rosa" },
  { nome: "Laranja", hex: "#F86618", classe: "bg-laranja" },
  { nome: "Laranja-chama", hex: "#FF9100", classe: "bg-chama" },
];

/** Fonte: notícia oficial "RCCBRASIL define Palavra Norteadora e temas para 2027". Texto resumido em palavras
 *  próprias; títulos dos temas e passagens bíblicas transcritos como publicados. */
const FONTE = "https://rccbrasil.org.br/blog/rccbrasil-define-palavra-norteadora-e-temas-para-2027/";

const TEMAS: { evento: string; tema: string; ref: string; pregacoes?: { t?: string; p: string; ref: string }[]; nota?: string }[] = [
  {
    evento: "Encontros de Carnaval", tema: "Ó Deus, vós pensastes em mim e não abandonastes os que vos amam", ref: "Dn 14,37",
    pregacoes: [
      { t: "Amor de Deus", p: "Ó Deus, vós pensastes em mim, vós não abandonastes os que vos amam", ref: "Dn 14,37" },
      { t: "Pecado e Salvação", p: "Despojai-vos do homem velho", ref: "Ef 4,22b" },
      { t: "Fé e Conversão", p: "Felizes aqueles que creem sem ter visto", ref: "Jo 20,29b" },
      { t: "Senhorio de Jesus", p: "E toda língua confesse que Jesus Cristo é o Senhor", ref: "cf. Fl 2,11" },
      { t: "Cura Interior", p: "Ele cura os que têm o coração ferido e cuida-lhes das chagas", ref: "Sl 146,3" },
      { t: "Batismo no Espírito Santo", p: "Vou fazer reentrar em vós o sopro da vida", ref: "Ez 37,5b" },
      { t: "Amor Fraterno", p: "Amai-vos, pois, uns aos outros, ardentemente e do fundo do coração", ref: "1Pd 1,22b" },
    ],
  },
  {
    evento: "Encontros de Pentecostes", tema: "Derramarei o meu Espírito sobre todo ser vivo", ref: "Jl 3,1",
    pregacoes: [
      { p: "Amou-os até o fim", ref: "Jo 13,1c" },
      { p: "Derramarei meu Espírito sobre todo ser vivo", ref: "Jl 3,1a" },
      { p: "O Espírito do Senhor repousa sobre mim e me enviou a curar os corações doloridos", ref: "cf. Is 61,1" },
    ],
  },
  { evento: "Cenáculo com Maria", tema: "Eles não têm mais vinho", ref: "cf. Jo 2,3b" },
  {
    evento: "Congressos Estaduais", tema: "Amamos, porque Deus nos amou primeiro", ref: "cf. 1Jo 4,19",
    nota: "Os subsídios vão aprofundar também outras moções discernidas pelo Conselho, entre elas a parábola do Bom Samaritano.",
  },
];

export default function PalavraNorteadora2027() {
  return (
    <>
      <section aria-labelledby="titulo" className="aquarela-creme relative isolate overflow-hidden">
        <FitasChama className="-right-40 -top-32 -z-10 rotate-180 opacity-60" />
        <Container className="grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1fr_auto] lg:gap-16">
          <div className="subir max-w-2xl">
            <p className="sobretitulo">RCCBRASIL · 2027</p>
            <h1 id="titulo" className="mt-4 text-monumental text-bordo">Palavra Norteadora 2027</h1>
            <p className="mt-6 text-xl leading-relaxed text-tinta-2">
              A passagem bíblica que vai conduzir os trabalhos da RCC em todo o Brasil em 2027 é{" "}
              <strong className="text-bordo">“Amamos, porque Deus nos amou primeiro”</strong> (cf. 1Jo 4,19), discernida pelo
              Conselho Nacional da RCCBRASIL.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/grupos" variant="chama">Encontre um Grupo de Oração</ButtonLink>
              <ButtonLink href="/agenda" variant="secundario">Ver a agenda</ButtonLink>
            </div>
          </div>
          <figure className="moldura-arte subir-2 justify-self-center bg-white/80 shadow-[var(--sombra-alta)]">
            <Arte2027 />
          </figure>
        </Container>
        <div className="filete-chama" aria-hidden="true" />
      </section>

      <section aria-labelledby="discernimento" className="py-16 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <div>
            <p className="sobretitulo">Como foi escolhida</p>
            <h2 id="discernimento" className="mt-3 text-[2.1rem] sm:text-[2.7rem]">Fruto de oração e discernimento</h2>
            <div className="mt-5 space-y-4 text-lg text-tinta-2">
              <p>
                O Conselho Nacional da RCCBRASIL discerniu a Palavra Norteadora na manhã de sábado, 26 de setembro de 2026,
                durante a Assembleia Ordinária em Aparecida (SP). Os conselheiros estavam reunidos desde quarta-feira, 23,
                em dias de oração, escuta e partilha.
              </p>
              <p>
                A Palavra aponta para a experiência do amor de Deus como fonte da vida fraterna: primeiro cada um é chamado
                a experimentar esse amor; depois, a torná-lo concreto na relação com os irmãos.
              </p>
            </div>
          </div>
          <aside aria-labelledby="mocoes" className="self-start rounded-[var(--radius-lg)] border border-linha bg-creme p-6 sm:p-8">
            <h3 id="mocoes" className="text-xl text-bordo">Temas que surgiram no discernimento</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {["Amor de Deus", "Cura", "Cuidado com os enfermos", "O toque", "Presença junto aos irmãos", "O olhar de Jesus", "Senhorio de Cristo"].map((m) => (
                <li key={m} className="rounded-full border border-pessego bg-papel px-3.5 py-1.5 text-tinta">{m}</li>
              ))}
            </ul>
          </aside>
        </Container>
      </section>

      <section aria-labelledby="temas" className="border-y border-linha bg-marfim-2/60 py-16 sm:py-20">
        <Container>
          <p className="sobretitulo">Encontros de 2027</p>
          <h2 id="temas" className="mt-3 text-[2.1rem] sm:text-[2.7rem]">Os temas dos encontros</h2>
          <p className="mt-3 max-w-2xl text-lg text-tinta-2">Na mesma assembleia, o Conselho Nacional definiu os temas dos principais encontros da RCCBRASIL para 2027.</p>
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {TEMAS.map((t) => (
              <article key={t.evento} className="rounded-[var(--radius-lg)] border border-linha bg-papel p-6 shadow-[var(--sombra)] sm:p-8">
                <h3 className="text-[1.5rem] text-bordo">{t.evento}</h3>
                <p className="mt-3 font-titulo text-lg italic text-tinta">“{t.tema}” <span className="not-italic text-tinta-3">({t.ref})</span></p>
                {t.pregacoes && (
                  <>
                    <h4 className="mt-6 text-sm font-bold uppercase tracking-[.12em] text-goiaba">Pregações</h4>
                    <ul className="mt-3 divide-y divide-linha border-t border-linha">
                      {t.pregacoes.map((p) => (
                        <li key={p.ref + p.p} className="py-3">
                          {p.t && <strong className="block text-tinta">{p.t}</strong>}
                          <span className="text-tinta-2">“{p.p}” ({p.ref})</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {t.nota && <p className="mt-4 text-tinta-2">{t.nota}</p>}
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section aria-labelledby="significado" className="py-16 sm:py-20">
        <Container>
          <p className="sobretitulo">A arte</p>
          <h2 id="significado" className="mt-3 text-[2.1rem] sm:text-[2.7rem]">O que a arte quer dizer</h2>
          <p className="mt-3 max-w-2xl text-lg text-tinta-2">
            A arte é fruto de pesquisa, oração e partilha. Cada elemento traduz uma parte da Palavra.
          </p>
          <ol className="mt-10 grid gap-5 sm:grid-cols-2">
            {ELEMENTOS.map((e, i) => (
              <li key={e.t} className="relative rounded-[var(--radius-lg)] border border-linha bg-papel p-6 shadow-[var(--sombra)]">
                <span aria-hidden="true" className="font-display text-[2.6rem] leading-none text-rosa">{i + 1}</span>
                <h3 className="mt-3 text-xl text-bordo">{e.t}</h3>
                <p className="mt-2 text-tinta-2">{e.d}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section aria-labelledby="cores" className="border-y border-linha bg-creme py-16 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div>
            <p className="sobretitulo">As cores</p>
            <h2 id="cores" className="mt-3 text-[2.1rem] sm:text-[2.5rem]">Amor de Cristo e fogo do Espírito</h2>
            <p className="mt-4 text-lg text-tinta-2">
              O bordô e os tons de vermelho e rosa-goiaba lembram o amor de Cristo e o Sagrado Coração de Jesus. O laranja
              das chamas lembra o fogo do Espírito Santo, a esperança e o amor que transborda.
            </p>
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {CORES.map((c) => (
              <li key={c.hex} className="overflow-hidden rounded-[var(--radius-lg)] border border-linha bg-papel">
                <span aria-hidden="true" className={`block h-20 ${c.classe}`} />
                <span className="block px-3 py-2 text-sm"><strong className="block text-tinta">{c.nome}</strong><span className="font-mono text-tinta-3">{c.hex}</span></span>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="uso" className="py-16 sm:py-20">
        <Container narrow>
          <h2 id="uso" className="text-[1.9rem]">Para quem vai usar a arte</h2>
          <ul className="mt-5 list-disc space-y-2 pl-6 text-tinta-2">
            <li>Use sempre a arte completa, com o símbolo e a escrita juntos, sem esticar nem achatar.</li>
            <li>Deixe uma margem livre em volta e não coloque textos, fotos ou outros desenhos por cima.</li>
            <li>Não reescreva a frase da arte com outra letra. No meio digital, a arte deve ter pelo menos 300 pixels de altura.</li>
            <li>Sobre fundos escuros ou coloridos, use a versão em negativo (branca), como na página inicial.</li>
          </ul>
          <p className="mt-8 rounded-[var(--radius-lg)] border border-linha bg-papel p-5 text-sm text-tinta-3">
            Fonte: <a href={FONTE} rel="noopener noreferrer external">“RCCBRASIL define Palavra Norteadora e temas para 2027”<span className="sr-only"> (site externo)</span></a>, no
            site da RCCBRASIL. Arte e orientações: Manual de Aplicação da Arte da Palavra Norteadora 2027. A RCCBRASIL anunciou que vai disponibilizar
            os arquivos da identidade visual de 2027, com a versão infantil e a sugestão de arte para os Encontros de Carnaval e
            Pentecostes, na área de downloads do seu portal. Em caso de dúvida, fale com a <Link href="/a-rcc">coordenação da RCC</Link> da Arquidiocese.
          </p>
        </Container>
      </section>
    </>
  );
}
