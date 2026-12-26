import rccg from '../assets/logos/rccg.webp'
import livingFaith from '../assets/logos/living-faith.webp'
import dunamis from '../assets/logos/dunamis.webp'
import deeperLife from '../assets/logos/deeper-life.webp'
import koinonia from '../assets/logos/koinonia.webp'
import houseOnTheRock from '../assets/logos/house-on-the-rock.webp'
import elevation from '../assets/logos/elevation.webp'

/**
 * Churches and ministries in Nigeria, with their official YouTube channels.
 * The past services listed here were checked on 26 Dec 2026 and are what the app
 * shows until YOUTUBE_API_KEY is set; after that the list refreshes by itself
 * and "Live now" switches on (see api/churches.js).
 *
 * To add a church: use its official channel, and copy the channel id from
 * YouTube (Share channel, Copy channel ID). Add its logo, square, to
 * src/assets/logos. The logos belong to the churches and come from their own channels.
 */
export type Service = { id: string; title: string; date?: string; length?: string }
export type Church = { id: string; name: string; place: string; logo: string; channel: string; handle: string; tone: string; coming?: { id: string; title: string; at: string }[]; past: Service[] }
export type LiveInfo = { live?: { id: string; title: string } | null; coming?: { id: string; title: string; at: string }[]; past?: Service[] }

