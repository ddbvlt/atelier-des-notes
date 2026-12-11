import { deuxComptes, isBlackKey, midiOf, parseNote, type Note } from '../lib/music';
import { INK, LINE, MUTED, ROLE } from './theme';

interface Props {
  de: string | Note;
  a: string | Note;
  /** Montre la qualité (majeure, mineure…) sous le compte des demi-tons. */
  qualite?: boolean;
}

const W = 34; // largeur d'une colonne = un demi-ton
const M = 22; // marge gauche et droite

/**
 * Figure « les deux comptes » : en haut les noms de notes (ils donnent le numéro de l'intervalle),
 * en bas les demi-tons (ils donnent la qualité). Les deux lignes partagent la même échelle :
 * une colonne par demi-ton, comme les touches du clavier.
 */
export default function DeuxComptes({ de, a, qualite = true }: Props) {
  const lo = typeof de === 'string' ? parseNote(de) : de;
  const hi = typeof a === 'string' ? parseNote(a) : a;
  const { noms, semis, info } = deuxComptes(lo, hi);
  const base = Math.min(midiOf(lo), midiOf(hi));
  const width = semis * W + 2 * M;
  const x = (col: number) => M + col * W;
  const numero = info.name.split(' ')[0];
  const article = info.number === 1 ? 'un' : 'une';
  const first = noms[0].nom;
  const last = noms[noms.length - 1].nom;
  const svgStyle = { maxWidth: `${width * 1.5}px` };

  return (
    <figure className="deux-comptes">
      <figcaption>
        De {first} à {last}
      </figcaption>

      <p className="dc-label">
        <strong>Noms de notes</strong> : {noms.map((n) => n.nom).join(', ')} → {noms.length} nom{noms.length > 1 ? 's' : ''}, {article}{' '}
        <strong>{numero}</strong>
      </p>
      <svg viewBox={`0 0 ${width} 62`} className="dc-svg" style={svgStyle} aria-hidden="true">
        <line x1={x(0)} y1={22} x2={x(semis)} y2={22} stroke={LINE} strokeWidth={3} strokeLinecap="round" />
        {noms.map((n, i) => {
          const end = i === 0 || i === noms.length - 1;
          const color = i === 0 ? ROLE[0] : i === noms.length - 1 ? ROLE[1] : ROLE[3];
          return (
            <g key={i}>
              <circle cx={x(n.col)} cy={22} r={12} fill={end ? color : '#fff'} stroke={color} strokeWidth={2} />
              <text x={x(n.col)} y={26.5} textAnchor="middle" fontSize={13} fontWeight={700} fill={end ? '#fff' : color}>
                {i + 1}
              </text>
              <text x={x(n.col)} y={54} textAnchor="middle" fontSize={12} fill={end ? INK : MUTED}>
                {n.nom}
              </text>
            </g>
          );
        })}
      </svg>

      <p className="dc-label">
        <strong>Demi-tons</strong> : {semis} demi-ton{semis > 1 ? 's' : ''}
        {qualite && info.quality && (
          <>
            {' '}→ {numero} <strong>{info.quality}</strong>
          </>
        )}
      </p>
      <svg viewBox={`0 0 ${width} 62`} className="dc-svg" style={svgStyle} aria-hidden="true">
        {Array.from({ length: semis }, (_, c) => {
          const x1 = x(c);
          const x2 = x(c + 1);
          return (
            <g key={`arc${c}`}>
              <path d={`M ${x1} 30 Q ${(x1 + x2) / 2} 8 ${x2} 30`} fill="none" stroke={MUTED} strokeWidth={1.4} />
              <text x={(x1 + x2) / 2} y={14} textAnchor="middle" fontSize={10.5} fill={MUTED}>
                {c + 1}
              </text>
            </g>
          );
        })}
        {Array.from({ length: semis + 1 }, (_, c) => {
          const black = isBlackKey(base + c);
          const end = c === 0 || c === semis;
          const color = c === 0 ? ROLE[0] : ROLE[1];
          return (
            <rect
              key={`k${c}`}
              x={x(c) - 9}
              y={32}
              width={18}
              height={26}
              rx={3}
              fill={black ? INK : '#fff'}
              stroke={end ? color : MUTED}
              strokeWidth={end ? 3 : 1}
            />
          );
        })}
      </svg>
    </figure>
  );
}
