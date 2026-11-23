/* ======================================================================
 * ARTICLES DATA
 * ======================================================================
 * This is the encyclopedia's "articles desk": long-read dispatches that
 * are distinct from the wiki/gallery article types. They get their own
 * card on the homepage (newest first, older ones pushed behind "See
 * more"), their own /wiki/<slug>/ route, and their own magazine-style
 * layout.
 *
 * TO ADD A NEW ARTICLE: copy the template object below, fill it in, and
 * push it into OMNIARCH_NEWS (anywhere in the array — ordering here does
 * not matter, display order is computed from `date`). No other file needs
 * to change: the route, the homepage card and the /wiki/articles/ listing
 * are all generated automatically from this array.
 *
 * TEMPLATE
 * --------
 * {
 *   slug: 'articles-your-slug-here',    // route becomes /wiki/articles-your-slug-here/
 *   title: 'Headline',
 *   author: 'The Omniarch',             // byline shown on the article and its cards
 *   dek: 'One-sentence standfirst shown under the headline.',
 *   date: '2026-11-16',                 // ISO yyyy-mm-dd, drives sort order
 *   dateLabel: 'November 16, 2026',     // human-readable date shown on the page
 *   tags: ['Tag One', 'Tag Two'],       // shown as chips; grouping only, not nav categories
 *   cover: '/assets/inline/example.jpg',
 *   coverCredit: 'Art: credit line or misattribution note',
 *   coverCaption: 'Short caption under the hero image.',
 *   excerpt: 'One or two sentences used on homepage and /wiki/articles/ cards.',
 *   body: [                             // array of HTML strings, rendered as-is
 *     '<p>First paragraph…</p>',
 *     '<h3>A subheading</h3>',
 *     '<p>More paragraphs…</p>',
 *     '<blockquote>A pulled quote.<cite>Who said it</cite></blockquote>'
 *   ],
 *   sources: [                          // external reading / evidence list
 *     {label: 'Reddit thread title', url: 'https://…'},
 *     {label: 'TikTok video', url: 'https://…'}
 *   ],
 *   related: ['fang-yuan','gallery']    // optional: wiki slugs for a sidebar "See also"
 * }
 * ====================================================================== */
