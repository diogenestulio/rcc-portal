import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, Container } from "@/components/ui";
import { Arte2027, FitasChama } from "@/components/site/Palavra2027";

export const metadata: Metadata = {
  title: "Palavra Norteadora 2027",
  description: "“Amamos, porque Deus nos amou primeiro” (cf. 1Jo 4,19): a Palavra Norteadora da RCC do Brasil para 2027 e o significado da arte.",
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
              O Conselho Nacional da RCCBRASIL discerniu, para o ano de 2027, a passagem bíblica que vai conduzir os
              trabalhos do Movimento em todo o país: <strong className="text-bordo">“Amamos, porque Deus nos amou primeiro”</strong> (cf. 1Jo 4,19).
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
            Arte e orientações: Manual de Aplicação da Arte da Palavra Norteadora 2027, da RCCBRASIL. Os arquivos oficiais e a
            versão infantil são distribuídos pela RCCBRASIL. Peça os arquivos à <Link href="/a-rcc">coordenação da RCC</Link> da Arquidiocese.
          </p>
        </Container>
      </section>
    </>
  );
}
