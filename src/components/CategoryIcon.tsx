import type { ReactNode } from 'react';

// Small gouache studies, drawn on a shared 80-unit square. Each category
// keeps the same plant on the index, question card and profile pages.
const ink = '#485f46';
const sage = '#849467';
const lime = '#b3ba72';
const moss = '#65794c';
const clay = '#bc735c';
const honey = '#c59b45';
const plum = '#90738a';
const mist = '#67948a';

function branch(d: string, stroke = ink, width = 2.5) {
  return <path d={d} fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" />;
}

function leaf(x: number, y: number, angle: number, size: number, fill = sage, width = 1) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size * width} ${size})`}>
      <path d="M0 1C-8-3-11-16 2-28C4-22 15-9 0 1" fill={fill} />
      <path d="M0 1Q-4-10 2-28C-7-20-13-6 0 1" fill={ink} opacity=".26" />
      {branch('M0 2Q-3-9 1-20M-1-9L4-14', '#fff8d3', 1.1)}
    </g>
  );
}

function fruit(x: number, y: number, r: number, fill = moss) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 10})`}>
      <path d="M-10 0C-9-13 10-13 10 0S-11 14-10 0" fill={fill}/>
      <path d="M-10 0Q-6 9 9 3C6 14-10 12-10 0" fill={ink} opacity=".34"/>
      <path d="M1-7Q-3-10-3-13L0-11L2-14L3-11L6-12Q5-8 1-7" fill={ink}/>
      <ellipse cx="-4" cy="-3" rx="2.2" ry="3.1" fill="#fff8c4" opacity=".52"/>
    </g>
  );
}

function bloom(x: number, y: number, size: number, fill: string, petals = 6) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      {Array.from({ length: petals }, (_, n) => (
        <path key={n} transform={`rotate(${n * 360 / petals + 12})`} opacity={n % 2 ? .76 : .96}
          d="M0 2C-13-7-6-18-1-16C8-19 9-6 0 2" fill={fill} />
      ))}
      <circle r="5.4" fill={ink}/><circle r="4" cx="-1" cy="-1" fill="#e7bf67"/>
      <circle r="1.7" cx="-2" cy="-2" fill="#fbefd3"/>
    </g>
  );
}

function heart(x: number, y: number, angle: number, size: number, fill: string) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
      <path fill={fill} d="M0 0C-1-7-20-14-17-24C-16-32-3-32 0-25C8-36 21-28 16-17C13-9 5-6 0 0"/>
      <path d="M0 0Q-9-18-15-21Q-18-12 0 0" fill={ink} opacity=".27"/>
      {branch('M0 1Q-1-6 0-20M0-10L-9-21M0-13L9-22', '#fff6cc', 1)}
    </g>
  );
}

function fern(x: number, y: number, angle: number, size: number, color = moss) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
      {branch('M0 0Q-6-22 3-50', color)}
      {Array.from({ length: 4 }, (_, i) => (
        <g key={i}>
          {leaf(-2 + i * .55, -6-i*10, -57, .77-i*.095, i % 2 ? color : sage, .56)}
          {leaf(-2 + i * .55, -9-i*10, 50, .77-i*.095, i % 2 ? lime : color, .61)}
        </g>
      ))}
      {leaf(2,-43,12,.55, color,.8)}
    </g>
  );
}