const s = (id: string, title: string, date: string, length: string): Service => ({ id, title, date, length })
export const churches: Church[] = [
  { id: 'rccg', logo: rccg, name: 'Redeemed Christian Church of God', place: 'Redemption City', channel: 'UCHp4qCAPmz7-5BJ601FDFnA', handle: 'rccglive', tone: 'bg-sky', past: [
    s('cTWlX8MeodE', 'Victory Hour', '2026-12-14', '1:35'), s('ZXWLDWzRueg', 'Holy Ghost Congress 2026, day 7', '2026-12-13', '2:09'), s('HUWItV16SDQ', 'December Holy Ghost Service', '2026-12-11', '8:26'),
    s('YxOdPLRgto0', 'Thanksgiving Service', '2026-12-06', '2:22'), s('uM9ZbkAnemc', 'November Holy Ghost Service', '2026-11-06', '6:26'), s('cXsfHhwLJzE', 'Thanksgiving Service', '2026-11-01', '2:26')] },
  { id: 'living-faith', logo: livingFaith, name: 'Living Faith Church (Winners Chapel)', place: 'Canaanland, Ota', channel: 'UCyUKtrMdDilf74SPkCCKKtw', handle: 'lfcww', tone: 'bg-tomato', past: [
    s('eE7T192Dma8', 'Christmas Service', '2026-12-25', '2:15'), s('qUe8yfrdNOs', 'Christmas Eve Service', '2026-12-24', '1:55'), s('WrjvyNPTNEU', 'Special Communion Service', '2026-12-20', '6:31'),
    s('FZ3GWFHnI-k', 'Midweek Communion Service', '2026-12-16', '2:00'), s('QjQY33X_AN0', 'Shiloh 2026: Thanksgiving Service', '2026-12-13', '6:42'), s('XytSMvo4Kak', 'Shiloh 2026: Impartation Service', '2026-12-12', '5:24'), s('9Pq2UjWVQ2k', 'Shiloh 2026: Opening Night', '2026-12-08', '2:52')] },
  { id: 'dunamis', logo: dunamis, name: 'Dunamis, with Dr Paul Enenche', place: 'The Glory Dome, Abuja', channel: 'UCK_Jbyeifa1W5A4Z8uB708w', handle: 'drpastorpaulenenche', tone: 'bg-sun', past: [
    s('ns9Q1UwH0yY', 'One Million Man Worship', '2026-12-20', '1:13'), s('tpIOlpN-HjM', 'A Global Cry for His Return', '2026-10-09', '1:47'), s('FGJ7uiqOVoQ', 'The Convocation 2026', '2026-09-24', '2:13'),
    s('BCyrvD_s0hE', 'The Big Fix Conference, day 3', '2026-09-23', '1:38'), s('MkxhUzWJIUw', 'The Big Fix Conference, day 2', '2026-09-22', '2:06'), s('W12tz1BzkrI', 'Mercy Conference: Zoe', '2026-02-01', '1:16')] },
  { id: 'deeper-life', logo: deeperLife, name: 'Deeper Christian Life Ministry', place: 'Lagos', channel: 'UC4zsqN5YdXfxkkdVvwNA3JA', handle: 'DCLMHQ', tone: 'bg-blush', coming: [{ id: 'PZbEX9-s2pc', title: 'Fresh Focus on Jesus: Revival Session', at: '2026-12-26T17:30:00Z' }], past: [
    s('nos4BImMoD8', 'Fresh Focus on Jesus: Bible Teaching, day 3', '2026-12-26', '1:58'), s('esKtbAE9PV4', 'Jesus the Perfect Saviour', '2026-12-24', '1:50'), s('kLUeSl92KMU', 'Bible Study: Healing and Health for Believers', '2026-12-21', '2:33'),
    s('tmas0NXp4nU', 'Worship Service', '2026-12-20', '3:06'), s('aAReJYxg2BQ', 'Thursday Revival Service', '2026-12-17', '2:20'), s('qiA0dUoAktw', 'Worship Service', '2026-12-06', '4:08'), s('-sdeTIGJNcA', 'Worship Service', '2026-11-29', '4:07')] },
  { id: 'koinonia', logo: koinonia, name: 'Koinonia Global', place: 'Abuja', channel: 'UCq2ueL6wl7slTuInRbFpe7w', handle: 'KoinoniaGlobal', tone: 'bg-sky', past: [
    s('e8KU8_4LOss', 'Can God Trust You?', '2026-12-13', '5:51'), s('Ai-ASZrcg7A', 'The Dynamics of Liberty', '2026-12-06', '5:01'), s('31JVpQCnAEo', 'November Miracle Service', '2026-11-29', '5:28'),
    s('-TvmhNh9YHM', 'The General Assembly: Grand Finale', '2026-11-22', '7:26'), s('diUkTvCPNSI', 'The Covenant of Dominion', '2026-11-15', '4:08'), s('tYKLW45sHCs', 'Tarry: The Mystery of Waiting', '2026-11-08', '5:02'), s('Py8FkJtsQuk', 'The Miracle of Understanding', '2026-11-01', '5:18')] },
  { id: 'house-on-the-rock', logo: houseOnTheRock, name: 'House On The Rock', place: 'Lagos', channel: 'UC84O9A5CsKVe5-7hbjE2gqw', handle: 'hotrlagos', tone: 'bg-sun', past: [
    s('9TsHo0VvDoI', 'Midweek Service', '2026-12-23', '1:21'), s('wEpvvba_a1I', 'The Real Colors of Christmas', '2026-12-20', '3:44'), s('01vv892JWEQ', 'Midweek Service', '2026-12-16', '1:25'),
    s('5JHESFDJ7G4', 'Sunday Service', '2026-12-13', '5:04'), s('hHPH2w4FwVY', 'Sunday Service', '2026-11-29', '3:10'), s('syFvZFoUVJw', 'The Power of Your Gift', '2026-11-22', '2:49'), s('9rr7e9pNJmI', 'Sunday Service', '2026-11-15', '3:23')] },
  { id: 'elevation', logo: elevation, name: 'The Elevation Church', place: 'Lagos', channel: 'UCB48LAzLuRMpdQ6udqrq7HQ', handle: 'TheElevationTv', tone: 'bg-tomato', past: [
    s('W9AeJyOVcow', 'Peace for the Season: Christmas Day', '2026-12-25', '0:53'), s('1olM_4n414I', 'Christmas Production', '2026-12-20', '2:00'), s('ShNBREWDZho', 'Switch: Joy to the World', '2026-12-16', '2:00'),
    s('ZARwX1YntY0', 'Christmas Carol: The Greatest Gift', '2026-12-13', '2:56'), s('N4hNCAYdGbk', 'Fast Forward Finale: Prophetic Blessings', '2026-12-13', '2:04'), s('sfJqJ44rrWc', 'Fast Forward: Impartation Service', '2026-12-12', '2:20')] },
]
