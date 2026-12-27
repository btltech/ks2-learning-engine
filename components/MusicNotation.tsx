import React from 'react';

/** Outlines of the treble clef and the crotchet rest from Noto Music (SIL Open Font License 1.1). */
const CLEF = 'M314 801Q300 854 291 906Q282 958 282 1012Q282 1059 288 1100Q295 1142 307 1177Q320 1217 341 1252Q362 1288 386 1311Q409 1334 427 1334Q451 1334 493 1249Q514 1206 524 1156Q534 1106 534 1049Q534 978 515 908Q496 837 460 775Q423 713 372 666L407 498Q422 500 432 501Q442 502 447 502Q508 502 556 468Q604 433 632 377Q661 321 661 254Q661 177 622 116Q582 54 503 25Q508 8 532 -117Q538 -147 541 -164Q544 -182 545 -195Q546 -208 546 -225Q546 -275 522 -314Q497 -354 456 -376Q414 -398 363 -398Q311 -398 271 -378Q231 -359 208 -324Q185 -290 185 -245Q185 -197 212 -165Q238 -133 287 -133Q329 -133 356 -164Q382 -194 382 -236Q382 -272 357 -299Q332 -326 292 -326H282Q308 -365 364 -365Q433 -365 472 -320Q511 -275 511 -205Q511 -188 507 -160Q503 -131 493 -91Q483 -51 478 -25Q472 1 470 12Q436 2 390 2Q304 2 222 52Q142 102 96 184Q50 266 50 361Q50 451 91 530Q132 609 192 675Q253 741 314 801ZM341 826Q364 838 390 870Q416 903 440 945Q464 987 479 1030Q494 1072 494 1106Q494 1142 483 1163Q472 1184 445 1184Q421 1184 398 1162Q376 1140 358 1104Q341 1067 331 1022Q321 977 321 930Q321 898 328 872Q334 846 341 826ZM495 55Q593 97 593 227Q593 270 571 306Q549 341 512 362Q475 383 429 383ZM398 379Q371 373 347 354Q323 334 308 306Q294 279 294 248Q294 223 307 196Q320 170 339 154Q352 142 365 136Q380 129 380 123Q380 120 370 117Q332 126 302 151Q271 176 254 212Q236 247 236 287Q236 330 254 370Q271 410 302 442Q334 474 374 490L345 641Q229 547 174 456Q120 366 120 277Q120 212 154 156Q188 100 247 66Q306 31 380 31Q400 31 420 35Q441 39 464 45Z';
const REST = 'M147 878 307 683Q257 624 230 581Q203 538 203 494Q203 457 227 416Q251 376 303 314L287 292Q243 320 205 320Q177 320 163 302Q149 283 149 257Q149 225 162 196Q176 168 199 142L186 123Q117 173 84 214Q51 255 51 303Q51 346 78 366Q105 386 143 386Q173 386 221 363V365L67 570Q168 659 168 736Q168 797 104 878Z';

type NoteKind = 'semibreve' | 'minim' | 'crotchet' | 'quavers' | 'rest';

/** One note with its head centred on (x, y). Stems point up. */
const Note: React.FC<{ kind: NoteKind; x: number; y: number }> = ({ kind, x, y }) => {
  if (kind === 'rest') return <path d={REST} fill="currentColor" transform={`translate(${x - 11} ${y + 12}) scale(0.064 -0.064)`} />;
  const head = (at: number, open: boolean) => (
    <ellipse cx={at} cy={y} rx={kind === 'semibreve' ? 11 : 9} ry={6.5} fill={open ? 'none' : 'currentColor'} stroke="currentColor" strokeWidth={open ? 3 : 1}
      transform={kind === 'semibreve' ? undefined : `rotate(-20 ${at} ${y})`} />
  );
  if (kind === 'quavers') {
    return (
      <g>
        {head(x - 14, false)}{head(x + 14, false)}
        <path d={`M${x - 6} ${y - 2}V${y - 48}H${x + 22}V${y - 2}`} fill="none" stroke="currentColor" strokeWidth={2.5} />
        <path d={`M${x - 7} ${y - 46}H${x + 23}`} stroke="currentColor" strokeWidth={7} />
      </g>
    );
  }
  return (
    <g>
      {head(x, kind !== 'crotchet')}
      {kind !== 'semibreve' && <path d={`M${x + 8.5} ${y - 2}V${y - 48}`} stroke="currentColor" strokeWidth={2.5} />}
    </g>
  );
};

