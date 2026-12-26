import { useId } from 'react'

/* Illustrated people, drawn in code. Light comes from the upper left. */

type Hair = 'afro' | 'braids' | 'wrap' | 'fade' | 'locs' | 'puffs'
type Pose = 'pray' | 'raise' | 'read' | 'phone' | 'guitar' | 'mic'
type Back = 'sun' | 'rays' | 'waves' | 'dots' | 'arcs' | 'steps'
export type PersonProps = {
  skin: [base: string, shade: string]; hair: Hair; top: [string, string]; pose: Pose
  bg: string; back: Back; mark: string; wrap?: [string, string]; closed?: boolean; beard?: boolean; glasses?: boolean; headphones?: boolean; label: string
}
const H = '#1b1210'

function Backdrop({ kind, c }: { kind: Back; c: string }) {
  if (kind === 'sun') return <circle cx="150" cy="190" r="138" fill={c} />
  if (kind === 'rays') return <g fill={c}>{Array.from({ length: 12 }, (_, i) => <path key={i} d="M150 190L104 -690H196Z" transform={`rotate(${i * 30 + 15} 150 190)`} />)}</g>
  if (kind === 'waves') return <g fill="none" stroke={c} strokeWidth="20">{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M-420 ${i * 52 + 12}q47.500 -38 95 0${"t95 0".repeat(11)}`} />)}</g>
  if (kind === 'dots') return <g fill={c}>{Array.from({ length: 180 }, (_, i) => <circle key={i} cx={(i % 20) * 50 - 350 + (Math.floor(i / 20) % 2 ? 25 : 0)} cy={Math.floor(i / 20) * 50 + 18} r="11" />)}</g>
  if (kind === 'arcs') return <g fill="none" stroke={c} strokeWidth="22">{[70, 118, 166, 214, 262, 310, 358, 406, 454].map(r => <circle key={r} cx="150" cy="180" r={r} />)}</g>
  return <g fill={c}>{Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${i * 60 - 260} ${650 - i * 54}h60.500v900h-60.500z`} />)}</g>
}

const cap = { strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' }

function HairBack({ hair }: { hair: Hair }) {
  if (hair === 'afro') return <g fill={H}><circle cx="150" cy="128" r="76" />{Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (.92 + i * .097); return <circle key={i} cx={150 + Math.cos(a) * 70} cy={134 + Math.sin(a) * 72} r="19" /> })}</g>
  if (hair === 'puffs') return <g fill={H}><circle cx="92" cy="94" r="40" /><circle cx="208" cy="94" r="40" /></g>
  if (hair === 'braids') return <g>{[-1, 1].map(d => [0, 1, 2, 3].map(i => { const x = 150 + d * (44 + i * 8), e = 150 + d * (48 + i * 14); return <g key={`${d}${i}`}><path d={`M${x} 140C${x + d * 14} 210 ${e} 260 ${e} ${340 - i * 14}`} stroke={i % 2 ? '#33211c' : H} strokeWidth="13" {...cap} /><circle cx={e} cy={342 - i * 14} r="8" fill="#ffd534" /></g> }))}</g>
  if (hair === 'locs') return <g>{[-1, 1].map(d => [0, 1, 2].map(i => <path key={`${d}${i}`} d={`M${150 + d * (36 + i * 8)} 124C${150 + d * (62 + i * 7)} 150 ${150 + d * (58 + i * 6)} 190 ${150 + d * (56 + i * 9)} ${236 - i * 16}`} stroke={i % 2 ? '#3a2620' : H} strokeWidth="14" {...cap} />))}</g>
  return null
}
function HairFront({ hair, wrap }: { hair: Hair; wrap: [string, string] }) {
  if (hair === 'wrap') return (
    <g>
      <path d="M150 74C120 20 74 22 78 52C80 74 116 86 150 86C184 86 224 70 222 44C220 18 176 26 150 74Z" fill={wrap[0]} />
      <path d="M150 80C176 60 206 58 222 44C226 70 184 86 150 86Z" fill={wrap[1]} />
      <path d="M99 156C82 98 110 66 150 66C194 66 220 98 201 156C186 128 114 128 99 156Z" fill={wrap[0]} />
      <path d="M201 156C212 104 194 74 160 67C184 92 184 114 178 134C188 139 196 146 201 156Z" fill={wrap[1]} />
      <path d="M108 118C128 98 162 92 190 100M112 96C130 82 152 78 172 82" stroke={wrap[1]} strokeWidth="6" {...cap} />
      <circle cx="150" cy="74" r="13" fill={wrap[1]} />
    </g>
  )
  if (hair === 'fade') return <g><path d="M104 160C98 126 106 116 112 112C104 84 126 70 152 72C184 66 204 88 190 112C196 118 202 128 196 160C192 138 184 130 150 130C116 130 108 138 104 160Z" fill={H} /><path d="M122 96C134 84 154 82 170 86" stroke="#46302a" strokeWidth="6" {...cap} /></g>
  if (hair === 'locs') return <g><path d="M102 160C94 108 124 92 150 92C178 92 206 108 198 160C186 128 172 124 150 126C128 124 114 128 102 160Z" fill={H} /><circle cx="150" cy="76" r="30" fill={H} />{[-14, 0, 14].map(x => <path key={x} d={`M${150 + x} 54q${x / 2} 20 ${x / 3} 42`} stroke="#46302a" strokeWidth="5" {...cap} />)}</g>
  return <g><path d="M103 160C98 108 124 96 150 96C178 96 202 108 197 160C188 132 172 124 150 124C128 124 112 132 103 160Z" fill={H} />{hair === 'braids' && [-22, -8, 8, 22].map(x => <path key={x} d={`M${150 + x * .5} 99L${150 + x * 1.5} 126`} stroke="#4a332b" strokeWidth="4" {...cap} />)}</g>
}

