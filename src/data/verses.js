// Small curated set of verses + short reflections for the Daily Devotional.
// Picked deterministically by day-of-year so everyone sees the same
// "Verse of the Day" and it stays stable if you reload.

export const devotionals = [
  {
    verse: 'Jeremiah 29:11',
    text: '"For I know the plans I have for you," declares the LORD, "plans to prosper you and not to harm you, plans to give you hope and a future."',
    reflection:
      'Whatever today holds, you are not forgotten. God is not improvising with your life — He has a good plan, even in the waiting.',
  },
  {
    verse: 'Philippians 4:6-7',
    text: 'Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God.',
    reflection:
      "Anxiety shrinks when it's handed over. Name what's worrying you specifically in prayer today — God can handle the details.",
  },
  {
    verse: 'Psalm 46:1',
    text: 'God is our refuge and strength, an ever-present help in trouble.',
    reflection:
      "Refuge means somewhere safe to run to. If today feels heavy, you don't have to carry it alone.",
  },
  {
    verse: 'Isaiah 40:31',
    text: 'But those who hope in the LORD will renew their strength. They will soar on wings like eagles.',
    reflection:
      'Tired isn\'t the end of the story. Hope positions you to be carried, not to keep grinding on empty.',
  },
  {
    verse: 'Romans 8:28',
    text: 'And we know that in all things God works for the good of those who love him, who have been called according to his purpose.',
    reflection:
      "Not all things are good, but God is working even the hard things toward something good. That's a promise worth holding onto today.",
  },
  {
    verse: 'Proverbs 3:5-6',
    text: 'Trust in the LORD with all your heart and lean not on your own understanding; in all your ways submit to him, and he will make your paths straight.',
    reflection:
      "You don't need every answer today. You need to trust the One who has them.",
  },
  {
    verse: 'Matthew 6:33',
    text: 'But seek first his kingdom and his righteousness, and all these things will be given to you as well.',
    reflection:
      'Chase after God first today — the rest of what you need has a way of falling into place behind that pursuit.',
  },
  {
    verse: 'Psalm 23:1',
    text: 'The LORD is my shepherd, I lack nothing.',
    reflection:
      "A shepherd leads, protects, and provides. Let today be a day you actually let yourself be led instead of striving alone.",
  },
  {
    verse: '2 Corinthians 5:17',
    text: 'Therefore, if anyone is in Christ, the new creation has come: The old has gone, the new is here!',
    reflection:
      "Whatever you were is not the final word on who you are. Today is new — walk in that.",
  },
  {
    verse: 'Joshua 1:9',
    text: 'Be strong and courageous. Do not be afraid; do not be discouraged, for the LORD your God will be with you wherever you go.',
    reflection:
      "Courage isn't the absence of fear — it's moving forward anyway because you're not going alone.",
  },
]

export function getTodaysDevotional() {
  const start = new Date(new Date().getFullYear(), 0, 0)
  const now = new Date()
  const diff = now - start
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24))
  return devotionals[dayOfYear % devotionals.length]
}