function study(id: string): ReactNode {
  switch (id) {
    case 'caregiving': return <>
      {branch('M37 72C25 54 54 41 38 20M39 54Q46 39 62 40M41 39Q29 39 18 27')}
      {leaf(36,64,-60,1.12,moss)}{leaf(36,65,59,1.2,sage)}
      {leaf(42,35,29,.93,lime)}{fruit(18,24,8,sage)}{fruit(37,17,10,moss)}{fruit(63,35,7,honey)}
    </>;
    case 'emotional-intimacy': return <>
      {branch('M39 72Q55 43 30 35M41 66Q29 55 55 45')}
      {heart(32,42,-18,1.08,clay)}{heart(49,51,22,.91,'#d49c8a')}
      {leaf(40,67,-66,.96,sage)}{leaf(43,66,55,.86,moss)}
    </>;
    case 'physical-intimacy': return <>
      {branch('M26 71C68 53 10 36 38 11',moss,5)}
      {branch('M52 70C8 51 70 29 44 12',mist,5)}
      {leaf(38,43,-51,1.17,mist)}{leaf(42,36,61,1,moss)}
      {leaf(48,65,49,.95,sage)}{leaf(32,64,-47,.86,lime)}{fruit(38,14,7,mist)}
    </>;
    case 'sexual': return <>
      {branch('M38 69Q39 62 41 44')}
      <path d="M42 51Q16 46 25 19Q30 28 39 29Q43 17 40 5C72 29 58 48 42 51" fill={clay}/>
      <path d="M41 49Q31 39 40 31Q50 25 49 15Q59 36 41 49" fill="#e5af64"/>
      {leaf(40,63,-55,1.32,sage,.82)}{leaf(39,67,49,1.22,moss,.75)}
    </>;
    case 'romantic': return <>
      {branch('M38 73Q48 51 31 27M40 54Q42 38 61 39')}
      {leaf(41,62,-66,.98,moss)}{leaf(40,70,60,1.04,sage)}
      {bloom(30,25,1.23,'#bd756f',5)}{bloom(60,38,.72,'#d99986',5)}
    </>;
    case 'power-exchange': return <>
      {branch('M33 72C57 49 10 42 31 16M43 72C15 47 71 46 53 18')}
      {leaf(40,54,66,1.13,plum)}{leaf(35,51,-53,1.2,moss)}
      {leaf(28,34,-43,.78,lime)}{leaf(55,37,39,.78,sage)}
      {fruit(30,18,9,plum)}{fruit(52,20,9,ink)}
    </>;
    case 'domestic': return <>
      {branch('M38 68Q39 41 42 19M35 56Q24 36 18 34M43 51L54 42')}
      <path d="M7 43C9 59 23 65 41 68Q69 64 74 44Q42 58 7 43" fill="#af9259"/>
      {branch('M9 48Q44 68 71 44M13 55Q37 43 68 56',moss,2)}
      {leaf(41,44,48,1.2,sage)}{leaf(39,40,-45,1,moss)}{fruit(42,16,8,honey)}{fruit(19,34,6,honey)}
    </>;
    case 'communication-frequency': return <>
      {fern(21,72,26,1.1,mist)}{fern(23,69,-11,.63,ink)}
      {fruit(61,20,5,mist)}{fruit(66,36,4,sage)}{fruit(61,49,3,lime)}
    </>;
    case 'emotional-support': return <>
      {heart(40,45,0,1.08,'#b88774')}
      {leaf(39,60,-47,1.46,sage,.8)}{leaf(40,61,48,1.44,moss,.85)}
      {branch('M35 71C47 50 60 67 68 38M44 70C30 48 18 65 11 39')}
    </>;
    case 'creative': return <>
      {branch('M33 70Q43 37 31 26M40 56L59 33M37 66L18 43')}
      {bloom(30,23,1,honey,8)}{bloom(58,32,.74,clay,5)}{bloom(17,43,.59,plum,5)}
      {leaf(36,67,61,.95,sage)}{leaf(37,58,-24,.68,moss)}
    </>;
    case 'time-together': return <>
      {branch('M38 71Q35 42 42 26')}
      {leaf(38,66,-63,1.02,sage)}{leaf(36,62,50,1.14,moss)}
      {bloom(41,29,1.44,'#d3a444',12)}
    </>;
    case 'communication-methods': return <>
      {fern(38,71,28,1.03)}{fern(42,70,-27,1.08,mist)}
      {fruit(39,22,6,honey)}
    </>;
    case 'co-caregivers': return <>
      {branch('M40 72Q30 48 23 30M40 71Q42 45 60 30M40 71L38 42')}
      {heart(25,37,-28,.73,sage)}{heart(54,41,25,.77,moss)}
      {leaf(38,48,0,.81,lime)}{leaf(38,68,-64,.95,moss)}{leaf(39,70,59,1,sage)}
    </>;
    case 'things-to-discuss': return <>
      {branch('M23 72Q54 50 43 17M39 56Q29 48 23 31M29 66Q57 65 63 43')}
      {leaf(44,40,50,1,sage)}{leaf(29,51,-50,.72,lime)}
      {fruit(22,30,9,plum)}{fruit(43,17,8,plum)}{fruit(63,42,7,moss)}
    </>;
    case 'partnership': return <>
      {fern(51,73,-33,1.1,ink)}{fern(28,71,34,1.12,sage)}
    </>;
    case 'marginalization': return <>
      {branch('M38 70Q45 44 19 32M40 69Q45 40 61 31M40 70L38 16')}
      {bloom(39,18,.75,honey,6)}{bloom(18,34,.75,mist)}{bloom(61,32,.79,plum)}
      {leaf(38,65,-66,.9,moss)}{leaf(40,69,59,1,sage)}
    </>;
    case 'religious-spiritual': return <>
      <path d="M52 10A30 30 0 1 0 69 51Q12 60 52 10" fill="#cca85b"/>
      {fern(35,70,27,.93,plum)}{fruit(56,18,4,honey)}
    </>;
    case 'companionship': return <>
      {branch('M32 68Q43 36 22 26M45 70Q38 48 56 32')}
      {bloom(23,26,.99,'#b1877d',7)}{bloom(56,34,.88,'#ceaa65',7)}
      {leaf(32,63,-57,.89,sage)}{leaf(45,65,54,.92,moss)}
    </>;
    case 'collaborative': return <>
      {fern(31,67,-16,.9,mist)}{fern(43,70,27,.96,lime)}{fern(39,72,0,1.12,moss)}
    </>;
    case 'pda': return <>
      {branch('M43 73C44 45 27 60 31 28')}
      {heart(33,42,-7,1.17,clay)}{bloom(56,31,.8,honey)}
      {leaf(41,65,52,1.12,lime)}{leaf(41,66,-59,.9,moss)}
    </>;
    case 'future-plans': return <>
      {branch('M32 70Q49 48 39 23')}
      {leaf(37,61,-54,1.14,moss)}{leaf(41,53,48,1.16,sage)}
      {leaf(42,36,-37,.91,lime)}{leaf(40,31,28,.94,moss)}
      {fruit(17,25,4,honey)}{fruit(63,13,3,honey)}
    </>;
    case 'power-hierarchy': return <>
      {branch('M40 72L40 20')}
      {[0,1,2].map(i=><g key={i}>
        {leaf(40,65-i*16,-56,1.21-i*.24,i===2?lime:moss)}
        {leaf(40,65-i*16,56,1.21-i*.24,sage)}
      </g>)}
      {fruit(40,14,7,plum)}
    </>;
    case 'professional-work': return <>
      {fern(28,71,-20,.77,honey)}{fern(33,72,8,1.16,honey)}{fern(41,72,33,.86,moss)}
    </>;
    case 'legal': return <>
      {branch('M41 71V21M13 29Q38 18 67 29M13 29L18 46M67 29L62 46')}
      {leaf(40,31,0,.9,sage)}{fruit(18,47,9,mist)}{fruit(62,47,9,mist)}
      {leaf(40,70,-72,.75,moss)}{leaf(41,70,66,.75,moss)}
    </>;
    case 'labels-terms': return <>
      {branch('M28 70Q54 31 34 13M40 43L62 24')}
      {leaf(39,43,-49,1.22,mist)}{leaf(33,62,-62,.88,sage)}
      {leaf(35,57,62,1.27,moss)}{fruit(35,15,8,honey)}{fruit(61,24,7,moss)}
    </>;
    case 'technology': return <>
      {branch('M40 70L40 19M40 50L15 34V22M40 59L62 42V30',mist)}
      {fruit(15,23,7,mist)}{fruit(40,16,9,ink)}{fruit(62,28,8,sage)}
      {leaf(38,65,-68,.9,moss)}{leaf(40,69,55,.83,mist)}
    </>;
    case 'exclusivity': return <>
      {branch('M42 70L41 34')}
      {leaf(40,59,-23,1.29,sage)}{leaf(40,60,24,1.29,moss)}
      {leaf(40,68,-47,1.34,moss,.7)}{leaf(40,68,47,1.34,lime,.7)}{fruit(40,19,10,plum)}
    </>;
    case 'financial': return <>
      {branch('M41 70Q27 39 38 20M35 56L17 42M35 44L60 30')}
      {fruit(39,21,12,honey)}{fruit(18,39,10,'#d6b363')}{fruit(60,32,10,honey)}
      {leaf(40,67,50,1.1,moss)}{leaf(40,69,-69,.85,sage)}
    </>;
    default: return fern(22,70,30,1.1);
  }
}

export function CategoryIcon({ id, className = '' }: { id: string; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 80 80" className={`plant-study ${className}`}>
      <g className="ink-edge">{study(id)}</g>
    </svg>
  );
}
