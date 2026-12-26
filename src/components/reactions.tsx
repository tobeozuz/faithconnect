import type { SVGProps } from 'react'

type I = SVGProps<SVGSVGElement>
const base = { viewBox: '0 0 48 48', fill: 'currentColor', 'aria-hidden': true } as const
const PrayingIcon = (p: I) => <svg {...base} {...p}><path d="M22.700 5.500C16 12 13.500 21 13 29L6 36.500 13.500 44 22.700 36z" /><path d="M25.300 5.500C32 12 34.500 21 35 29L42 36.500 34.500 44 25.300 36z" /></svg>
const FireIcon = (p: I) => <svg {...base} {...p}><path d="M25 3c2 9 14 14 14 27a15 15 0 0 1-30 0c0-6 3-10 6-13 .5 4 2 6.500 5 8C19 17 20 9 25 3zM24 41a6.500 6.500 0 0 0 6.500-6.500c0-4-3.500-6-6-9.500-1 4-7 5-7 9.500A6.500 6.500 0 0 0 24 41z" fillRule="evenodd" /></svg>
const BlessedIcon = (p: I) => <svg {...base} {...p}><path d="M24 43C12 35 4 27 4 17.500 4 11 9 6 15 6c4 0 7 2 9 5 2-3 5-5 9-5 6 0 11 5 11 11.500C44 27 36 35 24 43z" /></svg>
const AmenIcon = (p: I) => <svg {...base} {...p} fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="5"><path d="M14 44V27L8 16M14 27l1-16M14 29l7-9M34 44V27l6-11M34 27L33 11M34 29l-7-9" /><path d="M24 3v5M15 4l0 0M33 4l0 0" /></svg>

export const reactions = [
  { id: 'praying', name: 'Praying', Icon: PrayingIcon, bg: 'bg-sky', when: 'For the friend whose exam is tomorrow and the one who has gone quiet.' },
  { id: 'fire', name: 'On fire', Icon: FireIcon, bg: 'bg-tomato', when: 'For the worship clip you have replayed six times.' },
  { id: 'blessed', name: 'Blessed', Icon: BlessedIcon, bg: 'bg-blush', when: 'For the post that found you on exactly the right day.' },
  { id: 'amen', name: 'Amen', Icon: AmenIcon, bg: 'bg-white', when: 'For when they said it and you simply agree.' },
] as const
export type ReactionId = (typeof reactions)[number]['id']
export const reaction = (id: ReactionId) => reactions.find(r => r.id === id)!
