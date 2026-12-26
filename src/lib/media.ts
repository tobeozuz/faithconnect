/**
 * Videos in Music and movies. Each was checked on 26 Dec 2026: it exists, it can
 * be embedded, and it is on the channel named. To add one, copy the id from a
 * YouTube link (the part after v=) and open the link first to be sure.
 */
export type Video = { id: string; title: string; by: string }
export const media: { group: string; tab: 'music' | 'movies'; items: Video[] }[] = [
  { tab: 'music', group: 'Worship', items: [
    { id: 'QM8jQHE5AAk', title: 'Way Maker (live)', by: 'Sinach' },
    { id: 'n0FBb6hnwTo', title: 'Goodness of God (live)', by: 'Jenn Johnson, Bethel Music' },
    { id: 'mC-zw0zCCtg', title: 'Jireh', by: 'Elevation Worship and Maverick City' },
  ] },
  { tab: 'music', group: 'Praise', items: [{ id: 'bhZKHBIPYPA', title: 'Nara', by: 'Tim Godfrey, with Travis Greene' }] },
  { tab: 'movies', group: 'Nigerian films', items: [
    { id: 'ZV3JCOIoDG0', title: 'Back to Eden', by: 'Mount Zion' },
    { id: '5zWzUUS7g2Y', title: 'The Cruise', by: 'Mount Zion' },
    { id: '11FQQv81hDw', title: 'Under Siege (musical)', by: 'Mount Zion' },
    { id: '-fSCCBmum4E', title: 'My Dream 3', by: 'Mount Zion' },
    { id: '7jrgrYkrA_g', title: 'The Counselor', by: 'Mount Zion' },
    { id: 'i-fkUs3Evu4', title: 'Gbemi', by: 'Mount Zion' },
  ] },
  { tab: 'movies', group: 'From elsewhere', items: [
    { id: '0E-8-NcL7tc', title: 'The Chosen: season one, episodes 1 and 2', by: 'The Chosen' },
    { id: 'mIl-XY9t_Lw', title: 'War Room (trailer)', by: 'Kendrick Brothers' },
  ] },
]