function Hand({ x, y, r, c, d = 1 }: { x: number; y: number; r: number; c: string; d?: number }) {
  return <g transform={`translate(${x} ${y}) rotate(${r}) scale(${d} 1)`}><rect x="-14" y="-18" width="28" height="34" rx="12" fill={c} />{[-10, -3.5, 3.5, 10].map((f, i) => <path key={f} d={`M${f} -12L${f * 1.5} ${[-34, -40, -39, -31][i]}`} stroke={c} strokeWidth="7.5" {...cap} />)}<path d="M12 4L24 -10" stroke={c} strokeWidth="8" {...cap} /></g>
}

function PoseArt({ pose, skin, top }: { pose: Pose; skin: [string, string]; top: [string, string] }) {
  const [s, sh] = skin
  if (pose === 'pray') return (
    <g>
      <path d="M44 452L122 362" stroke={top[1]} strokeWidth="50" {...cap} /><path d="M256 452L178 362" stroke={top[1]} strokeWidth="50" {...cap} />
      <path d="M118 366L134 346" stroke={sh} strokeWidth="30" {...cap} /><path d="M182 366L166 346" stroke={sh} strokeWidth="30" {...cap} />
      <path d="M150 256C134 276 126 312 128 356Q139 370 150 366Z" fill={s} /><path d="M150 256C166 276 174 312 172 356Q161 370 150 366Z" fill={sh} />
      <path d="M150 262V362" stroke={H} strokeOpacity=".35" strokeWidth="3" />
    </g>
  )
  if (pose === 'raise') return (
    <g>
      {[-1, 1].map(d => <g key={d} transform={d > 0 ? 'translate(300 0) scale(-1 1)' : undefined}>
        <path d="M84 326C52 310 34 276 36 232" stroke={d > 0 ? top[1] : top[0]} strokeWidth="46" {...cap} />
        <path d="M37 220L48 118" stroke={d > 0 ? sh : s} strokeWidth="27" {...cap} /><Hand x={50} y={96} r={6} c={d > 0 ? sh : s} />
      </g>)}
    </g>
  )
  if (pose === 'read') return (
    <g>
      <path d="M40 452L70 392" stroke={top[1]} strokeWidth="46" {...cap} /><path d="M260 452L230 392" stroke={top[1]} strokeWidth="46" {...cap} />
      <path d="M150 336C122 316 88 312 54 320V420C90 412 124 418 150 436Z" fill="#8e1f2f" /><path d="M150 336C178 316 212 312 246 320V420C210 412 176 418 150 436Z" fill="#6f1525" />
      <path d="M150 330C124 312 92 308 62 314V408C92 402 124 408 150 424Z" fill="#fff" /><path d="M150 330C176 312 208 308 238 314V408C208 402 176 408 150 424Z" fill="#e3ecf8" />
      <path d="M78 334q30 -4 56 10M78 352q30 -4 56 10M78 370q30 -4 56 10M222 334q-30 -4 -56 10M222 352q-30 -4 -56 10M222 370q-30 -4 -56 10" stroke="#9fb0cf" strokeWidth="5" {...cap} />
      <path d="M54 402q4 -26 24 -22" stroke={s} strokeWidth="19" {...cap} /><path d="M246 402q-4 -26 -24 -22" stroke={sh} strokeWidth="19" {...cap} />
    </g>
  )
  if (pose === 'phone') return (
    <g>
      <path d="M262 452L226 388" stroke={top[1]} strokeWidth="48" {...cap} /><path d="M222 380L212 352" stroke={sh} strokeWidth="30" {...cap} />
      <g transform="rotate(-12 196 318)"><rect x="162" y="258" width="66" height="122" rx="12" fill="#0e1b3d" /><rect x="168" y="266" width="54" height="106" rx="7" fill="#a6dcff" /><circle cx="195" cy="302" r="17" fill="#ffd534" /><path d="M178 336h34M178 350h22" stroke="#0e1b3d" strokeWidth="6" {...cap} /></g>
      {[0, 1, 2, 3].map(i => <path key={i} d={`M${230 - i * 2} ${330 + i * 14}l-14 3`} stroke={s} strokeWidth="13" {...cap} />)}
    </g>
  )
  if (pose === 'guitar') return (
    <g>
      <g transform="rotate(-32 130 390)"><rect x="150" y="379" width="190" height="21" rx="4" fill="#6b3a1f" /><rect x="326" y="372" width="40" height="35" rx="7" fill="#3a2015" /><path d="M36 390C36 340 84 330 106 350C124 338 166 344 166 390C166 436 124 442 106 430C84 450 36 440 36 390Z" fill="#e9a04a" /><path d="M36 390C36 440 84 450 106 430C124 442 166 436 166 390C150 420 60 424 36 390Z" fill="#c67c2d" /><circle cx="118" cy="390" r="20" fill="#3a2015" /><rect x="60" y="378" width="9" height="24" rx="3" fill="#3a2015" /><path d="M64 385H330M64 390H330M64 395H330" stroke="#fff" strokeOpacity=".75" strokeWidth="1.6" /></g>
      <path d="M52 330C30 366 40 410 88 420" stroke={top[0]} strokeWidth="42" {...cap} /><path d="M84 418L116 408" stroke={s} strokeWidth="26" {...cap} /><path d="M116 408l18 -10M118 414l20 -4" stroke={s} strokeWidth="10" {...cap} />
      <path d="M252 340C276 350 270 322 246 308" stroke={top[1]} strokeWidth="34" {...cap} />{[0, 1, 2].map(i => <path key={i} d={`M${232 + i * 9} ${318 - i * 6}l-7 -17`} stroke={sh} strokeWidth="10" {...cap} />)}
    </g>
  )
  return (
    <g>
      <path d="M262 440C274 392 262 352 236 326" stroke={top[1]} strokeWidth="46" {...cap} />
      <path d="M214 300L178 232" stroke="#0e1b3d" strokeWidth="15" {...cap} /><circle cx="172" cy="222" r="17" fill="#8fa0bf" /><path d="M160 216q10 -10 22 -6" stroke="#dfe8f7" strokeWidth="5" {...cap} />
      <path d="M236 330L210 292" stroke={sh} strokeWidth="29" {...cap} />{[0, 1, 2].map(i => <path key={i} d={`M${206 - i * 6} ${298 - i * 12}l18 -9`} stroke={s} strokeWidth="13" {...cap} />)}
    </g>
  )
}