window.OMNIARCH_NEWS = [
  {
    slug: 'articles-legendary-chair-guy',
    title: 'The Legendary Chair Guy',
    spoiler: 'Contains major later-story spoilers.',
    author: 'The Omniarch',
    dek: 'The internet’s single most reposted picture of Fang Yuan has never, not once, been a picture of Fang Yuan. Here is Sun Tuo — and why the theft might be the most accurate portrait of Fang Yuan ever drawn.',
    date: '2026-11-16',
    dateLabel: 'November 16, 2026',
    tags: ['Fang Yuan\u2019s Stolen Clone Arts', 'Fan Culture', 'Misattribution'],
    cover: '/assets/inline/sun-tuo-chair-misattribution.jpg',
    coverCredit: 'Art: Ibuki Satsuki \u2014 depicts Sun Tuo (Ah-Tuo) from the comic collection Shan He Ren Jian, not Fang Yuan. Reproduced here for identification and commentary, not catalogued as Reverend Insanity fan art.',
    coverCaption: 'The image. You have seen it. You probably called it Fang Yuan. It is not Fang Yuan.',
    excerpt: 'For years, fans crowned a painting of a stranger sitting in a chair as the definitive face of Fang Yuan. The man in the chair is Sun Tuo, drawn by Ibuki Satsuki for an unrelated comic. The mix-up says more about Fang Yuan\u2019s philosophy than almost any officially sanctioned art ever has.',
    body: [
      '<p>Somewhere on Reddit, on a day like any other, someone finally asked the question that a thousand profile pictures had been quietly avoiding: <a href="https://www.reddit.com/r/ReverendInsanity/comments/1rbnmzn/who_is_this_legendary_chair_guy/" target="_blank" rel="noopener noreferrer">\u201cWho is this legendary chair guy?\u201d</a> It is, by a wide margin, the most-circulated \u201cFang Yuan\u201d image the fandom has ever produced \u2014 a black-haired man in dark robes, reclining in an ornately carved wooden chair beneath a bare winter tree, hands folded, eyes closed, utterly at peace. It has been a Discord avatar, a phone wallpaper, a TikTok edit backdrop and the header image of more than one fan wiki. There is just one problem. It has never been Fang Yuan.</p>',

      '<h3>Meet the real subject: Sun Tuo, who never asked for any of this</h3>',
      '<p>The painting is the work of the Chinese illustrator <strong>Ibuki Satsuki</strong> (\u6668\u6728\u9e29 / washanapple), created for <em>Shan He Ren Jian</em> \u2014 also catalogued under the title <em>Yi Chui Wu Yue Tiao Man Ji</em> \u2014 a slice-of-life comic collection following the everyday lives of characters from <em>Jian Wang 3</em>, a wuxia-themed Chinese MMORPG set in the Tang Dynasty. The man in the chair is <strong>Sun Tuo</strong>, sometimes transliterated <strong>Ah-Tuo</strong>, a character with no documented connection to <em>Reverend Insanity</em> at all. Ibuki Satsuki is, separately, a well-known illustrator in her own right \u2014 she has drawn official novel covers for other webnovels and is especially known for <em>Jian Wang 3</em> and <em>Gu Jian 3</em> fan art \u2014 but <a href="https://www.reddit.com/r/ReverendInsanity/comments/1b3f5jz/are_the_artworks_from_ibuki_satsuki_official/?tl=vi" target="_blank" rel="noopener noreferrer">she has never once drawn anything related to Gu Zhen Ren\u2019s novel</a>. Readers on r/IbukiSatsukiArt confirm the same thing from the other direction: her actual bibliography is a list of <em>other</em> licensed illustration work, and Reverend Insanity is conspicuously, permanently, absent from it.</p>',

      '<h3>How a stranger became the face of a demon lord</h3>',
      '<p>The mechanism was mundane fandom physics. <em>Reverend Insanity</em> spent years as a text-only cult favorite \u2014 translated piecemeal, lacking an official manhua for most of its life, banned on its home platform, and never blessed with a wave of professional key art the way bigger webnovels were. Readers who wanted a face to put to the name went looking, and in the absence of anything official they reached for whatever handsome, black-robed, long-haired painting of a composed Chinese man they could find and simply <em>decided</em> it was him. One widely upvoted post on r/ReverendInsanity put it bluntly: <a href="https://www.reddit.com/r/ReverendInsanity/comments/1i8ldu9/we_ri_fans_have_all_reached_supreme_grandmaster/" target="_blank" rel="noopener noreferrer">\u201cWe RI fans have all reached supreme grandmaster level in theft path\u201d</a> \u2014 cataloguing the chair portrait alongside several other images of Sun Tuo (one pouring wine, another sifting grain by a riverbank) that had all, separately, been annexed as \u201cFang Yuan.\u201d As one commenter in a later thread summarized the whole affair: <em>\u201cBack when we lacked arts so we named every male character with long black hair and black eyes Fang Yuan.\u201d</em></p>',
      '<blockquote>\u201cIronically, I had been anticipating this moment when Fang Yuan (or the man in the picture) would sit in the chair and relax like that. I thought he had achieved immortality, or accomplished his goal, or was simply resting for a while. So I read the entire novel and couldn\u2019t find a written [scene] of it, only to discover later that it wasn\u2019t actually Fang Yuan.\u201d<cite>u/Low_Hat7118, r/ReverendInsanity</cite></blockquote>',
      '<p>By the time the truth started resurfacing in earnest \u2014 repeatedly, patiently, by users citing the same two words, <a href="https://www.reddit.com/r/ReverendInsanity/comments/1tmvjva/whats_with_fang_yuan_and_the_chair_seriously/" target="_blank" rel="noopener noreferrer">\u201cartist: Ibuki Satsuki, character: Sun Tuo\u201d</a> \u2014 the chair portrait had already won. It was simply too good a piece of propaganda for a character built on reinvention to give up.</p>',

      '<h3>LarpTok canonizes the theft</h3>',
      '<p>The mix-up did not stay contained to Reddit. As <em>Reverend Insanity</em> clips spread across TikTok\u2019s \u201cLARP-core\u201d philosophy-edit circuit, the chair image became the single most-used visual shorthand for Fang Yuan in edits captioned with his quotes \u2014 to the point that the mislabeling became a recognized meme in its own right. One TikTok, <a href="https://www.tiktok.com/@embershade94/video/7601257022264298774" target="_blank" rel="noopener noreferrer">\u201cThe viral Chair Guy meme\u201d by @embershade94</a>, exists specifically to explain to newcomers why the \u201cguy sitting on a chair\u201d clip they keep seeing is not, technically, Fang Yuan at all. Others, like <a href="https://www.tiktok.com/discover/fang-yuan-true-fan-art" target="_blank" rel="noopener noreferrer">@peak__seeker\u2019s \u201cChair Guy is not Fang Yuan? Explained\u201d</a> and @kayrinn__\u2019s breakdown of the misconception, turned correcting the record into content of its own. The confusion got thorough enough, and self-aware enough, that an entire satirical wiki entry now exists cataloguing \u201c<a href="https://joke-battles.fandom.com/wiki/Fang_Yuan_(Chair_Guy)" target="_blank" rel="noopener noreferrer">Fang Yuan (Chair Guy)</a>\u201d as a meme-powered entity in his own right, half-joking that he possesses \u201cAbsorption: he completely absorbed Sun Tuo\u2019s identity; now his images are eternally associated with Fang Yuan.\u201d</p>',

      '<h3>The part where the mistake becomes the point</h3>',
      '<p>Here is the thing worth sitting with, longer than anyone sat with that chair: Fang Yuan, as a character, has no fixed sense of self to betray in the first place. His entire arc is built on shedding identities. He wears other people\u2019s faces with the Familiar Face Gu. He rebuilds his own body from scratch with the Sovereign Immortal Fetus Gu, inhabiting a form that is not his original one and was never meant to look like him. He transmigrates across five hundred years of his own life, splits his intentions across clones, and spends two thousand chapters proving that \u201cFang Yuan\u201d was never a face, a body, or even a fixed set of memories \u2014 it is a method, a will, a position relative to everyone else\u2019s plans. A character who is written to be infinitely replaceable, infinitely disguisable, and allergic to anything as rigid as a single canonical appearance was always going to be the easiest person in fiction to mistake for someone else. In a strange way, he can be everything, even beyond the boundaries of his own story \u2014 and the chair portrait is proof of just how far that reach extends.</p>',
      '<p>So no: it was never Fang Yuan sitting in that chair. It was Sun Tuo, a character from a completely different work, by a completely different artist, for a completely different fandom. But the identity was not stolen only by the ignorance of fans scrambling for a reference image. Read the novel\u2019s own logic back onto the mix-up, and it looks less like an accident and more like Fang Yuan doing to the internet exactly what he does to every grotto-heaven, inheritance and face he has ever taken: claiming something that was never his, quietly, patiently, until the claim became indistinguishable from the truth. The fandom did not steal Sun Tuo\u2019s face for Fang Yuan. Fang Yuan, as a narrative gravity well, pulled it in \u2014 the same way he pulls in resources, bodies, luck and entire clans that were never his to take. If anyone \u201cstole\u201d this image, the thief with the better claim to the crime is the demon lord himself.</p>',
      '<p>Read that way, the chair portrait stops being an embarrassing error and starts looking like one of the more sophisticated pieces of accidental literary criticism this fandom has ever produced. It is a symbol of Fang Yuan\u2019s top ascension in fictional writing: a character so thoroughly defined by reinvention, theft and the hollowing-out of other people\u2019s identities that his fandom reenacted his entire philosophy without realizing it, using a stranger\u2019s portrait as the unwitting vessel. The brilliance of Gu Zhen Ren\u2019s writing was never that Fang Yuan looks a certain way \u2014 it is that he does not need to. Somewhere, Sun Tuo is still sitting quietly in his chair, having never heard of Reverend Insanity, having become one of its most iconic pieces of unofficial canon anyway.</p>',

      '<h3>Fang Yuan\u2019s Stolen Clone Arts</h3>',
      '<p>This chair portrait is the first entry under a tag we are starting on this wiki: <strong>Fang Yuan\u2019s Stolen Clone Arts</strong> \u2014 a running record of images that fandom history has, at one point or another, crowned as Fang Yuan without his actual consent (or his artist\u2019s). It is not a short list. A companion piece of Sun Tuo pouring wine by a riverbank has made the same journey. <a href="https://www.reddit.com/r/okbuddybaka/comments/1qxwa3n/top_5_chair_guys/" target="_blank" rel="noopener noreferrer">A \u201cTop 5 chair guys\u201d roundup</a> turned the phenomenon into its own meta-meme outside the fandom entirely. A red-robed figure with arms spread wide in flight has been claimed and disclaimed in the same breath more than once. One Reddit thread even compares the chair portrait\u2019s aesthetic to a <em>completely unrelated</em> villain from a Mount Hua Sect manhwa, because at this point the image has been attributed to so many different properties that its actual origin keeps needing to be re-discovered. None of these pieces appear in this encyclopedia\u2019s art gallery, for the same reason the chair portrait does not: they are not Reverend Insanity fan art. They are Reverend Insanity <em>folklore</em> \u2014 a second, informal canon made entirely of other people\u2019s unrelated work, held together by nothing but how well it fits a character who was always going to outgrow his own illustrations.</p>',

      '<h3>Where the real art lives</h3>',
      '<p>None of this is a knock on the fandom\u2019s actual artists, who exist, and whose work is both plentiful and properly credited. OSOT\u2019s paintings, Kodoku Studio\u2019s fan manhua, and dozens of Chinese illustrators represented in <a href="/wiki/gallery">this wiki\u2019s gallery</a> have drawn Fang Yuan as himself \u2014 not borrowed, not misattributed, not quietly absorbed from somebody else\u2019s comic. If you want to know what Fang Yuan actually looks like when an artist sits down and draws Reverend Insanity on purpose, that gallery is the place to look. The chair, as magnificent as it is, was never one of them.</p>'
    ],
    sources: [
      {label: 'r/ReverendInsanity \u2014 "Who is this legendary chair guy?"', url: 'https://www.reddit.com/r/ReverendInsanity/comments/1rbnmzn/who_is_this_legendary_chair_guy/'},
      {label: 'r/ReverendInsanity \u2014 "What\u2019s with fang yuan and the chair? Seriously"', url: 'https://www.reddit.com/r/ReverendInsanity/comments/1tmvjva/whats_with_fang_yuan_and_the_chair_seriously/'},
      {label: 'r/ReverendInsanity \u2014 "Lol I always thought this story took inspiration from Reverend Insanity. This chair scene confirms it."', url: 'https://www.reddit.com/r/ReverendInsanity/comments/1p020ax/lol_i_always_thought_this_story_took_inspiration/'},
      {label: 'r/ReverendInsanity \u2014 "We RI fans have all reached supreme grandmaster level in theft path"', url: 'https://www.reddit.com/r/ReverendInsanity/comments/1i8ldu9/we_ri_fans_have_all_reached_supreme_grandmaster/'},
      {label: 'r/ReverendInsanity (Vietnamese) \u2014 "Are the artworks from Ibuki Satsuki official?"', url: 'https://www.reddit.com/r/ReverendInsanity/comments/1b3f5jz/are_the_artworks_from_ibuki_satsuki_official/?tl=vi'},
      {label: 'r/IbukiSatsukiArt \u2014 artist biography thread', url: 'https://www.reddit.com/r/IbukiSatsukiArt/comments/1n551w0/biography/'},
      {label: 'r/okbuddybaka \u2014 "Top 5 chair guys"', url: 'https://www.reddit.com/r/okbuddybaka/comments/1qxwa3n/top_5_chair_guys/'},
      {label: 'Joke Battles Wikia \u2014 "Fang Yuan (Chair Guy)"', url: 'https://joke-battles.fandom.com/wiki/Fang_Yuan_(Chair_Guy)'},
      {label: 'TikTok \u2014 @embershade94, "The viral Chair Guy meme"', url: 'https://www.tiktok.com/@embershade94/video/7601257022264298774'},
      {label: 'TikTok \u2014 "Fang Yuan True Fan Art" (discover page, incl. @peak__seeker and @kayrinn__)', url: 'https://www.tiktok.com/discover/fang-yuan-true-fan-art'}
    ],
    related: ['fang-yuan', 'gallery', 'community-omniarch']
  },
  {
    slug: 'articles-the-hiatus-letter',
    title: 'The Hiatus Letter: What Gu Zhen Ren Told Readers About His Depression',
    author: 'The Omniarch',
    dek: 'On September 23, 2026, after a month of silence, Reverend Insanity’s anonymous author finally told readers where he had gone — and the fandom that has spent years quietly worrying about him got the most honest answer it has ever received.',
    date: '2026-11-17',
    dateLabel: 'November 17, 2026',
    tags: ['Author Updates', 'Community', 'Gu Zhen Ren'],
    cover: '/assets/inline/gu-zhen-ren-hiatus-letter-sept2026.png',
    coverCredit: 'Source: the author’s own Qidian chapter page, posted under Xian Gong Kai Wu on September 23, 2026 at 17:12 — reproduced here for identification and commentary, not catalogued as a chapter of the novel.',
    coverCaption: '“正在被生活痛揍着……” — “Currently being beaten up by life…” — the title Gu Zhen Ren gave his September 23, 2026 letter to readers.',
    excerpt: 'For a month, Xian Gong Kai Wu simply stopped updating. When Gu Zhen Ren finally broke the silence, he did not blame his publisher, or his readers, or even his health alone. He told them, plainly, that he had been diagnosed with mild depression and anxiety — and that this was not the first time writing had nearly broken him.',
    body: [
      '<p>For a month, chapters of <em>Xian Gong Kai Wu</em> — the serialized fantasy Gu Zhen Ren has been writing since April 2024, two books on from the banned <em>Reverend Insanity</em> — simply stopped appearing. No placeholder chapter, no announcement, nothing. Readers filled the silence the way readers always do: worried comments, a few jokes, a lot of “is he okay” posted into a comment section the author may or may not have been reading. A month earlier he had mentioned catching COVID-19 again and asked for a week off. The week came and went. Then another three.</p>',

      '<h3>The letter</h3>',
      '<p>Then, on <strong>September 23, 2026 at 17:12</strong>, something appeared on Qidian that was not a chapter. It was titled, simply, <em>“正在被生活痛揍着……”</em> — <em>“Currently being beaten up by life…”</em> — and it ran to 908 words, the most direct account Gu Zhen Ren has ever given his readers of what a hiatus actually costs him. The translation that circulated afterward on <a href="https://www.reddit.com/r/ReverendInsanity/comments/1wp03jm/latest_news_gu_zhen_ren_is_currently_dealing_with/" target="_blank" rel="noopener noreferrer">r/ReverendInsanity</a> opens with an apology, not an excuse:</p>',
      '<blockquote>“During this month-long hiatus, many of you left caring messages, while many others were eager for updates. First of all, I sincerely want to say to everyone: I am deeply sorry! It was wrong of me to leave everyone who cares about this story hanging and waiting in vain for so long, and I have kept this sense of guilt in my heart.”<cite>Gu Zhen Ren, September 23, 2026</cite></blockquote>',
      '<p>What follows is unusually specific for a webnovel author’s update post. He describes years of desk work and an irregular schedule finally catching up with him physically — fatigue, a head that felt tense after even brief concentration, then insomnia so persistent that days turned foggy and exhausting. Then he names what came next in plain clinical terms:</p>',
      '<blockquote>“I went to the hospital for an evaluation, and it was diagnosed as mild depression accompanied by anxiety. When I’m in a good state, my mind is clear and I feel everything is manageable. But once an episode hits, I plunge into powerlessness and self-doubt. Even though I know what to write, I lack the strength to put pen to paper. My emotions swing wildly, floating and sinking like waves, completely beyond my control.”<cite>Gu Zhen Ren, September 23, 2026</cite></blockquote>',
      '<p>He is careful, almost defensively so, to draw a line between explaining and excusing: “I will not use health issues as a permanent shield, nor am I playing the pity card to seek sympathy. A hiatus is a hiatus, and the responsibility lies solely with me.” He describes a course of medication, adjusted sleep schedules and psychological counselling, deliberately cutting down on information overload, and forcing himself outside to walk and clear his head — and he is equally careful not to promise a fast fix. There is no return date in the letter. Instead there is a plan to rebuild in short, fixed-duration writing sessions and bring the update frequency back “step by step,” once the recovery “consolidates further.”</p>',

      '<h3>Not the first time</h3>',
      '<p>Readers who have followed Gu Zhen Ren for more than a few years recognized the shape of this letter immediately, because it is not the first one like it. After <em>Reverend Insanity</em> itself was pulled from Qidian in 2019 amid a nationwide crackdown on web fiction, the author wrote in a 2020 preface to his next book that the ban had produced “the biggest crisis” of his writing career:</p>',
      '<blockquote>“I have signs of depression and almost bid farewell to my profession as an author. The process is very painful, suffering every day. So, day by day, month by month, slowly enduring it. The exterior is calm and peaceful, while my heart is turbulent and dark, walking between the cliffs.”<cite>Gu Zhen Ren, preface, 2020</cite></blockquote>',
      '<p>A Q&amp;A session in the series’ official QQ group, later translated and <a href="https://www.reddit.com/r/ReverendInsanity/comments/y9r9b9/qas_of_ri_from_gu_zhen_ren_author_and_fans_in/" target="_blank" rel="noopener noreferrer">archived on r/ReverendInsanity</a>, put the same period in starker terms still: “When RI was banned, I almost got depressive disorder. It took me months to get better,” he told fans directly, adding that his life “went miserable for months” afterward. This encyclopedia will not reproduce the fuller detail of that period’s darkest line here, except to note that it is a matter of public record in the fandom and that the author describes having since recovered from it. The pattern across six years — a ban-era crisis in 2019–2020, a financially strained hiatus during <em>Infinite Bloodcore</em> in 2023, and now a clinically diagnosed episode in 2026 — is less a string of unrelated incidents than a single, ongoing cost that writing this particular career has repeatedly extracted from one person.</p>',

      '<h3>How the fandom responded</h3>',
      '<p>If the letter itself was unusually candid, the response underneath it was unusually gentle for a comment section used to counting the days between updates. “Sending prayers,” read one of the first replies. “My goat is currently recovering from being too peak,” wrote another, “his spirit is strong, but the human body is weak.” A reader identified the irony first: “A hiatus is indeed still a hiatus… if anyone complains about it, their brains are smoother than a primeval stone.” Another simply wrote, “I for one never complained. Understanding is a show of maturity.”</p>',
      '<p>This was not a one-off outpouring. It is a pattern of its own. In 2023, with the author visibly struggling through <em>Infinite Bloodcore</em>, a thread titled <a href="https://www.reddit.com/r/ReverendInsanity/comments/17ommqu/lets_put_our_heads_together_and_support_gu_zhen/" target="_blank" rel="noopener noreferrer">“Let’s put our heads together and support Gu Zhen Ren”</a> tried to organize a way to get money to an author who, as one commenter noted, “cannot make any profits from his previous books” because of the ban. A separate, long-running thread simply invites <a href="https://www.reddit.com/r/ReverendInsanity/comments/1eymvyy/i_am_chinese_please_go_here_if_you_want_to_leave/" target="_blank" rel="noopener noreferrer">messages for the author to read</a>, filled with lines like “please take care of your health, there is only one of you in this world” and “we love you.” None of this is the kind of attention a studio public-relations team manufactures. It is a fandom that built its own, slower infrastructure for checking on a stranger it has never met and, by his own account, probably never will.</p>',

      '<h3>What this changes, and what it does not</h3>',
      '<p>The letter does not restart <em>Reverend Insanity</em>, which remains banned, unfinished one chapter short of its final battle, and outside Gu Zhen Ren’s control to revive even if his health fully recovers tomorrow. It does not set a date for <em>Xian Gong Kai Wu</em>’s next chapter, and it explicitly asks readers not to expect one soon. What it does is close, for now, a month of silence with something more valuable than a chapter: an honest account from a person the fandom has spent years reducing to a pen name, a reputation and a long list of grievances about pacing. “Writing is my passion and my responsibility,” he wrote near the end of the letter, “but the prerequisite is that I must stabilize myself first.”</p>',
      '<p>It is a strange thing to read a sentence like that from the creator of a protagonist defined by his refusal to ever stop, rest, or admit weakness. Fang Yuan schemes through broken bodies, burned clans and five hundred years of accumulated damage without once putting down the pen on his own ambitions. His author, it turns out, is made of considerably more ordinary material — and says so, plainly, in 908 words that did more to humanize him than seven years of chapters ever needed to. This encyclopedia wishes him a genuine, unhurried recovery.</p>'
    ],
    sources: [
      {label: 'r/ReverendInsanity — "Latest News: Gu Zhen Ren is currently dealing with health issues and mild depression" (full translated letter, Sept 23–24, 2026)', url: 'https://www.reddit.com/r/ReverendInsanity/comments/1wp03jm/latest_news_gu_zhen_ren_is_currently_dealing_with/'},
      {label: 'Mysteries (@LOTM_WORLD) on X — announcement thread, September 23, 2026', url: 'https://x.com/LOTM_WORLD/status/2102807542321545368'},
      {label: 'Wikipedia — "Reverend Insanity" (author background and Xian Gong Kai Wu serialization)', url: 'https://en.wikipedia.org/wiki/Reverend_Insanity'},
      {label: 'r/ReverendInsanity — "When RL was banned, Gu Zhen Ren suffering from depression" (2020 preface quotes)', url: 'https://www.reddit.com/r/ReverendInsanity/comments/1hkm9dt/when_rl_was_banned_gu_zhen_ren_suffering_from/'},
      {label: 'r/ReverendInsanity — "Q&As of RI from Gu Zhen Ren (author) and fans in official QQ group"', url: 'https://www.reddit.com/r/ReverendInsanity/comments/y9r9b9/qas_of_ri_from_gu_zhen_ren_author_and_fans_in/'},
      {label: 'r/ReverendInsanity — "Let’s put our heads together and support Gu Zhen Ren" (2023)', url: 'https://www.reddit.com/r/ReverendInsanity/comments/17ommqu/lets_put_our_heads_together_and_support_gu_zhen/'},
      {label: 'r/ReverendInsanity — "I am Chinese, please go here if you want to leave a message for RI authors!"', url: 'https://www.reddit.com/r/ReverendInsanity/comments/1eymvyy/i_am_chinese_please_go_here_if_you_want_to_leave/'},
      {label: 'Scribd mirror — "Gu Zhen Ren: Ban Update & New Novel" (2020 preface, English translation)', url: 'https://www.scribd.com/document/912937083/Very-Important-Prelude'}
    ],
    related: ['gu-zhen-ren', 'authors-preface', 'community-omniarch']
  },
  {
    slug: 'articles-the-vote-that-wasnt-about-the-book',
    title: 'The Vote That Wasn’t About The Book: How a Banned Novel Won Qidian’s 20th Anniversary Poll Anyway',
    author: 'The Omniarch',
    dek: 'Reverend Insanity could not appear on the ballot for Qidian’s own 20-year “greatest work” vote — it had been banned off the platform since 2019. So its fans voted for something else instead, and won.',
    date: '2026-11-23',
    dateLabel: 'November 23, 2026',
    tags: ['Fan Culture', 'Author Updates', 'Xian Gong Kai Wu'],
    cover: '/assets/inline/xian-gong-kai-wu-top40-nomination.png',
    coverCredit: 'Screenshot: a nomination-rank card from Qidian’s “Battle of the Gods” (诸神之战) 20th-anniversary vote, January 2025, reproduced here for identification and commentary.',
    coverCaption: 'Xian Gong Kai Wu, credited to “Gu Zhen Ren,” sitting at nomination rank No. 40 — early in a vote it would eventually win outright.',
    excerpt: 'In January 2025, Qidian asked readers to crown the single greatest web novel of its first twenty years. Reverend Insanity, banned and delisted since 2019, was not eligible to compete. Its fans entered a different book instead — and dragged it, through weeks of vote-rigging purges and rival-fandom civil war, all the way to first place.',
    body: [
      '<p>Every so often, a platform tries to settle an argument that was never really designed to be settled, and the result tells you more about the audience than about the art. In December 2024, Qidian — the Chinese web-fiction platform that has published more serialized fantasy than any other site on Earth — opened a public vote called <strong>诸神之战</strong>, “Battle of the Gods,” to mark its twentieth anniversary. The premise was simple: readers would nominate and vote for the single greatest web novel the platform had ever hosted. The premise broke almost immediately, because the platform’s most notorious ghost was not allowed to compete for its own crown.</p>',

      '<h3>A ballot with a banned name missing from it</h3>',
      '<p><em>Reverend Insanity</em> (蛊真人) had been pulled from Qidian in 2019 during a nationwide crackdown on web fiction, its catalogue entry withdrawn, its final battle left unresolved one chapter short of the end. By 2025 its author, writing under the same pen name, <strong>Gu Zhen Ren</strong>, had moved on to a new serialization called <em>Xian Gong Kai Wu</em> (仙工开物) — only nine months into its run and, by the standards of a twenty-year retrospective vote, barely a new arrival. Nobody could cast a ballot for the book that actually belonged in the conversation. So, in large enough numbers to bend the entire event around them, fans of the banned original decided to cast it for the only book left standing with the author’s name attached to it.</p>',
      '<p>It did not start as a sure thing. Early in the vote, <a href="https://zhuanlan.zhihu.com/p/17206819391" target="_blank" rel="noopener noreferrer">observers on Zhihu</a> clocked <em>Xian Gong Kai Wu</em> sitting around nomination rank No. 40 — one new, modestly performing book among hundreds of nominees, most of them with twenty years of accumulated readership behind them. Its own commercial numbers made the point starkly: when the novel’s first paid chapters went up for sale, it moved roughly 56,555 first-subscriptions and hit only two of four milestone reward tiers — solid, unremarkable, nothing close to what a reader-poll frontrunner usually looks like. Whatever won this vote was not going to win it on the new book’s own merits.</p>',

      '<h3>How you turn an also-ran into a movement</h3>',
      '<p>What changed the math was the same machinery that had turned <em>Reverend Insanity</em> into a short-video cult phenomenon in the first place. <a href="https://news.qq.com/rain/a/20250108A0A94U00" target="_blank" rel="noopener noreferrer">Tencent News reported</a> that the vote’s mechanic itself rewarded tenure: the longer a Qidian account had existed, the more votes it was issued, which meant the campaign’s most valuable foot soldiers were not casual new fans but longtime accounts dusted off specifically for this fight. Douyin and Kuaishou clips promising photo or video rewards for vote screenshots spread the campaign into unrelated corners of the internet; organizers raided comment sections of videos that had nothing to do with web fiction at all, leaving vote instructions behind like flyers. Qidian, for its part, repeatedly purged what it called “abnormal votes” over the following weeks, in what Tencent’s second, more detailed account called <a href="https://news.qq.com/rain/a/20250117A09S4000" target="_blank" rel="noopener noreferrer">a tug-of-war (拉锯战)</a> between <em>Xian Gong Kai Wu</em> and its nearest rival — a purge-and-resurge cycle that an account-recycling exploit (players re-registering burner accounts purely to re-farm tenure-based votes) eventually got caught up and swept away in too.</p>',
      '<p>The vote did not stay contained to Chinese-language platforms, either. On <a href="https://www.reddit.com/r/ReverendInsanity/comments/1ht2doi/vote_for_reverend_insanity_%E4%BB%99%E5%B7%A5%E5%BC%80%E7%89%A9_on_the_qidian/" target="_blank" rel="noopener noreferrer">r/ReverendInsanity</a>, English-reading fans who had never used the Qidian app in their lives posted step-by-step guides for downloading it, signing in with an Apple ID or WeChat, swapping a +86 country code for their own, and clawing their way to a single daily vote — sometimes earning a second ticket only by correctly answering ten trivia questions about Chinese literature they could barely read. It was, by any measure, an absurd amount of effort to spend electing a novel most of the voters were not actually reading. That was rather the point.</p>',

      '<h3>A civil war inside the leaderboard</h3>',
      '<p>The vote’s middle stretch turned into something closer to reality television than a literary poll. According to Tencent’s account, prolific fantasy author <strong>Chen Dong</strong> (辰东) briefly saw all seven of his published works sweep into the top ten simultaneously — an avalanche that collapsed almost immediately into open warfare between his two biggest fanbases, one backing <em>Zhe Tian</em> (遮天) and the other backing <em>Perfect World</em> (完美世界). <em>Xian Gong Kai Wu</em>’s own fans read the rift and exploited it directly, splitting the opposition further rather than trying to out-vote a unified front. They also struck a more cooperative arrangement elsewhere: an informal “mutual honest vote-trading” pact (诚信互刷) with fans of <em>Mysteries of the Immortal Puppet Master</em> (神秘复苏), each side agreeing to boost the other rather than fight over the same block of votes.</p>',
      '<p>Help arrived from an unrelated grudge, too. <em>Lord of Mysteries</em> (诡秘之主) entered the vote as a heavy favorite, until fans still furious over the widely panned ending of author 乌贼’s other serialization, <em>Circle of Fate</em> (宿命之环), flooded the poll specifically to drag his numbers down — collateral damage that happened to clear space near the top of the leaderboard for everyone else still climbing. Not every publisher wanted a piece of the circus: <em>Perfect World</em>’s own official Tieba forum went so far as to publicly announce it would not participate in the vote discourse at all, declining to organize its fanbase the way nearly everyone else had.</p>',

      '<h3>The result</h3>',
      '<p>When the dust settled, the final tally — corroborated independently by both Zhihu and Tencent News — read: 1st, <em>Xian Gong Kai Wu</em>; 2nd, <em>Zhe Tian</em>; 3rd, <em>Mysteries of the Immortal Puppet Master</em>; 4th, <em>Perfect World</em>; 5th, <em>Battle Through the Heavens</em>; 6th, <em>Lord of Mysteries</em> (still recovering from the <em>Circle of Fate</em> backlash); 7th, <em>A Record of a Mortal’s Journey to Immortality</em>; 8th, <em>God’s Tomb</em>; 9th, <em>Dao-Weird Immortal</em>; 10th, <em>Swallowed Star</em>. A nine-month-old novel with middling first-subscription numbers had out-polled twenty years of the platform’s most decorated franchises, entirely on the strength of a fandom voting for a different book than the one on the screen.</p>',
      '<p>Tencent’s own headline did not pretend this was a literary verdict: the piece was titled, bluntly, <a href="https://news.qq.com/rain/a/20250117A09S4000" target="_blank" rel="noopener noreferrer">“Turned by a million angry readers into a fandom performance-art piece”</a> (被百万愤怒读者玩成了一场饭圈行为艺术), framing the entire month as proof that “even [traditional web-fiction giants] must kneel before short-video-platform traffic” (在抖音流量面前也要跪). Whatever the vote measured, it was not which book Qidian’s readers thought was best written.</p>',

      '<h3>“Please do not resort to illegal or inappropriate methods”</h3>',
      '<p>Gu Zhen Ren watched the chaos unfold around his own name with visibly mixed feelings. In <a href="https://www.reddit.com/r/ReverendInsanity/comments/1hsdcvj/gu_zhen_ren_authors_note_for_new_year_2025_hello/" target="_blank" rel="noopener noreferrer">a New Year’s author’s note posted as the vote neared its close</a>, he opened with an apology rather than a victory lap:</p>',
      '<blockquote>“First, I must apologize! I deeply regret the unpleasant experience some of you may have encountered during the Battle of the Gods event. I am truly humbled and overwhelmed because I know that my recent busy schedule and health issues have resulted in insufficient updates, falling short of your support and expectations.”<cite>Gu Zhen Ren, author’s note, January 2025</cite></blockquote>',
      '<p>He was explicit about the one thing he did not want his readers doing on his behalf:</p>',
      '<blockquote>“Fake votes will not count. The voting process is continuously monitored. Missteps could result in locked votes, which would be counterproductive. Above all, please do not resort to illegal or inappropriate methods to garner votes for me. This is the last thing I want to see!”<cite>Gu Zhen Ren, author’s note, January 2025</cite></blockquote>',
      '<p>And then, almost in passing, he drew the line back to a fight this fandom had fought once before — a smaller, earlier dress rehearsal for exactly this kind of mass mobilization:</p>',
      '<blockquote>“This situation reminded me of Qidian’s 515 Event back in 2018. The ‘Gu Xian’ team broke through in fierce competition and ranked near the top, which could not help but stir a lot of emotion!”<cite>Gu Zhen Ren, author’s note, January 2025</cite></blockquote>',
      '<p>“Gu Xian” (蛊仙) was an early working title for <em>Reverend Insanity</em> itself, back when it was still climbing Qidian’s charts under its own name, years before any of this became necessary. The parallel was not an accident. According to Tencent’s reporting, Gu Zhen Ren later thanked readers in an author’s note for helping him “fulfill a dream of storming the heavens” (圆一个战天庭的梦) — the kind of line that only means something if you already know which heaven, and which court, his actual protagonist spent five hundred years trying to burn down.</p>',

      '<h3>What the vote actually proved</h3>',
      '<p>No part of this changes <em>Reverend Insanity</em>’s status. It is still banned, still absent from Qidian’s catalogue, still unfinished a chapter short of its final battle, and winning a poll under a different book’s name does not get it restored. What the vote did prove — expensively, chaotically, and in front of millions of readers who had no horse in the race — is that seven years after the ban, the fandom built around a deleted novel is still large enough, organized enough, and angry enough to reroute an entire platform’s anniversary celebration around its own grief. Readers who could not vote for the book they loved simply found the closest thing still standing and made it carry the weight anyway. That is not generally what “greatest work in twenty years” polls are built to measure. It turned out to be exactly what this one did.</p>'
    ],
    sources: [
      {label: '知乎 (Zhihu) — “起点二十年神作投票结束，仙工开物登顶” (final vote tally and analysis)', url: 'https://zhuanlan.zhihu.com/p/17206819391'},
      {label: '腾讯新闻 (Tencent News) — “起点的‘网文神作’排行出来了” (vote mechanics, author alias, campaign tactics)', url: 'https://news.qq.com/rain/a/20250108A0A94U00'},
      {label: '腾讯新闻 (Tencent News) — “被百万愤怒读者玩成了一场饭圈行为艺术” (detailed blow-by-blow of the vote war)', url: 'https://news.qq.com/rain/a/20250117A09S4000'},
      {label: 'r/ReverendInsanity — “Vote for Reverend insanity 仙工开物 on the Qidian Chinese app” (fan voting guide)', url: 'https://www.reddit.com/r/ReverendInsanity/comments/1ht2doi/vote_for_reverend_insanity_%E4%BB%99%E5%B7%A5%E5%BC%80%E7%89%A9_on_the_qidian/'},
      {label: 'r/ReverendInsanity — “[Gu Zhen Ren Author’s Note for New Year] 2025, hello!” (translated author’s note)', url: 'https://www.reddit.com/r/ReverendInsanity/comments/1hsdcvj/gu_zhen_ren_authors_note_for_new_year_2025_hello/'},
      {label: 'Wikipedia — “Reverend Insanity” (ban context and vote summary)', url: 'https://en.wikipedia.org/wiki/Reverend_Insanity'}
    ],
    related: ['gu-zhen-ren', 'articles-the-hiatus-letter', 'community-omniarch']
  },
  {
    slug: 'articles-infinite-bloodcore-profile',
    title: 'Infinite Bloodcore: The Novel Gu Zhen Ren Wrote With Everything Except Fang Yuan',
    author: 'The Omniarch',
    dek: 'Between the ban that erased Reverend Insanity and the vote that made Xian Gong Kai Wu famous, Gu Zhen Ren spent four years writing a shipwreck survival epic with a moral knight for a protagonist — the strangest, least-discussed book of his career.',
    date: '2026-11-23',
    dateLabel: 'November 23, 2026',
    tags: ['Infinite Bloodcore', 'Gu Zhen Ren', 'Author Updates'],
    cover: '/assets/inline/infinite-bloodcore-cover.jpg',
    coverCredit: 'Cover art: Infinite Bloodcore (无限血核), official Qidian book listing — reproduced here for identification and commentary.',
    coverCaption: 'Infinite Bloodcore (无限血核), serialized 2020–2024 — the Western-fantasy survival epic Gu Zhen Ren wrote in the gap between Reverend Insanity’s ban and Xian Gong Kai Wu.',
    excerpt: 'Most readers who know Gu Zhen Ren know him for Reverend Insanity, and some now know him for Xian Gong Kai Wu. Almost nobody talks about the book he wrote in between: a four-year, 3.1-million-character survival epic about a shipwrecked knight who refuses to stop being decent.',
    body: [
      '<p>When <em>Reverend Insanity</em> was pulled from Qidian in 2019, Gu Zhen Ren did not quietly retire the pen name and vanish, and he did not try to write a safer version of the same book. He did something harder to explain: he built an entirely different novel, in a different genre, with a protagonist who is in almost every way Fang Yuan’s opposite. The book was <strong><em>Infinite Bloodcore</em></strong> (无限血核), serialized from 2020 to 2024, and it remains the least-discussed major chapter of his career — overshadowed on one side by the novel that made him infamous and on the other by the one that would eventually make him, improbably, a 20th-anniversary poll winner.</p>',

      '<h3>A knight, not a schemer</h3>',
      '<p>The premise could not be further from a five-hundred-year revenge plot built on gu worms and betrayal. <em>Infinite Bloodcore</em> opens with <strong>Zhen Jin</strong>, a young <a href="https://infinite-bloodcore.fandom.com/wiki/Zhen_Jin" target="_blank" rel="noopener noreferrer">Templar Knight</a> of the Bai Zhen Clan in the Sheng Ming Empire, shipwrecked and stripped of his memories on a hostile, monster-infested island. He does not remember his own past, but he remembers — or simply refuses to abandon — his code: fairness, duty, the refusal to lie even when lying would be easier. He spends the opening volume trying to hold a camp of desperate castaways together under that code while something else complicates the picture considerably: Zhen Jin is secretly able to transform into a beast, a power he has to hide from the very people trusting him as their decent, upstanding leader. An early chapter has him talking himself through the fear of discovery in the third person: <em>“I am a leader, I will lead these people off this island. Regardless of how they regard me, I will practice my knightly principles.”</em> His companion through all of it, <strong>Zi Di</strong> — eventually his wife, and the <em>only</em> female lead Gu Zhen Ren has ever written across his bibliography — keeps him alive through blood transfusions, improvised medicine, and a loyalty that never requires him to be anything other than what he claims to be.</p>',
      '<p>The worldbuilding leans deliberately Western: a human empire ruled by a demigod emperor, a nobility stratified into baron, viscount, count and up, other sentient species sharing the setting (one castaway is noted to have “a rich life experience as a goblin”), and a magic-and-bloodline power system that has nothing to do with Gu Dao or Immortal Gu at all. None of it reads like a xianxia writer dabbling. According to the author’s own account, the book’s outline took two months to plan and five or six revision passes before the first chapter went up, drawing on research into biology, wilderness survival and European historical settings — an unusually heavy prep cycle for a web serial.</p>',

      '<h3>The deliberate opposite of Fang Yuan</h3>',
      '<p>Fans who picked up <em>Infinite Bloodcore</em> expecting Fang Yuan in a new coat quickly discovered it was not built to deliver that. One of the earliest and most-cited defenses of the book, <a href="https://www.reddit.com/r/ReverendInsanity/comments/mjx3ux/why_you_should_give_infinite_bloodcore_a_try/" target="_blank" rel="noopener noreferrer">“Why you should give Infinite BloodCore a try”</a>, put the contrast plainly: <em>“Unlike RI, IB does not have a villainous MC like Fang Yuan… there is instead a much greater focus on morality. The brilliance of IB comes from viewing how even the most seemingly rigidly moralistic human personalities can change when forced against the wall by cold rationalism… Where RI focuses on the individual, IB is about the group. Where RI had a relatively cliched ‘dog eat dog’ Xianxia world, IB examines a much more nuanced and realistic world.”</em> The same poster was careful to add what became the standard disclaimer for anyone recommending the book ever since: <em>“I won’t pretend that IB is a continuation of RI. It’s not. It differs in ideas and execution.”</em></p>',
      '<p>The experimentation went beyond theme. Later readers who finished the whole run noted that <a href="https://www.reddit.com/r/ReverendInsanity/comments/1qlds0o/infinite_bloodcore_translation_complete/" target="_blank" rel="noopener noreferrer">Gu Zhen Ren structured its two books in entirely different registers</a> — the first volume written like a movie script tracking one tight survival scenario, the second restructured into a multiple-point-of-view group drama. “Gu Zhenren wanted to create something new, something different, something that went against the three golden rules of webnovel writing,” one retrospective review summarized. “He wanted to improve as a writer, and as such, was highly experimental with his writing style.”</p>',

      '<h3>A slow burn that lost readers before it won them back</h3>',
      '<p>The experiment cost the book readers, at least at first. <em>Infinite Bloodcore</em> opens slowly by webnovel standards — heavy on environmental description, survival logistics and internal moral debate, light on the schemes and power escalation that hooked <em>Reverend Insanity</em>’s audience in its first chapters. A <a href="https://www.reddit.com/r/ReverendInsanity/comments/zh4o4n/infinite_bloodcore/" target="_blank" rel="noopener noreferrer">2022 discussion thread</a> captured the split verdict in real time: one reader called the opening “as slow as it can be but good at the same time,” while another admitted bluntly, “It starts, feels and probably will be your generic chinese novels… trying to justify random power ups of MC by ‘amnesia’… such a bad writing.” A third pushed back with the line that would end up defining the book’s entire reputation: “have some patience[,] the author is still the same man who [made] RI.”</p>',
      '<p>Patience, it turned out, was the right call for a meaningful slice of the audience. By the time the full translation wrapped, one reader called it flatly <a href="https://www.reddit.com/r/ReverendInsanity/comments/1qlds0o/infinite_bloodcore_translation_complete/" target="_blank" rel="noopener noreferrer">“a masterpiece, a 10/10 novel that everyone should read, and Gu Zhenren’s best literary work of his career”</a> — going so far as to suggest the author “should just go into traditional publishing.” Others were more measured but still generous: “It cant really compare to RI, but on its own its pretty decent,” read one typical assessment, while another reader who had read <em>Reverend Insanity</em> four times over insisted “I don’t know why everyone calls it mid… infinite blood core is good.” The consensus that emerged was less a ranking than a boundary: judged as a sequel to Fang Yuan, it disappoints by design; judged as its own book, a meaningful share of readers rate it among the author’s best work.</p>',

      '<h3>What the numbers say</h3>',
      '<p>On the Chinese side, <a href="https://www.qidiantu.com/info/1013607299" target="_blank" rel="noopener noreferrer">Qidian’s own book-data listings</a> show <em>Infinite Bloodcore</em> finishing at roughly 3.14 million characters, with over 70,000 “true fans,” north of 1.2 million total collections and a “精品” (featured/quality) badge the book earned during its run — solid numbers for a book written under the shadow of its author’s most famous work being erased. They are also, pointedly, smaller numbers than <em>Reverend Insanity</em> ever put up, and the book’s own update history shows the strain behind them: data aggregator analysis found a serialization pocked with leave-of-absence notices, a steep slowdown in 2021 down to roughly 240,000 characters for the year, and chapters later tagged with the character “修” (“revised”) — all consistent with the same health struggles the author would eventually describe in detail years later in <a href="/wiki/articles-the-hiatus-letter">his 2026 hiatus letter</a>. <em>Infinite Bloodcore</em> was never a side project written in comfort; it was written by someone rebuilding a career and a sense of purpose at the same time, one strained update at a time.</p>',

      '<h3>Where it leads</h3>',
      '<p>Gu Zhen Ren closed out <em>Infinite Bloodcore</em> in April 2024 and moved directly into his next serialization, <em>Xian Gong Kai Wu</em> (仙工开物) — the book that, less than a year later, would be swept to an improbable first-place finish in <a href="/wiki/articles-the-vote-that-wasnt-about-the-book">Qidian’s 20th-anniversary “greatest work” vote</a>, not because it had out-written four million characters of competition, but because it was the only vessel left standing for a fandom that still wanted to vote for <em>Reverend Insanity</em>. <em>Infinite Bloodcore</em> sits quietly in between those two headline-grabbing chapters of the author’s story — unbanned, uncontroversial, un-viral, and, to the readers who actually finished it, one of the most interesting things he has ever written. It never tried to be Fang Yuan again. Most of its fans, eventually, stopped wanting it to.</p>'
    ],
    sources: [
      {label: 'Infinite Bloodcore Wiki (Fandom) — Zhen Jin character profile', url: 'https://infinite-bloodcore.fandom.com/wiki/Zhen_Jin'},
      {label: 'r/ReverendInsanity — "Why you should give Infinite BloodCore a try" (2021)', url: 'https://www.reddit.com/r/ReverendInsanity/comments/mjx3ux/why_you_should_give_infinite_bloodcore_a_try/'},
      {label: 'r/ReverendInsanity — "infinite bloodcore" discussion thread (2022)', url: 'https://www.reddit.com/r/ReverendInsanity/comments/zh4o4n/infinite_bloodcore/'},
      {label: 'r/ReverendInsanity — "Infinite Bloodcore Translation Complete" (retrospective review)', url: 'https://www.reddit.com/r/ReverendInsanity/comments/1qlds0o/infinite_bloodcore_translation_complete/'},
      {label: '起点图 (Qidiantu) — Infinite Bloodcore book-data listing', url: 'https://www.qidiantu.com/info/1013607299'},
      {label: '知乎 (Zhihu) — "6本被封！爆火的小说成禁书！蛊真人的更新统计" (update-history analysis)', url: 'https://zhuanlan.zhihu.com/p/2010732379464021617'}
    ],
    related: ['gu-zhen-ren', 'articles-the-hiatus-letter', 'articles-the-vote-that-wasnt-about-the-book']
  },
  {
    slug: 'articles-mythbusting-gu-zhen-ren-rumors',
    title: 'Mythbusting Gu Zhen Ren: Six Rumors the Tieba Faithful Keep Having to Debunk',
    author: 'The Omniarch',
    dek: 'When an author and his most famous book both get erased from search results, the vacuum fills with something — and for Reverend Insanity, it filled with secret endings, Japanese knockoffs, and a conspiracy theory involving the author of Soul Land.',
    date: '2026-11-23',
    dateLabel: 'November 23, 2026',
    tags: ['Mythbusting', 'Community', 'Gu Zhen Ren'],
    cover: '/assets/inline/gu-zhen-ren-search-blocked.jpg',
    coverCredit: 'Screenshot: a Baidu search for "蛊真人" ("Gu Zhen Ren"), illustrating how thoroughly the name has been scrubbed from mainstream Chinese search results — reproduced here for identification and commentary.',
    coverCaption: 'Search "蛊真人" on Baidu and you will not find the author or his banned novel at all — a vacuum that six years of rumors have been happy to fill instead.',
    excerpt: 'Type the author’s name into a mainstream Chinese search engine and nothing useful comes back. Into that silence, the fandom has poured secret endings, a Japanese knockoff, a Soul Land grudge theory, and more — Baidu Tieba’s own moderators have spent years quietly debunking all of it. Here is the ledger.',
    body: [
      '<p>Search “蛊真人” — Gu Zhen Ren’s own pen name — on Baidu, and the results come back almost entirely unrelated: a CCTV documentary about Miao ethnic minority gu-poison folklore, a totally different news story about a hacked social media account, nothing about the author or the banned novel that made his name. A <a href="https://zhuanlan.zhihu.com/p/2010732379464021617" target="_blank" rel="noopener noreferrer">2026 Zhihu analysis</a> that tried to run the same search came away with the same conclusion: “search engines have basically blacklisted or redirected the term entirely.” When the official record goes this quiet, a fandom does not stay quiet along with it — it starts filling the silence with its own guesses, and some of those guesses have had six years to calcify into things people now repeat as fact. Reverend Insanity’s own Baidu Tieba forum, 蛊真人吧, has spent years running its own informal fact-check desk against exactly this problem. Here is a tour through the rumor mill, and what actually holds up.</p>',

      '<h3>Myth #1: “It just got unbanned” (it did not — you are thinking of the overseas listing)</h3>',
      '<p>This is the most persistent rumor going, and it resurfaces every few months with a fresh wave of excited TikTok and Douyin videos. The confusion traces back to a real event: the English-language Qidian International listing of the novel went offline around January 2025 and was quietly restored months later, by most Tieba accounts’ reckoning sometime around September 2025. A detailed Tieba post dedicated specifically to killing this rumor laid out the timeline bluntly: the overseas listing had already been back for five or six months by the time certain bloggers started breathlessly reposting it as breaking news, citing a comment thread where a reader had already written “he’s back” months earlier. The mainland Chinese original — the actual <em>Reverend Insanity</em>, under its actual Chinese title — remains exactly where it has been since 2019: delisted, unrestorable without a government reversal, and not coming back because an overseas mirror flickered on and off. <strong>Verdict: false, by conflation.</strong> Something real happened; it just was not the thing people think happened, and it did not happen to the version of the book most fans actually care about.</p>',

      '<h3>Myth #2: Soul Land’s author got Reverend Insanity banned out of jealousy</h3>',
      '<p>This one shows up constantly in English-language discussion too, usually some version of: Tang Jia San Shao (唐家三少), author of the mega-hit <em>Soul Land</em> and a member of a cultural-policy advisory body, allegedly used his position to get a rival author’s book banned. It is a satisfying story — a literal industry titan, personally jealous, pulling government strings against a smaller writer. It is also a rumor the Tieba forum itself lists explicitly among the myths its own curated debunking-video playlist exists to kill, right alongside “will the protagonist get swapped partway through” and “is a side character based on the author’s real daughter.” Even fans repeating the theory on <a href="https://www.reddit.com/r/ReverendInsanity/comments/1g4hqu5/reverend_insanity_real_update/" target="_blank" rel="noopener noreferrer">r/ReverendInsanity</a> tend to hedge it themselves — “these are only rumors, I hate to be the one bringing them.” The documented reason for the ban is both less personal and far larger in scope: <em>Reverend Insanity</em> was one title among well over a million caught in 2019’s nationwide Jingwang (净网) web-fiction purge, officially flagged for “unhealthy values of violence, cruelty, and extreme individualism” — the same sweep that hit dozens of other dark-themed xianxia novels with no connection to Tang Jia San Shao at all. <strong>Verdict: unproven, and almost certainly a coincidence mistaken for a conspiracy.</strong></p>',

      '<h3>Myth #3: The author secretly already finished writing the ending</h3>',
      '<p>A durable piece of hopeful fan logic goes like this: Gu Zhen Ren surely wrote far ahead of where the ban caught him, so the actual ending of <em>Reverend Insanity</em> already exists somewhere, finished, just waiting for the ban to lift. It would be a nice thing to believe. The author has said, on the record, that it is not true. In a 10th-anniversary author Q&A hosted on Tieba, a reader asked directly whether he was continuing to write the book in secret. His answer was unambiguous: <em>“没有写”</em> — “Not writing it.” He went further, explicitly ruling out the stronger version of the rumor too: <em>“结局早就定好了，但存稿只有一点点，不存在所谓的‘早就写好了只是发不了’”</em> — “The ending was decided long ago, but I only have a small amount banked; there is no such thing as ‘it was already finished, it just can’t be published.’” <strong>Verdict: busted, in the author’s own words.</strong> The ending exists as an outline in his head, not as a stash of unpublished chapters in a drawer.</p>',

      '<h3>Myth #4: “Ten Venerables team up to fight Fang Yuan” in one grand final battle</h3>',
      '<p>This one is almost charming, because it is a rumor born entirely from fans over-reading a real interview answer. When asked in a Tieba Q&A whether a particular Gu would matter in the endgame, Gu Zhen Ren mentioned it related to “the final refinement of the Immortal Gu, and to the whole world ultimately challenging the final boss, Fang Yuan” — and from that single phrase, “the whole world challenges Fang Yuan,” the fandom extrapolated a specific, highly quotable mental image: all ten of the series’ Venerables teaming up for one climactic team fight. The author has had to shoot this down twice in the same interview thread, appending the same note both times: <em>“这里并非所谓的‘十尊战方源’，请勿谣传”</em> — “this is not the so-called ‘Ten Venerables vs. Fang Yuan,’ please do not spread this as rumor.” <strong>Verdict: busted by the author, directly, twice, in writing.</strong> The ending does involve a world-scale confrontation; it was never confirmed to be that specific ten-on-one shape.</p>',

      '<h3>Myth #5: Reverend Insanity got “reskinned” and secretly republished in Japan</h3>',
      '<p>Among the stranger rumors to go viral: a 2026 video claiming <em>Reverend Insanity</em> had been quietly relaunched on a Japanese platform under Kadokawa, with Fang Yuan renamed “Ryan” and the Spring Autumn Cicada Gu rebranded as something called “Nishi,” implying the novel had found a sneaky backdoor republication overseas by swapping out every identifying name. The claim spread far enough on Bilibili to need its own direct rebuttal video, explicitly titled as a debunking (“直接辟谣”) of the reskin story. No such Kadokawa edition exists. <strong>Verdict: false</strong> — though it says something about how starved this fandom is for good news that a claim this specific could spread at all before anyone checked it.</p>',

      '<h3>Myth #6: The ban happened in 2020, not 2019</h3>',
      '<p>A smaller, more forgivable mix-up: because Gu Zhen Ren’s most widely quoted reflection on the ban — the 2020 preface describing his depressive episode — is dated 2020, some retellings online have started citing 2020 as the year the novel itself was pulled. The removal itself happened in 2019, during the Jingwang crackdown; 2020 is simply when the author wrote about having survived the year before. <strong>Verdict: true date is 2019</strong> — a one-year drift that keeps creeping into casual summaries, including, occasionally, this encyclopedia’s own early drafts.</p>',

      '<h3>Why the myths keep coming back</h3>',
      '<p>None of this is unique to Reverend Insanity — every piece of media with an absent creator and a censored record develops its own folklore. What is unusual here is how actively the fandom has had to do the debunking itself, with no publisher, no official social account until recently, and for years no search engine willing to even surface the conversation. The Tieba forum’s own curated “rumor-debunking” video playlist exists for exactly this reason: when the official channels go silent, someone has to be the one saying, patiently, for the sixth time, no, that is not what happened. It is a strange kind of fan labor — not building new lore, but guarding the actual, confirmed version of events against a vacuum that never stops trying to fill itself with something more exciting.</p>'
    ],
    sources: [
      {label: '百度贴吧 — "关于海外版《蛊真人》‘解封’一事" (overseas listing timeline, rumor correction)', url: 'https://tieba.baidu.com/p/10533022009'},
      {label: '百度贴吧 — "（2022.12.15）《蛊真人》十周年相关访谈" (author Q&A: no secret ending, "Ten Venerables" denial)', url: 'https://tieba.baidu.com/p/9226427897'},
      {label: '百度贴吧 — "【情报】书外的作者访谈、书友回答汇总" (compiled author-interview myth corrections)', url: 'https://tieba.baidu.com/p/9086632794'},
      {label: 'Bilibili — "蛊真人作者书外透露：蛊真人还能完结吗？" (curated rumor list: Tang Jia San Shao theory, protagonist-swap theory, author\'s-daughter theory)', url: 'https://www.bilibili.com/video/BV1ZmWmeUE8P/'},
      {label: 'Bilibili — "《蛊真人》换皮登上日本角川平台…直接辟谣！" (Japanese "reskin" rumor and its debunking)', url: 'https://www.bilibili.com/video/BV11bW96xEjK/'},
      {label: '知乎 (Zhihu) — "6本被封！爆火的小说成禁书！蛊真人的更新统计" (search-engine blackout observation)', url: 'https://zhuanlan.zhihu.com/p/2010732379464021617'},
      {label: 'r/ReverendInsanity — "Reverend insanity real update" (Tang Jia San Shao theory discussed, hedged as rumor)', url: 'https://www.reddit.com/r/ReverendInsanity/comments/1g4hqu5/reverend_insanity_real_update/'},
      {label: 'Wikipedia — "Reverend Insanity" (2019 Jingwang ban context)', url: 'https://en.wikipedia.org/wiki/Reverend_Insanity'}
    ],
    related: ['gu-zhen-ren', 'articles-the-hiatus-letter', 'articles-the-vote-that-wasnt-about-the-book']
  },
  {
    slug: 'articles-the-perfect-revision-satire',
    title: 'SATIRE: Someone on Tieba Wrote the “Perfect Revision” of Reverend Insanity. It Exists Only in His Dreams. Literally.',
    spoiler: 'This article is a commentary on a piece of fan satire. It describes no real changes to the novel. Contains spoilers for Xie Hanmo\u2019s established storyline.',
    author: 'The Omniarch',
    dek: 'A detailed, plausible, utterly fake announcement once swept through 蛊真人吧 claiming the author had quietly released a definitive revised edition — plot holes filled, side stories canonized, logic errors fixed. The tenth and final line gave the joke away.',
    date: '2026-11-23',
    dateLabel: 'November 23, 2026',
    tags: ['Satire', 'Fan Culture', 'Humor'],
    cover: '/assets/inline/gu-zhen-ren-dream-revision-satire.jpg',
    coverCredit: 'Illustration commissioned for this article, depicting the satirical post\u2019s own punchline: a revision that exists \u201cexclusively in my dreams.\u201d',
    coverCaption: 'Where, according to the joke itself, the only fully revised edition of Reverend Insanity has ever been published.',
    excerpt: 'A Tieba post titled simply \u201cHello everyone, I am Gu Zhen Ren\u201d once described, in loving nine-point detail, the definitive revised edition of Reverend Insanity \u2014 plot holes patched, side stories folded into canon, a beloved character\u2019s backstory deepened. Point ten revealed it was all a joke. This is not news. It is the fandom\u2019s funniest coping mechanism, and it deserves to be read as exactly that.',
    body: [
      '<p><strong>Before anything else: nothing in this article happened.</strong> <em>Reverend Insanity</em> has not been revised. No new edition exists. The author has not quietly fixed its plot holes or rewritten its weaker volumes. What follows is a close reading of a piece of fan satire \u2014 a joke post, built with real craftsmanship, that a meaningful number of readers on Baidu Tieba\u2019s 蛊真人吧 forum have nonetheless spent years half-sharing as though it might be true. It deserves to be documented precisely because of how well it worked, and precisely because this encyclopedia does not want to be the next site that forgets to mention the part where it is a joke.</p>',

      '<h3>The setup</h3>',
      '<p>The post in question is titled, with perfect deadpan mimicry of the author\u2019s real voice, <em>\u201c大家好，我是蛊真人\u201d</em> \u2014 \u201cHello everyone, I am Gu Zhen Ren.\u201d It opens exactly the way a genuine author\u2019s-note announcement would: <em>\u201cAfter years of deliberation, reflection and writing, I have completed the revised edition of Reverend Insanity. This is the first revision this work has undergone in recent years. The revision was done from beginning to end, reviewing and revising every single sentence.\u201d</em> From there it lists its changes in the exact clipped, numbered format Gu Zhen Ren actually uses in his real author\u2019s notes \u2014 which is precisely what makes the bit land.</p>',

      '<h3>The fake announcement, point by point</h3>',
      '<p>The joke commits fully to its own premise. Among the claimed revisions: the main storyline\u2019s key plot points are kept intact (point 1); a round of \u201cpit-filling\u201d patches major unresolved plot threads, removes redundant ones, and clarifies others (point 2); original setting details get minor adjustments, and \u201ca large number of logic and math problems\u201d are resolved (point 3); the prose receives a general polish (point 4). Further down the list, the side stories <em>Wild and Savage</em> (parts 1\u20134) and <em>Defeated Under the Sword: Li Huang\u2019s Tale</em> are folded into official canon after their own revision pass, alongside brand-new extras for several Venerables and for Xie Hanmo, Fang Yuan\u2019s wife (point 8). Point 9 delivers the mock-authoritative verdict: <em>\u201cFrom my perspective as the author, this is now the final, definitive version of Reverend Insanity.\u201d</em></p>',
      '<p>Then comes point 10, and the entire bit: <em>\u201cCurrently exclusively published in my dreams. The old edition has been taken down; the new edition has been released all at once.\u201d</em> 独家发布在我的梦里 \u2014 \u201cexclusively released in my dreams.\u201d The old version, in this telling, is not even being quietly phased out; it has been retroactively un-published from a dream that nobody else can read. It is, structurally, a perfect joke: nine paragraphs of completely plausible craftsmanship engineered purely to make the tenth line\u2019s absurdity land harder.</p>',

      '<h3>The fandom played along \u2014 and that is the real story</h3>',
      '<p>What makes this worth writing about is not the original joke but what happened underneath it. Commenters did not just laugh and move on; they wrote fan fiction <em>about</em> the fake revision, describing its contents as though they had already read it. \u201cI\u2019ve already read the revised edition in advance, let me briefly describe what\u2019s changed,\u201d one reply began, before inventing an entirely new layer of fictional detail: that the revision trims volumes one through three along with five and six, while greatly expanding volume four\u2019s immortal-zombie arc to sharpen the story\u2019s pacing around its best material \u2014 and, in an aside clearly engineered to make long-time readers feel something, \u201crevealing\u201d that Xie Hanmo\u2019s past-life backstory was secretly different than canon: not a white-scaled mermaid at all, but a red-scaled one who used a Transformation Dao Gu to disguise herself, with a tragic fate once the deception was discovered. Another reply added only: <em>\u201cI\u2019ve read it. I was deeply shaken after finishing the revised edition.\u201d</em> None of this exists. All of it was written collaboratively, as play, by readers building out a more satisfying version of a story they cannot currently have any real new version of at all.</p>',
      '<p>Read that way, the joke is not really about mocking the author \u2014 it is a wish list wearing a punchline as a disguise. Every specific change the satire invents is a real, commonly cited complaint about the actual book: the early volumes do run long and uneven; the fifth and sixth volumes are the ones longtime readers most often say could be tightened; the fourth volume\u2019s immortal-zombie siege is widely considered one of the strongest stretches in the entire novel; and Xie Hanmo, a quiet, underused figure in the actual text, is exactly the kind of character fans keep wishing had gotten more page time and a deeper arc. The fake revision is a crowdsourced fantasy edit of the book the fandom already loves, built collectively, entirely out loud, entirely in jest \u2014 and entirely because the real author cannot legally publish a real revision of a book the government will not let back onto any Chinese platform.</p>',

      '<h3>Why this encyclopedia is covering a joke as a joke</h3>',
      '<p>There is a version of this subject that gets written up irresponsibly \u2014 stripped of its punchline, screenshotted out of context, recirculated as \u201cbreaking: Gu Zhen Ren secretly released revised Reverend Insanity,\u201d exactly the kind of misinformation <a href="/wiki/articles-mythbusting-gu-zhen-ren-rumors">this encyclopedia\u2019s own mythbusting piece</a> exists to push back against. The honest version of the story is funnier anyway: a fandom starved of any real update on its favorite book got together and wrote the update it wanted, gave it a joke ending so nobody could mistake it for real, and then kept extending the bit in the replies purely because it felt good to imagine, for a minute, that someone had actually gone back and fixed everything. No one has. The old version has not been taken down. The new version was never released. It is still, by the joke\u2019s own admission, sitting exactly where it was always going to stay \u2014 in somebody\u2019s dream.</p>'
    ],
    sources: [
      {label: '百度贴吧 — "大家好，我是蛊真人" (the original satirical "revision" post and fan reply-fiction)', url: 'https://tieba.baidu.com/p/9016319405'}
    ],
    related: ['articles-mythbusting-gu-zhen-ren-rumors', 'gu-zhen-ren', 'community-omniarch']
  }
  /* Add future articles above this line, following the template at the top of this file. */
];