const LENGTHS: { kind: NoteKind; name: string; beats: string }[] = [
  { kind: 'semibreve', name: 'Semibreve', beats: '4 beats' },
  { kind: 'minim', name: 'Minim', beats: '2 beats' },
  { kind: 'crotchet', name: 'Crotchet', beats: '1 beat' },
  { kind: 'quavers', name: 'Two quavers', beats: '1 beat (½ each)' },
  { kind: 'rest', name: 'Crotchet rest', beats: '1 beat of silence' },
];

const NoteLengths: React.FC = () => (
  <div>
    <h3>How long each note lasts</h3>
    <ul className="sunny-note-lengths">
      {LENGTHS.map(({ kind, name, beats }) => (
        <li key={kind}>
          <svg viewBox="0 0 80 80" width="80" height="80" aria-hidden="true" focusable="false"><Note kind={kind} x={40} y={kind === 'semibreve' ? 40 : 60} /></svg>
          <strong>{name}</strong>
          <span>{beats}</span>
        </li>
      ))}
    </ul>
  </div>
);

const RHYTHM: { kind: NoteKind; x: number; count: string }[] = [
  { kind: 'crotchet', x: 50, count: '1' },
  { kind: 'quavers', x: 120, count: '2' },
  { kind: 'minim', x: 190, count: '3' },
];

const Rhythm: React.FC = () => (
  <div>
    <h3>A bar of four beats</h3>
    <svg className="sunny-notation-picture" viewBox="0 0 320 120" role="img" aria-label="A rhythm with four beats: a crotchet on beat 1, two quavers on beat 2, and a minim that lasts for beats 3 and 4.">
      <path d="M12 70H304M12 45V95M298 45V95M304 45V95" stroke="currentColor" strokeWidth={2} />
      {RHYTHM.map(({ kind, x, count }) => (
        <g key={count}><Note kind={kind} x={x} y={70} /><text x={kind === 'quavers' ? x - 14 : x} y={114}>{count}</text></g>
      ))}
      <text x={260} y={114}>4</text>
    </svg>
    <p>Count 1, 2, 3, 4. Clap once on 1, twice on 2 and once on 3. Hold the last clap until the end of 4.</p>
  </div>
);

const NOTES = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C'];
const BOTTOM_LINE = 110;
const STEP = 8; // half the gap between two lines

const Stave: React.FC = () => (
  <div>
    <h3>Notes on the stave</h3>
    <svg className="sunny-notation-picture" viewBox="0 0 400 160" role="img" aria-label="A treble clef and eight notes climbing the stave: C, D, E, F, G, A, B and C. C is on a short line below the stave. Each note is one step higher.">
      {[0, 1, 2, 3, 4].map((line) => <path key={line} d={`M8 ${BOTTOM_LINE - line * STEP * 2}H392`} stroke="currentColor" strokeWidth={1.5} />)}
      <path d={CLEF} fill="currentColor" transform={`translate(12 ${BOTTOM_LINE}) scale(0.064 -0.064)`} />
      {NOTES.map((name, index) => {
        const x = 84 + index * 41;
        const y = BOTTOM_LINE - (index - 2) * STEP;
        return (
          <g key={x}>
            {index === 0 && <path d={`M${x - 16} ${y}H${x + 16}`} stroke="currentColor" strokeWidth={1.5} />}
            <ellipse cx={x} cy={y} rx={9} ry={6.5} fill="currentColor" transform={`rotate(-20 ${x} ${y})`} />
            <path d={index < 6 ? `M${x + 8.5} ${y - 2}v-44` : `M${x - 8.5} ${y + 2}v44`} stroke="currentColor" strokeWidth={2.5} />
            <text x={x} y={154}>{name}</text>
          </g>
        );
      })}
    </svg>
    <p>Each step up the stave is the next letter and a higher sound. After G, the letters start again at A.</p>
  </div>
);

const PICTURES: Record<string, readonly React.FC[]> = {
  'Pulse, rhythm and pitch': [NoteLengths, Rhythm],
  'Notation basics': [NoteLengths, Rhythm, Stave],
  'Melody and harmony': [Stave],
  'Composing with intent': [NoteLengths, Stave],
};

/** Written music to look at, in the lessons that use it. */
const MusicNotation: React.FC<{ topic: string }> = ({ topic }) => {
  const pictures = PICTURES[topic];
  if (!pictures) return null;
  return (
    <section className="sunny-lesson-block sunny-notation" data-kind="content" aria-labelledby="music-notation">
      <h2 id="music-notation">See the notes</h2>
      {pictures.map((Picture, index) => <Picture key={index} />)}
    </section>
  );
};

export default MusicNotation;