/** `wide` shows the whole person in a landscape frame. */
export function Person(p: PersonProps & { className?: string; wide?: boolean; face?: boolean }) {
  const [s, sh] = p.skin
  const id = useId()
  return (
    <svg viewBox={p.face ? '58 50 184 184' : p.wide ? '-300 14 900 426' : '0 0 300 440'} preserveAspectRatio="xMidYMax slice" role="img" aria-label={p.label} className={p.className ?? 'block size-full'} style={{ background: p.bg }}>
      <Backdrop kind={p.back} c={p.mark} />
      <g className="rise">
        <HairBack hair={p.hair} />
        <path d="M40 470C36 330 74 292 126 272H174C226 292 264 330 260 470Z" fill={p.top[0]} />
        <path d="M174 272C226 292 264 330 260 470H190C206 390 204 320 174 272Z" fill={p.top[1]} />
        <path d="M124 214H176V272Q150 304 124 272Z" fill={sh} />
        <circle cx="103" cy="176" r="11" fill={s} /><circle cx="197" cy="176" r="11" fill={sh} />
        <clipPath id={id}><path d="M105 152C105 108 195 108 195 152V184C195 218 172 236 150 236C128 236 105 218 105 184Z" /></clipPath>
        <g clipPath={`url(#${id})`}><rect x="100" y="100" width="100" height="140" fill={s} /><path d="M200 100V240H146C176 226 184 196 180 160C178 136 176 120 164 100Z" fill={sh} opacity=".75" />
          {p.beard && <path d="M100 178C112 200 128 200 136 196C146 190 154 190 164 196C172 200 188 200 200 178V240H100Z" fill={H} />}</g>
        {p.closed ? <path d="M119 172q10 9 20 0M161 172q10 9 20 0" stroke={H} strokeWidth="5" {...cap} /> : <g fill={H}><circle cx="129" cy="172" r="5.5" /><circle cx="171" cy="172" r="5.5" /></g>}
        <path d="M117 156q11 -9 23 -3M160 153q12 -6 23 3" stroke={H} strokeWidth="5" {...cap} />
        <path d="M149 172q-9 17 3 19" stroke={H} strokeOpacity=".4" strokeWidth="4" {...cap} />
        <path d="M133 206Q150 203 167 206Q163 223 150 223Q137 223 133 206Z" fill="#fff" />
        {p.glasses && <g fill="none" stroke="#ffd534" strokeWidth="5"><circle cx="129" cy="173" r="17" /><circle cx="171" cy="173" r="17" /><path d="M146 171h8" /></g>}
        <HairFront hair={p.hair} wrap={p.wrap ?? ['#ffd534', '#e5a800']} />
        {p.headphones && <g><path d="M98 170C92 60 208 60 202 170" stroke="#fff" strokeWidth="13" {...cap} /><rect x="84" y="150" width="25" height="50" rx="12" fill="#ff5233" /><rect x="191" y="150" width="25" height="50" rx="12" fill="#c9341a" /></g>}
        <PoseArt pose={p.pose} skin={p.skin} top={p.top} />
      </g>
    </svg>
  )
}

