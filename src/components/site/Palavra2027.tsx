/* eslint-disable @next/next/no-img-element -- arte oficial em SVG vetorial (sem otimização de raster) */
import { cx } from "@/components/ui";

/**
 * Arte da Palavra Norteadora 2027 (RCCBRASIL), copiada em vetor do manual oficial por
 * scripts/marca/extrair-arte-2027.py, sem redesenho. Regras do "Manual de Aplicação" seguidas aqui:
 *  - p. 7: símbolo e escrita sempre juntos, sem deformar (só altura definida; largura automática);
 *  - p. 11: área de proteção em volta (a moldura dá a margem; nada encosta na arte);
 *  - p. 12: no mínimo 300 px de altura em meio digital (.moldura-arte);
 *  - p. 13: colorida só sobre fundo claro aceito (creme); negativo (branco) sobre o bordô;
 *  - p. 14: nenhum elemento sobreposto e a frase nunca recomposta em outra fonte.
 */
export const ARTE_2027_ALT = "Arte da Palavra Norteadora 2027 da RCCBRASIL: “Amamos, porque Deus nos amou primeiro” (cf. 1Jo 4,19)";

export function Arte2027({ negativo, className }: { negativo?: boolean; className?: string }) {
  return (
    <img
      src={negativo ? "/marca/palavra-norteadora-2027-negativo.svg" : "/marca/palavra-norteadora-2027.svg"}
      alt={ARTE_2027_ALT} width={138} height={211} className={cx("block", className)}
    />
  );
}

/** Grafismo próprio do portal (fitas de chama), puramente decorativo e sempre fora da área da arte. */
export function FitasChama({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 400 400" className={cx("fitas-chama", className)}>
      <defs>
        <linearGradient id="fc-a" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#ff9100" /><stop offset=".55" stopColor="#f86618" /><stop offset="1" stopColor="#cf3c66" stopOpacity="0" /></linearGradient>
        <linearGradient id="fc-b" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#cf3c66" /><stop offset="1" stopColor="#ae1d46" stopOpacity="0" /></linearGradient>
      </defs>
      <path d="M400 400C330 330 300 250 330 170c20-55 10-110-40-170 90 50 125 120 110 200-10 60 0 130 0 200z" fill="url(#fc-a)" opacity=".55" />
      <path d="M400 400c-90-40-150-110-150-200 0-60 30-110 20-170 60 60 70 120 60 180-8 60 20 130 70 190z" fill="url(#fc-b)" opacity=".45" />
      <path d="M400 400c-40-60-50-120-30-180 12-38 8-75-15-115 45 40 60 85 55 135-4 50 2 105-10 160z" fill="url(#fc-a)" opacity=".35" />
    </svg>
  );
}