/* Opening-chapter essays and community context; dates are publication dates, not event dates. */
window.OMNIARCH_NEWS = window.OMNIARCH_NEWS.concat([
  {
    "slug": "articles-fang-yuan-second-life",
    "title": "Why Fang Yuan’s Second Life Starts With a Disadvantage",
    "author": "AI-assisted editorial draft",
    "dek": "His memories promise an advantage; his young body and limited resources immediately put that promise under pressure.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Character",
      "Opening chapters"
    ],
    "cover": "/assets/inline/liu-guanyi-fang-yuan.webp",
    "coverCredit": "Illustration: Fang Yuan; art by Liu Guanyi",
    "excerpt": "His memories promise an advantage; his young body and limited resources immediately put that promise under pressure.",
    "spoiler": "Contains spoilers through Chapter 1.",
    "body": [
      "<p>Fang Yuan returns to Qing Mao Mountain with memories of five hundred years, but he does not return with the power he had at the siege. His experience and his present circumstances belong to different scales. That mismatch is the engine of the opening.</p>",
      "<h3>Experience is not a shortcut</h3>",
      "<p>He knows people, places and possibilities that his classmates do not. Yet knowledge cannot by itself open an aperture, buy resources or persuade a clan to overlook suspicious behavior. He must work through the same institutions as everyone else.</p>",
      "<h3>A protagonist who remembers</h3>",
      "<p>The rebirth premise makes ordinary scenes double as comparisons between two lives. We watch a teenager in a classroom, but we also follow someone measuring the scene against a long history that nobody around him can see.</p>"
    ],
    "sources": [
      {
        "label": "The Omniarch Translations — Chapter 1",
        "url": "/reader/chapter-1/"
      }
    ],
    "related": [
      "fang-yuan"
    ]
  },
  {
    "slug": "articles-spring-autumn-cicada-cost",
    "title": "The Spring Autumn Cicada Is More Than a Reset Button",
    "author": "AI-assisted editorial draft",
    "dek": "The opening miracle comes with a cost, making time reversal a dangerous premise rather than an easy escape.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Gu",
      "Opening chapters"
    ],
    "cover": "/assets/inline/art-spring-autumn-cicada.webp",
    "coverCredit": "Illustration: Spring Autumn Cicada; art by mc人祖",
    "excerpt": "The opening miracle comes with a cost, making time reversal a dangerous premise rather than an easy escape.",
    "spoiler": "Contains spoilers through Chapter 2.",
    "body": [
      "<p>The first chapter begins with Fang Yuan surrounded and ends with an extraordinary reversal. The Spring Autumn Cicada sends him back to his youth, allowing the story to begin after what looks like a final defeat.</p>",
      "<h3>A price attached to return</h3>",
      "<p>Chapter 2 explains that using the Gu costs the user’s life, body and cultivation. The return therefore cannot be treated as a free correction: an enormous investment and the life built around it have been spent.</p>",
      "<h3>A new kind of suspense</h3>",
      "<p>Rather than asking only whether Fang Yuan will win, the opening asks how he will use a second chance. The Cicada introduces time as a resource and a burden, not merely a spectacle.</p>"
    ],
    "sources": [
      {
        "label": "The Omniarch Translations — Chapter 2",
        "url": "/reader/chapter-2/"
      }
    ],
    "related": [
      "spring-autumn-cicada"
    ]
  },
  {
    "slug": "articles-fang-zheng-brother",
    "title": "Fang Zheng and the Weight of Being the Other Twin",
    "author": "AI-assisted editorial draft",
    "dek": "The brothers’ resemblance makes their different standing within the clan especially revealing.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Character",
      "Opening chapters"
    ],
    "cover": "/assets/inline/art-fang-zheng.webp",
    "coverCredit": "Illustration: Fang Zheng; art by mc人祖",
    "excerpt": "The brothers’ resemblance makes their different standing within the clan especially revealing.",
    "spoiler": "Contains spoilers through Chapter 6.",
    "body": [
      "<p>Fang Yuan and Fang Zheng are twins, but the clan does not treat their futures as interchangeable. The aperture test places them on sharply different trajectories: Fang Yuan is measured at grade C, while Fang Zheng receives grade A.</p>",
      "<h3>From comparison to expectation</h3>",
      "<p>The result changes how others look at Fang Zheng. A high aptitude attracts attention and investment, but it also places him inside a network of expectations. What looks like recognition can become a demand to live up to a role.</p>",
      "<h3>Why the contrast matters</h3>",
      "<p>Their similar faces make the difference in treatment harder to miss. The brothers are useful foils not because one has a simple moral monopoly, but because their different experiences expose how the clan distributes status and opportunity.</p>"
    ],
    "sources": [
      {
        "label": "The Omniarch Translations — Chapter 6",
        "url": "/reader/chapter-6/"
      }
    ],
    "related": [
      "fang-zheng"
    ]
  },
  {
    "slug": "articles-aperture-opening",
    "title": "The Aperture Ceremony: A Coming of Age With Consequences",
    "author": "AI-assisted editorial draft",
    "dek": "A ritual of hope is also a public measurement of who the clan considers worth investing in.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Worldbuilding",
      "Opening chapters"
    ],
    "cover": "/assets/inline/qing-mao-mountain.webp",
    "coverCredit": "Illustration: Qing Mao Mountain; artist not credited",
    "excerpt": "A ritual of hope is also a public measurement of who the clan considers worth investing in.",
    "spoiler": "Contains spoilers through Chapter 5.",
    "body": [
      "<p>The aperture-opening ceremony gathers the clan’s young people for a test that will shape their place in Gu Yue society. As they move through the field, Hope Gu help open the aperture that makes cultivation possible.</p>",
      "<h3>An invisible resource becomes public</h3>",
      "<p>What the test reveals is not just a private talent. Aptitude is announced and compared, turning an individual result into a matter of public expectation. Family ambitions and clan interests meet in a single ceremony.</p>",
      "<h3>Hope and hierarchy</h3>",
      "<p>The imagery is hopeful, but the outcome is unequal. The ceremony helps explain how a community can celebrate everyone’s beginning while already dividing its resources according to their apparent prospects.</p>"
    ],
    "sources": [
      {
        "label": "The Omniarch Translations — Chapter 5",
        "url": "/reader/chapter-5/"
      }
    ],
    "related": [
      "aperture-opening-ceremony"
    ]
  },
  {
    "slug": "articles-aptitude-grades",
    "title": "What Aptitude Grades Actually Mean in the Opening",
    "author": "AI-assisted editorial draft",
    "dek": "Grades matter, but the opening chapters show why aptitude is not the same thing as a complete person.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Worldbuilding",
      "Opening chapters"
    ],
    "cover": "/assets/inline/qing-mao-mountain.webp",
    "coverCredit": "Illustration: Qing Mao Mountain; artist not credited",
    "excerpt": "Grades matter, but the opening chapters show why aptitude is not the same thing as a complete person.",
    "spoiler": "Contains spoilers through Chapter 6.",
    "body": [
      "<p>The clan’s aptitude test assigns grades that help predict cultivation potential. Fang Yuan’s grade C and Fang Zheng’s grade A become more than technical measurements: they change the attention each brother receives.</p>",
      "<h3>The size of a reserve</h3>",
      "<p>In the early explanation of cultivation, aptitude is associated with the amount of primeval essence a Gu Master can hold. A larger reserve affects how much energy is available for training and using Gu.</p>",
      "<h3>A number is not a verdict</h3>",
      "<p>The test measures a property of the aperture, not wisdom, kindness or experience. Reading the grade as a social label as well as a mechanical limit makes the brothers’ different reception more meaningful.</p>"
    ],
    "sources": [
      {
        "label": "The Omniarch Translations — Chapter 6",
        "url": "/reader/chapter-6/"
      }
    ],
    "related": [
      "aptitude-grades"
    ]
  },
  {
    "slug": "articles-primeval-essence",
    "title": "Primeval Essence: The Fuel Behind Gu Cultivation",
    "author": "AI-assisted editorial draft",
    "dek": "A practical introduction to the resource that makes early cultivation feel strategic.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Gu",
      "Opening chapters"
    ],
    "cover": "/assets/inline/art-spring-autumn-cicada.webp",
    "coverCredit": "Illustration: Spring Autumn Cicada; art by mc人祖",
    "excerpt": "A practical introduction to the resource that makes early cultivation feel strategic.",
    "spoiler": "Contains spoilers through Chapter 10.",
    "body": [
      "<p>Gu Masters rely on primeval essence stored in the aperture. The early chapters introduce it through cultivation lessons and the students’ first attempts to refine Gu, giving a concrete cost to what might otherwise look like effortless magic.</p>",
      "<h3>Capacity and recovery</h3>",
      "<p>The amount a student can hold and the rate at which it recovers matter when a task takes sustained effort. Fang Yuan and Fang Zheng do not begin with the same reserve, so their apparent opportunities differ.</p>",
      "<h3>The value of a limit</h3>",
      "<p>Because power is spent rather than simply declared, decisions acquire a practical dimension. A reader can follow the pressure of limited resources without needing to memorize every future rank or technique.</p>"
    ],
    "sources": [
      {
        "label": "The Omniarch Translations — Chapter 10",
        "url": "/reader/chapter-10/"
      }
    ],
    "related": [
      "primeval-essence"
    ]
  },
  {
    "slug": "articles-primeval-stones",
    "title": "Why Primeval Stones Matter to a Gu Master",
    "author": "AI-assisted editorial draft",
    "dek": "Money, cultivation and scarcity meet in one of the story’s most useful resources.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Worldbuilding",
      "Opening chapters"
    ],
    "cover": "/assets/inline/qing-mao-mountain.webp",
    "coverCredit": "Illustration: Qing Mao Mountain; artist not credited",
    "excerpt": "Money, cultivation and scarcity meet in one of the story’s most useful resources.",
    "spoiler": "Contains spoilers through Chapter 11.",
    "body": [
      "<p>Primeval stones have value in the Gu world, but the opening chapters make them more than ordinary money. They are connected to the resources Gu Masters need for cultivation and help determine which options are within reach.</p>",
      "<h3>The cost of an opportunity</h3>",
      "<p>Fang Yuan’s interest in the Liquor Worm comes with a calculation: refining it will require resources. A promising find is not automatically a usable advantage when the next step carries a cost.</p>",
      "<h3>Economics as suspense</h3>",
      "<p>The stones make inequality visible in small decisions. Who can afford to experiment, recover from a mistake or pursue an opportunity? These questions give the power system an economic texture as well as a magical one.</p>"
    ],
    "sources": [
      {
        "label": "The Omniarch Translations — Chapter 11",
        "url": "/reader/chapter-11/"
      }
    ],
    "related": [
      "primeval-stones"
    ]
  },
  {
    "slug": "articles-moonlight-gu",
    "title": "Moonlight Gu and the Power of Clan Tradition",
    "author": "AI-assisted editorial draft",
    "dek": "A clan’s signature Gu is both a weapon and an expression of institutional control.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Gu",
      "Opening chapters"
    ],
    "cover": "/assets/inline/art-spring-autumn-cicada.webp",
    "coverCredit": "Illustration: Spring Autumn Cicada; art by mc人祖",
    "excerpt": "A clan’s signature Gu is both a weapon and an expression of institutional control.",
    "spoiler": "Contains spoilers through Chapter 10.",
    "body": [
      "<p>Moonlight Gu is closely associated with the Gu Yue Clan. In the opening lessons, the students’ first Gu choices become a way of understanding how the clan trains its next generation.</p>",
      "<h3>More than a family emblem</h3>",
      "<p>A shared technique gives the clan recognizable strengths and a basis for instruction. The Moonlight Gu is not simply a decorative symbol; it belongs to the practical organization of training and power.</p>",
      "<h3>A choice made within a system</h3>",
      "<p>When Fang Yuan considers his options, the familiar choice has institutional support while alternatives may demand extra effort. That contrast shows how personal ambition must negotiate established methods.</p>"
    ],
    "sources": [
      {
        "label": "The Omniarch Translations — Chapter 10",
        "url": "/reader/chapter-10/"
      }
    ],
    "related": [
      "moonlight-gu"
    ]
  },
  {
    "slug": "articles-liquor-worm",
    "title": "The Liquor Worm and the Price of an Early Opportunity",
    "author": "AI-assisted editorial draft",
    "dek": "A mysterious Gu turns a remembered possibility into a problem of timing and resources.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Gu",
      "Opening chapters"
    ],
    "cover": "/assets/inline/art-spring-autumn-cicada.webp",
    "coverCredit": "Illustration: Spring Autumn Cicada; art by mc人祖",
    "excerpt": "A mysterious Gu turns a remembered possibility into a problem of timing and resources.",
    "spoiler": "Contains spoilers through Chapter 11.",
    "body": [
      "<p>Fang Yuan remembers a cave and a treasure associated with the Flower-Wine Monk. The Liquor Worm is important to him not because it guarantees an easy victory, but because his knowledge lets him recognize an opportunity others do not see in the same way.</p>",
      "<h3>Knowing is not possessing</h3>",
      "<p>The early chapters make a distinction between remembering a lead and actually obtaining and refining a Gu. Even the prospect of a useful discovery demands time, resources and a workable plan.</p>",
      "<h3>A small-scale model of strategy</h3>",
      "<p>This is the novel’s larger strategic pattern in miniature: information has value only when it can be acted upon. Fang Yuan must convert memory into an advantage while navigating the constraints of his present life.</p>"
    ],
    "sources": [
      {
        "label": "The Omniarch Translations — Chapter 11",
        "url": "/reader/chapter-11/"
      }
    ],
    "related": [
      "liquor-worm"
    ]
  },
  {
    "slug": "articles-hope-gu-and-ren-zu",
    "title": "Hope Gu: Where a Myth Meets a Classroom",
    "author": "AI-assisted editorial draft",
    "dek": "The Legends of Ren Zu give the aperture ceremony a meaning beyond its technical function.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Ideas",
      "Opening chapters"
    ],
    "cover": "/assets/inline/art-spring-autumn-cicada.webp",
    "coverCredit": "Illustration: Spring Autumn Cicada; art by mc人祖",
    "excerpt": "The Legends of Ren Zu give the aperture ceremony a meaning beyond its technical function.",
    "spoiler": "Contains spoilers through Chapter 5.",
    "body": [
      "<p>In the story told during the aperture ceremony, Hope Gu comes from Ren Zu’s heart. In the ceremony itself, points of light in the flower field help the youths open their apertures. Myth and practice are placed side by side.</p>",
      "<h3>A story within a story</h3>",
      "<p>The legend does not need to be read as a modern scientific explanation. It gives the community a shared language for an experience that is personally important and socially consequential.</p>",
      "<h3>The tension in the image</h3>",
      "<p>Hope opens the way, but it does not erase differences in aptitude or status. That tension gives the symbol force: the same ceremony can represent possibility for the participants and judgment by the clan.</p>"
    ],
    "sources": [
      {
        "label": "The Omniarch Translations — Chapter 5",
        "url": "/reader/chapter-5/"
      }
    ],
    "related": [
      "hope-gu"
    ]
  },
  {
    "slug": "articles-legends-of-ren-zu",
    "title": "How to Read The Legends of Ren Zu",
    "author": "AI-assisted editorial draft",
    "dek": "The embedded mythology can be read as a story, a teaching device and a mirror for the Gu world.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Ideas",
      "Opening chapters"
    ],
    "cover": "/assets/inline/art-spring-autumn-cicada.webp",
    "coverCredit": "Illustration: Spring Autumn Cicada; art by mc人祖",
    "excerpt": "The embedded mythology can be read as a story, a teaching device and a mirror for the Gu world.",
    "spoiler": "Contains spoilers through Chapter 5.",
    "body": [
      "<p>The Legends of Ren Zu introduces figures and Gu in a mythic register distinct from the clan’s everyday routines. In the opening chapters, the tale of Ren Zu and Hope is tied directly to the ceremony the students undergo.</p>",
      "<h3>A fable with consequences</h3>",
      "<p>The legend uses named forces and encounters to dramatize abstract ideas. Its characters and symbols invite interpretation, but the book also lets them remain part of the world’s own storytelling tradition.</p>",
      "<h3>Read the parallels carefully</h3>",
      "<p>A myth may echo Fang Yuan’s situation without being a simple instruction manual for him. The most rewarding approach is to notice both the resemblance and the differences between the fable and the lives around it.</p>"
    ],
    "sources": [
      {
        "label": "The Omniarch Translations — Chapter 5",
        "url": "/reader/chapter-5/"
      }
    ],
    "related": [
      "the-legends-of-ren-zu"
    ]
  },
  {
    "slug": "articles-qing-mao-mountain",
    "title": "Qing Mao Mountain: The Beginning Is a Place",
    "author": "AI-assisted editorial draft",
    "dek": "The mountain is not just a backdrop; it shapes the clan, its resources and its encounters.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Worldbuilding",
      "Opening chapters"
    ],
    "cover": "/assets/inline/qing-mao-mountain.webp",
    "coverCredit": "Illustration: Qing Mao Mountain; artist not credited",
    "excerpt": "The mountain is not just a backdrop; it shapes the clan, its resources and its encounters.",
    "spoiler": "Contains spoilers through Chapter 7.",
    "body": [
      "<p>Qing Mao Mountain gives the opening a bounded landscape. Gu Yue Village is located there, and its neighboring clans and surrounding terrain make the world feel larger than Fang Yuan’s household.</p>",
      "<h3>The landscape has an economy</h3>",
      "<p>Spear bamboo and traveling caravans are details that connect place to material life. The mountain offers resources, but it also implies distance, trade and competition rather than an isolated fantasy stage.</p>",
      "<h3>Why starting small helps</h3>",
      "<p>Beginning with a particular village allows readers to learn the rules through local stakes. The broader world matters because the story first shows how a community survives and assigns power in one place.</p>"
    ],
    "sources": [
      {
        "label": "The Omniarch Translations — Chapter 7",
        "url": "/reader/chapter-7/"
      }
    ],
    "related": [
      "qing-mao-mountain"
    ]
  },
  {
    "slug": "articles-gu-yue-clan",
    "title": "Inside the Gu Yue Clan: Family, Training and Power",
    "author": "AI-assisted editorial draft",
    "dek": "Belonging to the same clan does not mean its members begin on equal terms.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Worldbuilding",
      "Opening chapters"
    ],
    "cover": "/assets/inline/qing-mao-mountain.webp",
    "coverCredit": "Illustration: Qing Mao Mountain; artist not credited",
    "excerpt": "Belonging to the same clan does not mean its members begin on equal terms.",
    "spoiler": "Contains spoilers through Chapter 4.",
    "body": [
      "<p>The Gu Yue Clan is the institution organizing much of Fang Yuan’s early world. Kinship, schooling and cultivation are intertwined: a young person’s prospects are bound up with family connections and the clan’s judgment.</p>",
      "<h3>The clan as support</h3>",
      "<p>The academy and the aperture ceremony give students a shared route into cultivation. Clan traditions provide knowledge and resources that individuals would struggle to assemble alone.</p>",
      "<h3>The clan as constraint</h3>",
      "<p>Support is selective and status matters. Looking at the clan from Fang Yuan’s position shows how collective belonging can offer protection while also requiring obedience and accepting unequal distribution.</p>"
    ],
    "sources": [
      {
        "label": "The Omniarch Translations — Chapter 4",
        "url": "/reader/chapter-4/"
      }
    ],
    "related": [
      "gu-yue-clan"
    ]
  },
  {
    "slug": "articles-academy-and-status",
    "title": "The Academy Is Also a Lesson in Status",
    "author": "AI-assisted editorial draft",
    "dek": "The classroom teaches cultivation, but the students are also learning where they stand.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Ideas",
      "Opening chapters"
    ],
    "cover": "/assets/inline/art-spring-autumn-cicada.webp",
    "coverCredit": "Illustration: Spring Autumn Cicada; art by mc人祖",
    "excerpt": "The classroom teaches cultivation, but the students are also learning where they stand.",
    "spoiler": "Contains spoilers through Chapter 8.",
    "body": [
      "<p>The academy gives the young Gu Yue generation a common setting in which to learn about cultivation and choose their first Gu. On the surface, everyone attends the same institution. Underneath, their prospects are already being sorted.</p>",
      "<h3>Rules are never just rules</h3>",
      "<p>A standardized lesson can serve the clan as a whole, while students bring different family circumstances and aptitudes into the room. The same opportunity may cost one student more than another.</p>",
      "<h3>Reading the room</h3>",
      "<p>Fang Yuan’s unusual perspective makes the academy more than an exposition scene. It becomes a place to observe how authority presents itself and how individuals respond to the rewards and limits it sets.</p>"
    ],
    "sources": [
      {
        "label": "The Omniarch Translations — Chapter 8",
        "url": "/reader/chapter-8/"
      }
    ],
    "related": [
      "gu-yue-clan"
    ]
  },
  {
    "slug": "articles-five-hundred-years",
    "title": "What Five Hundred Years of Memory Changes",
    "author": "AI-assisted editorial draft",
    "dek": "Fang Yuan’s knowledge changes the meaning of familiar faces, but it does not make the future certain.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Character",
      "Opening chapters"
    ],
    "cover": "/assets/inline/liu-guanyi-fang-yuan.webp",
    "coverCredit": "Illustration: Fang Yuan; art by Liu Guanyi",
    "excerpt": "Fang Yuan’s knowledge changes the meaning of familiar faces, but it does not make the future certain.",
    "spoiler": "Contains spoilers through Chapter 2.",
    "body": [
      "<p>Fang Yuan remembers a lifetime that the people around him have not yet lived. His return places past relationships and future possibilities in the same scene, making even a familiar conversation carry two histories.</p>",
      "<h3>Knowledge is uneven</h3>",
      "<p>His memories can guide him toward people and opportunities, but remembering an event is different from controlling the circumstances that produce it. The closer he intervenes, the more important judgment becomes.</p>",
      "<h3>A useful reading question</h3>",
      "<p>When Fang Yuan reacts to a person, ask whether his response belongs to the present encounter or to what he remembers. The gap between those frames is one of the opening’s most productive sources of tension.</p>"
    ],
    "sources": [
      {
        "label": "The Omniarch Translations — Chapter 2",
        "url": "/reader/chapter-2/"
      }
    ],
    "related": [
      "fang-yuan"
    ]
  },
  {
    "slug": "articles-righteous-demonic",
    "title": "Righteous and Demonic: Labels With Social Consequences",
    "author": "AI-assisted editorial draft",
    "dek": "The opening invites readers to examine what moral labels do as well as what they claim to describe.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Ideas",
      "Opening chapters"
    ],
    "cover": "/assets/inline/art-spring-autumn-cicada.webp",
    "coverCredit": "Illustration: Spring Autumn Cicada; art by mc人祖",
    "excerpt": "The opening invites readers to examine what moral labels do as well as what they claim to describe.",
    "spoiler": "Contains spoilers through Chapter 1.",
    "body": [
      "<p>Fang Yuan is introduced as a figure on the demonic path, facing opponents identified with righteous forces. The labels give the siege an immediate moral vocabulary, but they do not remove the need to judge what characters actually do.</p>",
      "<h3>Names and institutions</h3>",
      "<p>A label can express a belief, identify an affiliation or justify an action. In a struggle over resources and authority, the language used by a faction can also tell us how it wants its conduct understood.</p>",
      "<h3>Description is not endorsement</h3>",
      "<p>Following a ruthless protagonist does not require adopting his values. The tension between his viewpoint, the world’s labels and the harm done to others gives readers room for critical interpretation.</p>"
    ],
    "sources": [
      {
        "label": "The Omniarch Translations — Chapter 1",
        "url": "/reader/chapter-1/"
      }
    ],
    "related": [
      "demonic-path"
    ]
  },
  {
    "slug": "articles-villain-protagonist",
    "title": "A Villain as the Main Character: Reading Without Endorsement",
    "author": "AI-assisted editorial draft",
    "dek": "The author’s preface offers a useful starting point for thinking about Fang Yuan’s role.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Ideas",
      "Context"
    ],
    "cover": "/assets/inline/art-spring-autumn-cicada.webp",
    "coverCredit": "Illustration: Spring Autumn Cicada; art by mc人祖",
    "excerpt": "The author’s preface offers a useful starting point for thinking about Fang Yuan’s role.",
    "spoiler": "Discusses the author’s preface.",
    "body": [
      "<p>In his preface, Gu Zhen Ren describes wanting to write a genuine villain rather than a convenient opponent who collapses before the hero. Fang Yuan’s opening gives that ambition a central viewpoint, not merely a place across the battlefield.</p>",
      "<h3>Perspective is not permission</h3>",
      "<p>A narrative can make a character compelling without asking readers to excuse their actions. Attention to Fang Yuan’s reasoning is different from agreement with the consequences his choices have for other people.</p>",
      "<h3>A productive discomfort</h3>",
      "<p>The story’s dark appeal lies partly in that separation. Readers can examine the logic of ambition, calculation and power while retaining their own moral judgment about what those things cost.</p>"
    ],
    "sources": [
      {
        "label": "The Omniarch Translations — Author’s Preface",
        "url": "/reader/preface/"
      }
    ],
    "related": [
      "authors-preface"
    ]
  },
  {
    "slug": "articles-preface-author-intent",
    "title": "The Author’s Preface: The Villain He Wanted to Write",
    "author": "AI-assisted editorial draft",
    "dek": "A guide to the author’s own opening statement, separate from conclusions readers may draw from the novel.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Publication",
      "Context"
    ],
    "cover": "/assets/inline/ri-cover.jpg",
    "coverCredit": "Illustration: Gu Zhen Ren book cover",
    "excerpt": "A guide to the author’s own opening statement, separate from conclusions readers may draw from the novel.",
    "spoiler": "Discusses the author’s preface.",
    "body": [
      "<p>The author’s preface introduces the ambition behind Gu Zhen Ren: to write a villain unlike the disposable antagonists he had encountered in other fiction. It also connects the beginning of the project to a period of personal difficulty and uncertainty.</p>",
      "<h3>A statement of intent</h3>",
      "<p>The preface is a valuable primary source for what the author said he wanted to attempt. It is not, by itself, a complete explanation of every later character or a guarantee that every reader will share the same interpretation.</p>",
      "<h3>Where to begin</h3>",
      "<p>Read the preface alongside the opening chapter and compare the stated ambition with Fang Yuan’s first appearance. The contrast between an author’s promise and the work itself is a useful starting point for discussion.</p>"
    ],
    "sources": [
      {
        "label": "The Omniarch Translations — Author’s Preface",
        "url": "/reader/preface/"
      }
    ],
    "related": [
      "authors-preface"
    ]
  },
  {
    "slug": "articles-first-chapter",
    "title": "Why the Novel Opens at the End of a Life",
    "author": "AI-assisted editorial draft",
    "dek": "A siege, a final decision and a return to youth make Chapter 1 an unusually compressed beginning.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Reading guide",
      "Opening chapters"
    ],
    "cover": "/assets/inline/qing-mao-mountain.webp",
    "coverCredit": "Illustration: Qing Mao Mountain; artist not credited",
    "excerpt": "A siege, a final decision and a return to youth make Chapter 1 an unusually compressed beginning.",
    "spoiler": "Contains spoilers through Chapter 1.",
    "body": [
      "<p>The opening introduces Fang Yuan when a long pursuit has apparently reached its end. Surrounded by enemies, he uses the Spring Autumn Cicada; the result carries the narrative back to his youth.</p>",
      "<h3>A finale before a beginning</h3>",
      "<p>Starting with the siege establishes scale before the book narrows to a village and a school. The reader sees the stakes of the older Fang Yuan’s life before learning how his younger self must move through the clan.</p>",
      "<h3>What to notice on a reread</h3>",
      "<p>Pay attention to the contrast between what the protagonist knows and what the scene can immediately explain. The opening is less a complete biography than a promise that the history behind him will influence every new choice.</p>"
    ],
    "sources": [
      {
        "label": "The Omniarch Translations — Chapter 1",
        "url": "/reader/chapter-1/"
      }
    ],
    "related": [
      "chapter-1"
    ]
  },
  {
    "slug": "articles-first-eleven-chapters",
    "title": "A Reading Path Through the First Eleven Chapters",
    "author": "AI-assisted editorial draft",
    "dek": "From the siege to the first cultivation decisions, the opening moves from a vast life into a local struggle.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Reading guide",
      "Opening chapters"
    ],
    "cover": "/assets/inline/qing-mao-mountain.webp",
    "coverCredit": "Illustration: Qing Mao Mountain; artist not credited",
    "excerpt": "From the siege to the first cultivation decisions, the opening moves from a vast life into a local struggle.",
    "spoiler": "Contains spoilers through Chapter 11.",
    "body": [
      "<p>The first eleven chapters move from Fang Yuan’s rebirth to the Gu Yue Clan’s ceremony, academy and early cultivation choices. They introduce the central perspective before asking readers to absorb a much larger world.</p>",
      "<h3>Three movements</h3>",
      "<p>Start with the siege and return in Chapters 1–2. Then follow the household and clan setting into the aptitude ceremony in Chapters 4–6. The subsequent chapters connect the mountain, the academy and the first Gu decisions.</p>",
      "<h3>A practical way to follow along</h3>",
      "<p>Use the chapter guide after reading rather than treating it as a substitute for the prose. Keep track of what Fang Yuan remembers, what the clan expects and which resources each choice requires.</p>"
    ],
    "sources": [
      {
        "label": "The Omniarch Translations — Chapter 11",
        "url": "/reader/chapter-11/"
      }
    ],
    "related": [
      "chapters"
    ]
  },
  {
    "slug": "articles-rebirth-and-regression",
    "title": "Rebirth Versus Transmigration: Two Different Journeys",
    "author": "AI-assisted editorial draft",
    "dek": "Fang Yuan’s premise involves both a passage between worlds and a return within one life.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Reading guide",
      "Opening chapters"
    ],
    "cover": "/assets/inline/qing-mao-mountain.webp",
    "coverCredit": "Illustration: Qing Mao Mountain; artist not credited",
    "excerpt": "Fang Yuan’s premise involves both a passage between worlds and a return within one life.",
    "spoiler": "Contains spoilers through Chapter 1.",
    "body": [
      "<p>The opening identifies Fang Yuan as someone who came from Earth into the Gu world. The Spring Autumn Cicada then sends him back through his own Gu-world life, to an earlier point on Qing Mao Mountain.</p>",
      "<h3>Two movements, not one</h3>",
      "<p>Transmigration describes the movement between worlds. Rebirth in the opening describes the return to a younger point in his life in the Gu world. Keeping the terms distinct helps make sense of which memories he carries.</p>",
      "<h3>Why the distinction matters</h3>",
      "<p>His outlook is shaped by more than one setting and by a long intervening life. The premise is not simply that a modern person wakes up in a fantasy world; it also asks what happens when an experienced survivor begins again.</p>"
    ],
    "sources": [
      {
        "label": "The Omniarch Translations — Chapter 1",
        "url": "/reader/chapter-1/"
      }
    ],
    "related": [
      "fang-yuan"
    ]
  },
  {
    "slug": "articles-gu-living-power",
    "title": "Gu Are Living Power, Not Just Spells",
    "author": "AI-assisted editorial draft",
    "dek": "The novel’s magic becomes more concrete when abilities are treated as creatures that must be managed.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Gu",
      "Opening chapters"
    ],
    "cover": "/assets/inline/art-spring-autumn-cicada.webp",
    "coverCredit": "Illustration: Spring Autumn Cicada; art by mc人祖",
    "excerpt": "The novel’s magic becomes more concrete when abilities are treated as creatures that must be managed.",
    "spoiler": "Contains spoilers through Chapter 8.",
    "body": [
      "<p>Gu are central to the world’s cultivation: Gu Masters nurture, refine and use them. In the opening, learning about Gu means learning about particular creatures and the resources needed to work with them.</p>",
      "<h3>Abilities with practical demands</h3>",
      "<p>A Gu is not simply an abstract ability written on a character sheet. Different Gu create different possibilities, and the process of acquiring and refining one gives power a material history.</p>",
      "<h3>Strategy starts before a fight</h3>",
      "<p>Choices about resources and preparation matter before an ability is ever used. The Moonlight Gu and Liquor Worm illustrate how a familiar clan option and a less conventional opportunity can lead to different calculations.</p>"
    ],
    "sources": [
      {
        "label": "The Omniarch Translations — Chapter 8",
        "url": "/reader/chapter-8/"
      }
    ],
    "related": [
      "gu"
    ]
  },
  {
    "slug": "articles-clan-and-individual",
    "title": "Fang Yuan Versus the Clan: An Uneasy Bargain",
    "author": "AI-assisted editorial draft",
    "dek": "The opening conflict is not simply independence against authority; the protagonist also needs what the clan provides.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Ideas",
      "Opening chapters"
    ],
    "cover": "/assets/inline/art-spring-autumn-cicada.webp",
    "coverCredit": "Illustration: Spring Autumn Cicada; art by mc人祖",
    "excerpt": "The opening conflict is not simply independence against authority; the protagonist also needs what the clan provides.",
    "spoiler": "Contains spoilers through Chapter 8.",
    "body": [
      "<p>Fang Yuan’s goals do not neatly align with the expectations of the Gu Yue Clan. Yet his early opportunities are inseparable from its institutions: a village, an academy, cultivation knowledge and social rules.</p>",
      "<h3>Dependence and resistance</h3>",
      "<p>A person may reject a community’s values while still relying on its resources. That dependence makes the relationship more complicated than a simple story of leaving an oppressive system behind.</p>",
      "<h3>Watch the negotiation</h3>",
      "<p>The interesting question is often not whether Fang Yuan accepts or rejects the clan, but how he moves within it. His choices reveal both the opportunities the institution offers and the limits it imposes.</p>"
    ],
    "sources": [
      {
        "label": "The Omniarch Translations — Chapter 8",
        "url": "/reader/chapter-8/"
      }
    ],
    "related": [
      "gu-yue-clan"
    ]
  },
  {
    "slug": "articles-flower-wine-monk",
    "title": "The Flower-Wine Monk and the Appeal of an Inheritance",
    "author": "AI-assisted editorial draft",
    "dek": "An old story becomes a lead when Fang Yuan remembers what others have overlooked.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Worldbuilding",
      "Opening chapters"
    ],
    "cover": "/assets/inline/qing-mao-mountain.webp",
    "coverCredit": "Illustration: Qing Mao Mountain; artist not credited",
    "excerpt": "An old story becomes a lead when Fang Yuan remembers what others have overlooked.",
    "spoiler": "Contains spoilers through Chapter 7.",
    "body": [
      "<p>The Flower-Wine Monk enters the opening as a figure connected with a hidden opportunity on Qing Mao Mountain. Fang Yuan’s memories attach practical significance to an account that might otherwise remain part of local history.</p>",
      "<h3>Stories as information</h3>",
      "<p>A tale about an earlier Gu Master is not just atmosphere. In a world where resources and techniques can be passed on or concealed, knowing what a story points toward can alter the choices available in the present.</p>",
      "<h3>The gap between clue and reward</h3>",
      "<p>An inheritance is not automatically possession. Finding a lead, reaching it and making use of what it offers are separate problems. The distinction keeps the promise of discovery tied to practical risk.</p>"
    ],
    "sources": [
      {
        "label": "The Omniarch Translations — Chapter 7",
        "url": "/reader/chapter-7/"
      }
    ],
    "related": [
      "flower-wine-monk"
    ]
  },
  {
    "slug": "articles-gu-world-economy",
    "title": "The Gu World Runs on Scarcity",
    "author": "AI-assisted editorial draft",
    "dek": "The opening’s resources make ambition a material problem, not just a declaration of will.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Ideas",
      "Opening chapters"
    ],
    "cover": "/assets/inline/art-spring-autumn-cicada.webp",
    "coverCredit": "Illustration: Spring Autumn Cicada; art by mc人祖",
    "excerpt": "The opening’s resources make ambition a material problem, not just a declaration of will.",
    "spoiler": "Contains spoilers through Chapter 11.",
    "body": [
      "<p>Cultivation in the opening depends on limited things: aptitude, primeval essence, stones, Gu and access to training. Fang Yuan’s ambitions encounter these constraints almost immediately after his return.</p>",
      "<h3>Resources create relationships</h3>",
      "<p>A clan can support promising youths because it controls resources, but allocating those resources also gives it power over them. A choice that seems personal may therefore depend on family position and institutional approval.</p>",
      "<h3>Strategy under limits</h3>",
      "<p>Scarcity makes plans interesting because there is an opportunity cost. A reader can ask not only what a character wants, but what they must spend, risk or forgo in order to pursue it.</p>"
    ],
    "sources": [
      {
        "label": "The Omniarch Translations — Chapter 11",
        "url": "/reader/chapter-11/"
      }
    ],
    "related": [
      "primeval-stones"
    ]
  },
  {
    "slug": "articles-official-comic",
    "title": "The Official Comic and Kodoku’s Fan Remake: Know the Difference",
    "author": "AI-assisted editorial draft",
    "dek": "Two comics offer different routes into the opening; one is an official adaptation and the other a fan project.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Adaptations",
      "Context"
    ],
    "cover": "/assets/inline/ri-cover.jpg",
    "coverCredit": "Illustration: Gu Zhen Ren book cover",
    "excerpt": "Two comics offer different routes into the opening; one is an official adaptation and the other a fan project.",
    "spoiler": "External sources may contain later-story spoilers.",
    "body": [
      "<p>Reverend Insanity has an official comic adaptation associated with Ranhui Culture and available on Webnovel. Kodoku Studio also publishes a separate fan-made remake. They should not be treated as the same production.</p>",
      "<h3>What each link tells you</h3>",
      "<p>Webnovel’s comic listing identifies its own adaptation and credits. Kodoku’s project page presents the studio’s remake. Availability, chapter numbering and translation can differ between platforms, so check the project page rather than assuming equivalence.</p>",
      "<h3>Reading across formats</h3>",
      "<p>A comic adapts prose into images and pacing; it does not reproduce every sentence or interior thought. Treat both as interpretations of the opening and return to the novel when comparing the details.</p>"
    ],
    "sources": [
      {
        "label": "Webnovel — Reverend Insanity comic",
        "url": "https://www.webnovel.com/comic/reverend-insanity_16914029906866101"
      },
      {
        "label": "Kodoku Studio — fan manhua",
        "url": "https://kodokustudio.com/manhua/reverend-insanity-manhwa-en/"
      }
    ],
    "related": [
      "adaptations"
    ]
  },
  {
    "slug": "articles-translations-and-names",
    "title": "Why Reverend Insanity Has More Than One English Name",
    "author": "AI-assisted editorial draft",
    "dek": "Different translations and listings can use different titles and terms for the same work.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Publication",
      "Context"
    ],
    "cover": "/assets/inline/ri-cover.jpg",
    "coverCredit": "Illustration: Gu Zhen Ren book cover",
    "excerpt": "Different translations and listings can use different titles and terms for the same work.",
    "spoiler": "External sources may contain later-story spoilers.",
    "body": [
      "<p>The novel’s original Chinese title is 蛊真人, commonly rendered as Gu Zhen Ren. English-language listings also use names including Reverend Insanity and Gu Daoist Master. The author’s pen name is likewise Gu Zhen Ren.</p>",
      "<h3>Titles and terminology</h3>",
      "<p>A translated title is an editorial choice rather than a second novel. Names for Gu, ranks and places may also vary by edition, so a term in one translation should not automatically be treated as an error in another.</p>",
      "<h3>A useful comparison</h3>",
      "<p>When discussing a passage, identify the edition and chapter as well as the term. This encyclopedia follows its linked reader’s terminology, while other versions remain valuable reference points for comparison.</p>"
    ],
    "sources": [
      {
        "label": "Webnovel — Reverend Insanity",
        "url": "https://www.webnovel.com/book/reverend-insanity_7996858406002505"
      },
      {
        "label": "Novel Updates — alternate titles and translation details",
        "url": "https://www.novelupdates.com/series/reverend-insanity/"
      }
    ],
    "related": [
      "reverend-insanity"
    ]
  },
  {
    "slug": "articles-reading-the-community",
    "title": "A Reader’s Guide to the Reverend Insanity Community",
    "author": "AI-assisted editorial draft",
    "dek": "Find fan art, discussion and adaptations while keeping sources, credits and spoilers in view.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Community",
      "Context"
    ],
    "cover": "/assets/inline/art-gu-zhen-ren.webp",
    "coverCredit": "Illustration: Gu Zhen Ren; art by mc人祖",
    "excerpt": "Find fan art, discussion and adaptations while keeping sources, credits and spoilers in view.",
    "spoiler": "External sources may contain later-story spoilers.",
    "body": [
      "<p>The community extends beyond the novel into artwork, commentary, comics and reader discussions. The encyclopedia’s Community Hub gathers links to independent projects and spaces rather than presenting them all as official productions.</p>",
      "<h3>Check the context</h3>",
      "<p>A fan-made comic, an official platform listing and a reader’s video serve different purposes. Check who produced a work and whether it is an adaptation, interpretation or source before sharing a claim about it.</p>",
      "<h3>Share thoughtfully</h3>",
      "<p>Many community spaces discuss events far beyond the opening chapters. Mark spoilers, credit artists when possible and link to the original creator rather than assuming a repost identifies the work correctly.</p>"
    ],
    "sources": [
      {
        "label": "Community Hub",
        "url": "/wiki/community/"
      }
    ],
    "related": [
      "community"
    ]
  },
  {
    "slug": "articles-five-regions",
    "title": "Beyond Qing Mao: A Guide to the Five Regions",
    "author": "AI-assisted editorial draft",
    "dek": "The Gu world opens into five major regions, each with its own geography and centers of power.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Worldbuilding",
      "Later story"
    ],
    "cover": "/assets/inline/art-five-regions.webp",
    "coverCredit": "Illustration: the Five Regions; art by 瑞光Pro",
    "excerpt": "The Gu world opens into five major regions, each with its own geography and centers of power.",
    "spoiler": "Contains major later-story spoilers; linked fan sources reveal plot outcomes.",
    "body": [
      "<p>Qing Mao Mountain is an introduction, not the whole map. Beyond the Southern Border lie the Central Continent, Northern Plains, Western Desert and Eastern Sea. The larger geography changes the scale of the story from a local clan’s struggles to contests spanning different societies.</p>",
      "<h3>A map is not a plot summary</h3>",
      "<p>The names give readers a way to orient themselves, but each region contains more than a single faction or landscape. Thinking of the regions as separate centers of history and power helps avoid treating the world as one uniform cultivation society.</p>",
      "<h3>For readers going further</h3>",
      "<p>Regional boundaries and the difficulties of crossing them matter in later conflicts. The linked fan reference discusses developments well beyond this site’s early chapters, so approach it as a spoiler-heavy guide rather than a beginner’s glossary.</p>"
    ],
    "sources": [
      {
        "label": "Reverend Insanity Wiki (fan reference; major spoilers)",
        "url": "https://reverend-insanity.fandom.com/wiki/Gu_World"
      }
    ],
    "related": []
  },
  {
    "slug": "articles-venerables",
    "title": "What Is a Venerable in Reverend Insanity?",
    "author": "AI-assisted editorial draft",
    "dek": "Rank nine represents the peak of cultivation and leaves an imprint on the world’s history.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Power and history",
      "Later story"
    ],
    "cover": "/assets/inline/art-gu-zhen-ren.webp",
    "coverCredit": "Illustration: Gu Zhen Ren; art by mc人祖",
    "excerpt": "Rank nine represents the peak of cultivation and leaves an imprint on the world’s history.",
    "spoiler": "Contains major later-story spoilers; linked fan sources reveal plot outcomes.",
    "body": [
      "<p>Venerables are rank-nine Gu Immortals whose eras, legacies and competing designs form an important part of the novel’s wider history. Their influence is not limited to direct appearances: later readers encounter inheritances and institutions shaped by figures from earlier ages.</p>",
      "<h3>Power with a history</h3>",
      "<p>A venerable is more than a number on a scale. Learning who established an institution or left an inheritance can change how an apparently isolated event is understood. Their different paths also connect individual power to distinct traditions of cultivation.</p>",
      "<h3>Keep the timeline in mind</h3>",
      "<p>The novel reveals this history gradually, and summaries often compress events from different eras. The linked fan reference contains major revelations; it is best read only when you are comfortable with later-story information.</p>"
    ],
    "sources": [
      {
        "label": "Reverend Insanity Wiki (fan reference; major spoilers)",
        "url": "https://reverend-insanity.fandom.com/wiki/Venerable"
      }
    ],
    "related": []
  },
  {
    "slug": "articles-heavenly-court",
    "title": "Heavenly Court: An Institution Built for the Long Game",
    "author": "AI-assisted editorial draft",
    "dek": "The powerful Central Continent organization brings history, authority and competing visions of order into focus.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Factions",
      "Later story"
    ],
    "cover": "/assets/inline/art-five-regions.webp",
    "coverCredit": "Illustration: the Five Regions; art by 瑞光Pro",
    "excerpt": "The powerful Central Continent organization brings history, authority and competing visions of order into focus.",
    "spoiler": "Contains major later-story spoilers; linked fan sources reveal plot outcomes.",
    "body": [
      "<p>Heavenly Court is a major Gu Immortal organization associated with the Central Continent. Its importance rests not only on powerful members but also on a long institutional history and a sense of responsibility for humanity’s future.</p>",
      "<h3>An institution, not one character</h3>",
      "<p>Its goals and methods are best understood through its leaders, resources and historical claims together. A conflict involving Heavenly Court is therefore also a conflict over the authority of an enduring organization to shape the world.</p>",
      "<h3>A caution for new readers</h3>",
      "<p>Accounts of Heavenly Court frequently reveal much later events and character outcomes. This overview deliberately avoids a battle-by-battle account; the fan reference below is substantially more detailed and contains major spoilers.</p>"
    ],
    "sources": [
      {
        "label": "Reverend Insanity Wiki (fan reference; major spoilers)",
        "url": "https://reverend-insanity.fandom.com/wiki/Heavenly_Court"
      }
    ],
    "related": []
  },
  {
    "slug": "articles-fate-gu",
    "title": "Fate Gu and the Question of Who Chooses",
    "author": "AI-assisted editorial draft",
    "dek": "A later-story Gu turns the conflict between predetermined paths and individual ambition into a world-scale question.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "Ideas",
      "Later story"
    ],
    "cover": "/assets/inline/art-spring-autumn-cicada.webp",
    "coverCredit": "Illustration: Spring Autumn Cicada, not Fate Gu; art by mc人祖",
    "excerpt": "A later-story Gu turns the conflict between predetermined paths and individual ambition into a world-scale question.",
    "spoiler": "Contains major later-story spoilers; linked fan sources reveal plot outcomes.",
    "body": [
      "<p>Fate Gu becomes central to a later conflict in Reverend Insanity. It connects the idea of fate to a concrete Gu and to the institutions that seek to protect or challenge its role in the world.</p>",
      "<h3>A philosophical question with material stakes</h3>",
      "<p>Stories about destiny often ask whether individuals can choose differently. Here that question also concerns a living Gu and the power of those who act around it. The argument is therefore political and practical as well as philosophical.</p>",
      "<h3>Reading past the slogan</h3>",
      "<p>Freedom and order mean different things to different participants, and the consequences of their choices are not limited to one character. Avoid reducing the conflict to a single inspirational phrase; the linked fan reference explains later events and their outcomes in detail.</p>"
    ],
    "sources": [
      {
        "label": "Reverend Insanity Wiki (fan reference; major spoilers)",
        "url": "https://reverend-insanity.fandom.com/wiki/Fate_Gu"
      }
    ],
    "related": []
  }
]);
(function(){
  var A = window.OMNIARCH_ARTICLES;
  if(!A) return;
  function stripHtml(s){ return String(s).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim(); }
  window.OMNIARCH_NEWS.forEach(function(n){
    A[n.slug] = {
      t: n.title,
      k: 'Article',
      ib: [],
      see: n.related || [],
      cat: [],
      b: [n.excerpt || n.dek || ''].concat((n.body||[]).map(stripHtml)),
      news: n
    };
  });
  if(!A['articles']) A['articles'] = {
    t: 'Articles',
    k: 'Index',
    ib: [], see: [], cat: [],
    index: 'news-portal',
    b: ['Dispatches, investigations and long reads from the encyclopedia desk \u2014 misattributed fan art, community mix-ups, and anything else about Reverend Insanity\u2019s fandom worth a proper writeup.']
  };
})();