export const cast: Record<string, PersonProps> = {
  pray: { skin: ['#8a5233', '#6c3c23'], hair: 'wrap', wrap: ['#ffd534', '#eeb000'], top: ['#ffffff', '#d5e2f3'], pose: 'pray', closed: true, bg: '#ff5233', back: 'sun', mark: '#ff7a5c', label: 'A young woman in a yellow headwrap praying with her eyes closed' },
  music: { skin: ['#5e3522', '#472515'], hair: 'fade', headphones: true, top: ['#0e1b3d', '#091129'], pose: 'phone', bg: '#ffd534', back: 'waves', mark: '#ffe272', label: 'A young man in headphones looking at his phone' },
  raise: { skin: ['#74432a', '#5a301b'], hair: 'afro', top: ['#ffc2d4', '#f391ae'], pose: 'raise', closed: true, bg: '#1c3a9e', back: 'rays', mark: '#2a4cbd', label: 'A young woman with an afro lifting both hands in worship' },
  read: { skin: ['#a86d47', '#8a5433'], hair: 'locs', beard: true, glasses: true, top: ['#ff5233', '#d53a1d'], pose: 'read', bg: '#ffc2d4', back: 'dots', mark: '#ffaac2', label: 'A young man with locs and glasses reading a Bible' },
  guitar: { skin: ['#66391f', '#4d2914'], hair: 'braids', top: ['#1c3a9e', '#142b78'], pose: 'guitar', bg: '#fff3c2', back: 'arcs', mark: '#ffe48a', label: 'A young woman with beaded braids playing guitar' },
  mic: { skin: ['#4f2c1b', '#3a1e11'], hair: 'puffs', top: ['#ffd534', '#eeb000'], pose: 'mic', bg: '#0e1b3d', back: 'steps', mark: '#1a2c5f', label: 'A young woman with two hair puffs speaking into a microphone' },
}
export type CastName = keyof typeof cast
