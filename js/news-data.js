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
 *   category: 'Author Updates',         // optional: which section of the Articles portal this
 *                                       // appears under (see CATEGORY ORDER below). Omit to
 *                                       // fall back to tags[0], or leave both out for "More".
 *   tags: ['Tag One', 'Tag Two'],       // shown as chips; grouping only, not nav categories
 *   cover: '/assets/inline/example-4k.webp', // full-size image on the individual post page
 *   coverThumb: '/assets/inline/example-2k.webp', // optional optimized homepage/archive preview
 *   coverDimensions: [3840, 2160],     // optional intrinsic width and height for stable layout
 *   coverLayout: 'square',             // optional screen-fitting frame for exceptionally tall art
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
 *
 * FEATURED / PINNED ORDERING
 * --------------------------
 * By default articles are shown newest-first by `date`. To pin an article
 * ahead of that normal sort (e.g. a fandom-defining classic, or breaking
 * author news that matters more than its publish date suggests), add:
 *
 *   featured: 1   // lower numbers rank higher; pinned articles always
 *                 // come before any unpinned (non-featured) article,
 *                 // then unpinned articles follow sorted newest-first.
 *
 * Leave `featured` out entirely for normal date-ordered articles.
 * The encyclopaedia Guide stays pinned in the Posts archive. On the home
 * page, the three newest posts lead and the Guide is always appended fourth.
 *
 * CATEGORY ORDER
 * ---------------
 * The Articles portal (/wiki/articles/) groups cards under section
 * dividers by `category`, in this fixed order:
 *   Author Updates → Mythbusting → Fan Culture → Satire → More
 * ("More" catches any category string not in that list, and anything
 * missing a category entirely.) Add a new category by adding its name
 * to NEWS_CATEGORY_ORDER in js/app.js.
 * ====================================================================== */
window.OMNIARCH_NEWS = [
  {
    slug: 'articles-march-2020-followup-qa-infinite-bloodcore',
    featured: 0,
    category: 'Author Updates',
    title: 'March 21, 2020 Interview: Gu Zhen Ren on Infinite Bloodcore and Reverend Insanity',
    author: 'The Omniarch',
    dek: 'An English translation of the questions and answers in the indexed Chinese text of the March 21, 2020 follow-up interview.',
    date: '2026-11-15',
    dateLabel: 'November 15, 2026',
    tags: ['Author Q&A', 'Infinite Bloodcore', 'Reverend Insanity'],
    excerpt: 'English translation of the questions and answers in the indexed Chinese text. The Tieba poster says the interview was compiled from group-chat records.',
    body: [
      '<p class="editorial-note"><strong>Translation note:</strong> The questions and answers below are translated from the indexed Chinese text, preserving their order and wording as closely as possible. Tieba’s post says the interview was compiled from group-chat records. The live Tieba page could not be directly verified, so this translation cannot independently authenticate the wording or attribution.</p>',
      '<h3>English translation of the questions and answers</h3>',
      '<section class="qa-transcript">',
      '<h4>About <em>Infinite Bloodcore</em></h4>',
      "<p><strong>Question:</strong> Could you reveal the general worldview of <em>Infinite Bloodcore</em>?<br><strong>Gu Zhen Ren:</strong> It is a typical Western-fantasy worldview. There are dragons, elves, and beastfolk. Oh, right, the beastfolk may not be the green-skinned kind; there are catfolk, leopardfolk, tigerfolk, elephantfolk, and so on. It is not like the orc setting in <em>World of Warcraft</em>. That is roughly it. As for why this setting was chosen, you will understand when you see the second and third major volumes.</p>",
      "<p><strong>Question:</strong> Will there be otherworldly demons, transmigrators, and the like in the new book?<br><strong>Gu Zhen Ren:</strong> The new book will very likely have crossovers with other works, so there is more than one world. Of course there will be transmigration: from one world to another. But nobody will transmigrate from Earth. Earth does not fit with the other worlds in the overall worldview.</p>",
      "<p><strong>Question:</strong> What is the relationship between the timelines of <em>Infinite Bloodcore</em> and <em>Reverend Insanity</em>? Are they concurrent or one before or after the other?<br><strong>Gu Zhen Ren:</strong> <em>Infinite Bloodcore</em> and <em>Reverend Insanity</em> are unrelated.</p>",
      "<p><strong>Question:</strong> Can the combat-power ceiling in the new book’s world be invincible under heaven, like a Rank Nine Venerable, or will it still be constrained by numbers?<br><strong>Gu Zhen Ren:</strong> Invincible under heaven? Yes, there is.</p>",
      "<p><strong>Question:</strong> Will the new otherworldly demon, Peng Da, be the next protagonist?<br><strong>Gu Zhen Ren:</strong> No.</p>",
      "<p><strong>Question:</strong> Will there be a signing event? I really want to go; that was my youth.<br><strong>Gu Zhen Ren:</strong> A signing event for <em>Reverend Insanity</em>? Hahaha. First wait for this book to be unbanned. I hope the online-fiction environment gets better.</p>",
      "<p><strong>Question:</strong> What are the new book’s power ranks, specifically? What comes after Bronze, Black Iron, Silver, and Gold?<br><strong>Gu Zhen Ren:</strong> After that, the ranks follow the standard classic Western-fantasy setting: Sanctuary, Legend, and so on.</p>",
      "<p><strong>Question:</strong> “Stay true to your original aspiration.” Gu Zhen Ren, will you stay true to yours?<br><strong>Gu Zhen Ren:</strong> Of course I have not forgotten. The main purpose of writing is for interest; making money is secondary.</p>",
      "<p><strong>Question:</strong> Is the protagonist named Zhijin because you like eating enoki mushrooms?<br><strong>Gu Zhen Ren:</strong> The name Zhijin has a deeper meaning. You will understand when you read further. I know many people are dissatisfied with this name; after reading further, you will be satisfied with it.</p>",
      "<p><strong>Question:</strong> Does Zhijin’s urge to drink blood originate from the “Bloodcore”?<br><strong>Gu Zhen Ren:</strong> I have thought about this question again and again… At present, there is nothing I can say in answer. Sorry! This question does not count, because answering it would affect the reading experience.</p>",
      "<p><strong>Question:</strong> Why did you choose this kind of Western-style writing for the new book? Was it to try another style, or for some other reason? Was it a decision you thought about for a long time?<br><strong>Gu Zhen Ren:</strong> My main purpose in writing is my interest and hobby; making money is secondary. So, with any subject matter or genre, I naturally want to try it. In the future I will try more subjects, styles, and genres.</p>",
      "<p><strong>Question:</strong> Do you plan to release a physical edition of <em>Infinite Bloodcore</em>? Some readers really want to collect it.<br><strong>Gu Zhen Ren:</strong> A simplified-Chinese publication of <em>Reverend Insanity</em> is very difficult, to be honest. First, it has to be unbanned, and then completed online. Next, it has to pass publication review before it can be published. Generally speaking, publication review is quite strict. Let us take it one step at a time.<br><br>As for the new book <em>Infinite Bloodcore</em>, I think it will also have strong collectible value once it is complete. This new book has a much better chance of passing review than <em>Reverend Insanity</em>. I will try to get it published in simplified Chinese then.</p>",
      "<p><strong>Question:</strong> Will <em>The Legends of Ren Zu</em> continue to be updated?<br><strong>Gu Zhen Ren:</strong> The completion of <em>The Legends of Ren Zu</em> needs to correspond with the completion of <em>Reverend Insanity</em>. What is wonderful about <em>The Legends of Ren Zu</em> is not only that its own content contains philosophical elements. It also supplements and explains the writing of <em>Reverend Insanity</em> and elevates its themes.<br><br>So the completion of <em>The Legends of Ren Zu</em> is actually the same as the completion of <em>Reverend Insanity</em>. If <em>Reverend Insanity</em> is complete, <em>The Legends of Ren Zu</em> will definitely be complete. If <em>The Legends of Ren Zu</em> is complete, that means <em>Reverend Insanity</em> is also close to completion.</p>",
      "<p><strong>Question:</strong> How have you been doing with Hearthstone lately?<br><strong>Gu Zhen Ren:</strong> Not well with Hearthstone; I only picked it up again recently. Hearthstone Battlegrounds is pretty fun, hahaha.</p>",
      "<p><strong>Question:</strong> In the later part of this book, will the protagonist be beaten down by a group of people or cheat-like characters, like Fang Yuan?<br><strong>Gu Zhen Ren:</strong> It feels like you have developed a psychological shadow from reading it, huh?</p>",
      "<p><strong>Question:</strong> When will <em>Bloodcore</em> start heating up?<br><strong>Gu Zhen Ren:</strong> Next week’s plot will be closer to the reading habits of online fiction, and the experience will be a bit better. The part of the new book that least fits online-fiction reading habits is actually right at the very beginning, but that part is necessary because the outline requires it. The theme also needs that part.<br><br>Writing this part is actually rather risky. Just read it slowly; it will be fine.</p>",
      "<p><strong>Question:</strong> Can you tell us what the core of this <em>Bloodcore</em> book is?<br><strong>Gu Zhen Ren:</strong> The theme is rather profound. Everyone can make guesses. Usually, when the novel is complete, I will reveal it.</p>",
      "<p><strong>Question:</strong> The name <em>Infinite Bloodcore</em> feels kind of lame.<br><strong>Gu Zhen Ren:</strong> It is all right; this title suits the book. “Infinite” does not necessarily mean an infinite-flow genre. Do not limit it.</p>",
      "<p><strong>Question:</strong> Are you still writing <em>One Piece: Mother Nest Fruit</em>?<br><strong>Gu Zhen Ren:</strong> You are an old reader! I am not writing <em>One Piece</em> anymore. The fanfiction I wrote back then was purely web fiction; its spiritual core was very low, and my writing level was very low too. I did consider writing a story about ninjas. A long time ago, when I was writing the <em>One Piece</em> fanfiction, I said I would write a <em>Naruto</em> fanfiction. In the end, I still have not written it.</p>",
      '<h4>Other reader questions</h4>',
      "<p><strong>Question:</strong> What does your hair look like now?<br><strong>Gu Zhen Ren:</strong> It has grown out quite a bit; I have not shaved it recently.</p>",
      "<p><strong>Question:</strong> Gu Zhen Ren, I have a hair-growth product I can recommend. Do you want the link?<br><strong>Gu Zhen Ren:</strong> I am not bald. Thank you for your concern!!!! (laughing-crying)</p>",
      "<p><strong>Question:</strong> By the way, that Gu Alliance fanfiction was written by Langya. Gu Zhen Ren, read it and give us your opinion.<br><strong>Gu Zhen Ren:</strong> Hahaha, that is really talented.</p>",
      "<p><strong>Question:</strong> When can updates resume?<br><strong>Gu Zhen Ren:</strong> I am waiting too. I hope the online-fiction environment gets better.</p>",
      "<p><strong>Question:</strong> Does “Beast Knight” mean that Zhijin can absorb the powers of all kinds of magical beasts and grow stronger?<br><strong>Gu Zhen Ren:</strong> I cannot spoil that. I can only say that I am very satisfied with this volume’s title. After the first major volume is finished and you have read it, when you look at this title again, you will also feel quite satisfied. This title has at least two layers of meaning. It is an excellent title.</p>",
      "<p><strong>Question:</strong> Will all ten Venerables appear in the later part of <em>Reverend Insanity</em>?<br><strong>Gu Zhen Ren:</strong> They will.</p>",
      "<p><strong>Question:</strong> Gu Zhen Ren, how have you been resting lately?<br><strong>Gu Zhen Ren:</strong> It is all right. It is just that imported cases from overseas are a nationwide problem. After all, it is a small city, and the volume of people passing through is not high.</p>",
      "<p><strong>Question:</strong> Gu Zhen Ren, Western fantasy really is not a genre I like. I can only wait for <em>Reverend Insanity</em> to resume, or support you with the next book.<br><strong>Gu Zhen Ren:</strong> That is all right. Reading should not be forced; do not make yourself uncomfortable. However, there are many good works in Western fantasy. You can read the classics; it would be a pity not to.</p>",
      "<p><strong>Question:</strong> Does that wolf still have a role?<br><strong>Gu Zhen Ren:</strong> Hmm… which book’s wolf?</p>",
      "<p><strong>Question:</strong> By the way, are there still Alliance Leader tokens?<br><strong>Gu Zhen Ren:</strong> Because <em>Reverend Insanity</em> was banned, the Alliance Leader records cannot be looked up, so issuing the Alliance Leader tokens has had to be paused. <em>Infinite Bloodcore</em> will have Alliance Leader tokens, but they will have a different style.<br><br>It is said that collecting all the Alliance Leader tokens can summon a dragon… (snickering)<br><br>Starting with <em>Reverend Insanity</em>, every book will have Alliance Leader tokens.</p>",
      "<p><strong>Question:</strong> I suggest making the new book’s Alliance Leader tokens Western-style, maybe a scroll or something.<br><strong>Gu Zhen Ren:</strong> That could be considered. Good idea!</p>",
      "<p><strong>Question:</strong> Make one a drop of blood, like the Bloodcore.<br><strong>Gu Zhen Ren:</strong> It could also be a red crystal pendant like a Bloodcore.</p>",
      '<h4>Further questions and closing exchanges</h4>',
      "<p><strong>Question:</strong> Who are all the chief and deputy envoys of Shadow Sect?<br><strong>Gu Zhen Ren:</strong> Hard to answer. I need to check the outline. I remember there are chief and deputy envoys in all Five Regions; there are quite a lot.</p>",
      "<p><strong>Question:</strong> Gu Zhen Ren, is the character on the cover of the new book Zhijin?<br><strong>Gu Zhen Ren:</strong> He is the protagonist.</p>",
      "<p><strong>Question:</strong> Oh, right, will the stories of “Ironblood” and “Hotblood” after <em>Reverend Insanity</em> take place next door to the Gu world?<br><strong>Gu Zhen Ren:</strong> “Ironblood” will be urban or historical, and “Hotblood” will be xuanhuan or Western fantasy. I already have fairly mature ideas, but the themes cannot yet be explored deeply; they are still developing.</p>",
      "<p><strong>Question:</strong> Gu Zhen Ren, how many protagonists does the new book have? (Serious question.)<br><strong>Gu Zhen Ren:</strong> One. There are many important supporting characters.</p>",
      "<p><strong>Question:</strong> Does the new book have no heroine?<br><strong>Gu Zhen Ren:</strong> It depends on what standard you have for a heroine. If the standard is low, quite a few fit. If the standard is high, then there is none.</p>",
      "<p><strong>Question:</strong> May I ask, will the protagonist remain a virgin the whole time?<br><strong>Gu Zhen Ren:</strong> This is not important. Is this question important?</p>",
      "<p><strong>Question:</strong> Is the new book’s structure similar to <em>Fullmetal Alchemist</em>, with the number of characters reduced, each character portrayed three-dimensionally, and the overall story structure made more integrated?<br><strong>Gu Zhen Ren:</strong> This question is quite high-quality. Most of the characters are carefully crafted. They are all meant to express and deepen the theme.<br><br>Character names usually contain the characters’ fates.</p>",
      "<p><strong>Question:</strong> Which are the multiple compound killer moves Fang Yuan has kept hidden?<br><strong>Gu Zhen Ren:</strong> Related.</p>",
      "<p><strong>Question:</strong> Is Legend the ceiling of combat power?<br><strong>Gu Zhen Ren:</strong> No. All right, good night, everyone. Thank you for supporting the new book. 886 (goodbye).</p>",
      '</section>',
      '<p class="editorial-note">Translator’s note: “Xuanhuan” is retained as a genre term. “Alliance Leader token” renders 盟主令; the original thread does not provide an official English term.</p>'
    ],
    sources: [
      {label: 'Baidu Tieba: “续·关于蛊真人与《无限血核》的第二次访谈（2020.03.21）” (the post says the material is compiled from group-chat records)', url: 'https://tieba.baidu.com/p/6567423665'},
      {label: 'Baidu Tieba mobile indexed rendering of thread 6567423665; same thread, not an independent witness', url: 'https://waptieba.baidu.com/p/6567423665?lp=5028&mo_device=1&is_jingpost=1'},
      {label: 'Related: March 10, 2020 Q&A full transcript', url: '/wiki/articles-march-2020-qa-full-transcript/'}
    ],
    related: ['articles-march-2020-qa-full-transcript', 'articles-ren-zu-last-two-children', 'articles-infinite-bloodcore-profile']
  },
  {
    slug: 'articles-ren-zu-last-two-children',
    featured: 0,
    category: 'Author Updates',
    title: 'Ren Zu’s Last Two Children: What Gu Zhen Ren Clarified in 2020',
    spoiler: 'Contains later-story worldbuilding about Ren Zu’s children and the Ten Extreme Physiques.',
    author: 'The Omniarch',
    dek: 'A reader asked which physique was the “last” of the Ten Extremes. Gu Zhen Ren replied that the question could mean Ren Zu’s ninth or tenth child, then listed all ten.',
    date: '2026-11-15',
    dateLabel: 'November 15, 2026',
    tags: ['Ren Zu', 'Worldbuilding', 'Author Q&A'],
    excerpt: 'The 2020 answer names all ten children and clarifies the ninth and tenth. WebNovel’s English forms for the first eight are listed in a brief note.',
    body: [
      '<p>Which one is the “last” of the Ten Extreme Physiques? A reader put that question to Gu Zhen Ren in a March 10, 2020 Q&amp;A connected to <em>Infinite Bloodcore</em>. His reply suggests the wording was ambiguous: he was not sure which one the reader meant by “the last.” He then listed all ten of Ren Zu’s children, giving each one’s name and gender.</p>',
      '<p>That makes the reply a handy reference for the full list, especially the ninth and tenth names. It is not a chapter-by-chapter explanation of how each child relates to the Ten Extreme Physiques, nor does it explain their abilities. The careful claim is simply that, in a Q&amp;A asked about the Ten Extremes, the author answered by identifying the ten children.</p>',
      '<h3>The ten children in the author’s list</h3>',
      '<div class="table-wrap"><table class="wiki-table"><thead><tr><th scope="col">No.</th><th scope="col">Name</th><th scope="col">Gender</th><th scope="col">Chinese</th></tr></thead><tbody><tr><td>1</td><td>Tài Rì Yáng Mǎng</td><td>Male</td><td>太日阳莽</td></tr><tr><td>2</td><td>Gǔ Yuè Yīn Huāng</td><td>Female</td><td>古月阴荒</td></tr><tr><td>3</td><td>Běi Míng Bīng Pò</td><td>Male</td><td>北冥冰魄</td></tr><tr><td>4</td><td>Sēn Hǎi Lún Huí</td><td>Female</td><td>森海轮回</td></tr><tr><td>5</td><td>Yán Huáng Léi Zé</td><td>Male</td><td>炎煌雷泽</td></tr><tr><td>6</td><td>Wàn Jīn Miào Huá</td><td>Female</td><td>万金妙华</td></tr><tr><td>7</td><td>Dà Lì Zhēn Wǔ</td><td>Male</td><td>大力真武</td></tr><tr><td>8</td><td>Xiāo Yáo Zhì Xīn</td><td>Female</td><td>逍遥智心</td></tr><tr><td>9</td><td>Hòu Tǔ Yuán Yāng</td><td>Male</td><td>厚土元央</td></tr><tr><td>10</td><td>Yǔ Zhòu Dà Yǎn</td><td>Female</td><td>宇宙大衍</td></tr></tbody></table></div>',
      '<p class="editorial-note"><strong>English forms used in the WebNovel translation:</strong> Verdant Great Sun, Desolate Ancient Moon, Northern Dark Ice Soul, Boundless Forest Samsara, Blazing Glory Lightning Brilliance, Myriad Gold Wondrous Essence, Great Strength True Martial, and Carefree Wisdom Heart. The WebNovel passages checked do not establish English names for the ninth and tenth children, so those remain in Chinese and romanized form here.</p>',
      '<h3>What the answer settles, and what it does not</h3>',
      '<p>If “the last one” meant the final two entries, the list identifies them as <strong>Hòu Tǔ Yuán Yāng</strong> (ninth, male) and <strong>Yǔ Zhòu Dà Yǎn</strong> (tenth, female). But the answer does not explain their stories, powers, or chronology. It also does not resolve every possible use of “last”: the author broadened the response to the complete list rather than asking which numbering convention the reader had in mind.</p>',
      '<p>The Tieba thread labels its material as compiled from group-chat records. It is the direct source for the transcript posted there, but not itself an author-authored post. The <a href="/wiki/articles-march-2020-qa-full-transcript/">full transcript article</a> translates the complete Q&amp;A visible in that thread and marks the source limits.</p>',
      '<p>For story context, compare the novel’s <a href="/wiki/ren-zu/">Ren Zu</a> and <a href="/wiki/the-legends-of-ren-zu/">Legends of Ren Zu</a> pages.</p>'
    ],
    sources: [
      {label: 'Baidu Tieba: “关于蛊真人与《无限血核》的相关访谈（2020.03.10）” (thread labels the Q&A “compiled from group-chat records”)', url: 'https://tieba.baidu.com/p/6542350142'},
      {label: 'WebNovel, Reverend Insanity, Chapter 135: Northern Dark Ice Soul, Ten Extreme Talents', url: 'https://www.webnovel.com/book/reverend-insanity_7996858406002505/northern-dark-ice-soul-ten-extreme-talents_25307340840419546'},
      {label: 'WebNovel, Reverend Insanity, Chapter 1158: City Well', url: 'https://m.webnovel.com/book/reverend-insanity_7996858406002505/city-well_39589931118558911'},
      {label: 'WebNovel, Reverend Insanity, Chapter 925: Blazing Glory Lightning Brilliance', url: 'https://m.webnovel.com/book/reverend-insanity_7996858406002505/blazing-glory-lightning-brilliance_36657140080889496'},
      {label: 'WebNovel, Reverend Insanity, Chapter 1473: Myriad Gold Wondrous Essence Physique', url: 'https://m.webnovel.com/book/reverend-insanity_7996858406002505/myriad-gold-wondrous-essence-physique_43335667660415219'},
      {label: 'WebNovel, Reverend Insanity, Chapter 622: Grasping the Biggest Flaw', url: 'https://www.webnovel.com/book/reverend-insanity_7996858406002505/grasping-the-biggest-flaw!_32368015836240026'},
      {label: 'WebNovel, Reverend Insanity, Chapter 969: Losses and Deaths are Natural', url: 'https://m.webnovel.com/book/reverend-insanity_7996858406002505/losses-and-deaths-are-natural_37414487770328142'}
    ],
    related: ['ren-zu', 'the-legends-of-ren-zu', 'articles-march-2020-qa-full-transcript']
  },
  {
    slug: 'articles-march-2020-qa-full-transcript',
    featured: 0,
    category: 'Author Updates',
    title: 'March 10, 2020 Tieba Q&A: Gu Zhen Ren on Reverend Insanity and Infinite Bloodcore',
    spoiler: 'Contains later-story worldbuilding about Ren Zu’s children and the Ten Extreme Physiques.',
    author: 'The Omniarch',
    dek: 'An English translation of the full Q&A in Baidu Tieba thread 6542350142, including the question about The Legends of Ren Zu and the list of Ren Zu’s ten children.',
    date: '2026-11-15',
    dateLabel: 'November 15, 2026',
    tags: ['Author Q&A', 'Translation', 'Infinite Bloodcore'],
    excerpt: 'The Tieba thread covers Reverend Insanity’s future, Infinite Bloodcore, The Legends of Ren Zu, and the Ten Extreme Physiques. This translation follows the Chinese thread, not a shortened selection.',
    body: [
      '<p>This is an English translation of the Q&amp;A in the Baidu Tieba thread titled “关于蛊真人与《无限血核》的相关访谈（2020.03.10）”. The thread’s own header says the material was compiled from group-chat records. It is therefore the direct source for this posted transcript, but not an author-authored post or a verified recording of the original chat.</p>',
      '<p>The original Tieba page did not load during our research pass. We consulted the indexed text for that exact thread and translate the Q&amp;A content shown there. The source link below goes to the Tieba thread itself. WebNovel chapter translations are cited separately for the established English forms of the first eight names in the Ten Extreme list.</p>',
      '<h3>Q&amp;A</h3>',
      '<section class="qa-transcript"><h4>1. Can <em>Reverend Insanity</em> be completed?</h4><p><strong>Question:</strong> Can RI be finished?</p><p><strong>Answer:</strong> From what I understand from the Qidian editor, there is still hope that RI can be unbanned. The current environment is simply very serious. I mentioned related matters in the preface to my new book, <em>Infinite Bloodcore</em>. I especially hope RI can be unbanned.</p><p>But I should remind everyone that while I am writing <em>Infinite Bloodcore</em>, I cannot update two novels at the same time. If RI is unbanned while I am writing the new book, I will have to wait until that book is finished before resuming RI.</p>',
      '<h4>2. When will the new book’s heroine be killed off?</h4><p><strong>Question:</strong> When will the new book’s heroine be sacrificed?</p><p><strong>Answer:</strong> I really cannot spoil anything about the new book’s heroine.</p>',
      '<h4>3. When will Black Heaven be rebuilt?</h4><p><strong>Question:</strong> When will Black Heaven be rebuilt?</p><p><strong>Answer:</strong> The Black Heaven group is currently trying to get unblocked. Rebuilding it is one possible option.</p>',
      '<h4>4. How long will the new book run?</h4><p><strong>Question:</strong> Can you say how long you plan to write the new book?</p><p><strong>Answer:</strong> Most likely about two and a half years. That estimate is fairly certain, at most three years. My ability at mathematics is pretty good! I am not joking. Most likely it will take two and a half to three years, as stipulated by the contract.</p>',
      '<h4>5. Will <em>Infinite Bloodcore</em> have a character-submission thread?</h4><p><strong>Question:</strong> Will the new book have a thread for reader-submitted characters?</p><p><strong>Answer:</strong> I am not sure. It is possible, but much less likely than it was for RI. The outline and main characters are already mostly established. I am quite confident the new book’s structure will be better than RI’s.</p>',
      '<h4>6. If RI cannot be unbanned, will you finish it?</h4><p><strong>Question:</strong> Suppose RI cannot be unbanned. Would you still finish it?</p><p><strong>Answer:</strong> If there is truly no other way, of course I will.</p>',
      '<h4>7. Will <em>Infinite Bloodcore</em> have a book within a book like <em>The Legends of Ren Zu</em>?</h4><p><strong>Question:</strong> Will the new book use a book-within-a-book format like The Legends of Ren Zu?</p><p><strong>Answer:</strong> Am I crazy? Do I want to get myself killed? At most, there may be some standalone fables or little mythological stories.</p>',
      '<h4>8. Does RI have a stock of unpublished chapters?</h4><p><strong>Question:</strong> Does RI have any chapters in reserve?</p><p><strong>Answer:</strong> There is a tiny bit. Very little.</p>',
      '<h4>9. Will the new book’s protagonist turn dark?</h4><p><strong>Question:</strong> Will the protagonist of Infinite Bloodcore turn dark? Is the book more of a hot-blooded story? What does the name Zhen Jin mean?</p><p><strong>Answer:</strong> I cannot spoil that here. The new book is slightly cold-blooded. Its outline and structure are very strong, and do surpass RI’s. I spent more than two months designing the outline.</p>',
      '<h4>10. Will you write Venerable biographies or an RI prequel?</h4><p><strong>Question:</strong> Do you plan to write biographies of the Venerables or a prequel to RI?</p><p><strong>Answer:</strong> Those are actually easier to write. But I want even more to finish the main story. My current plan is to finish RI first, then consider those projects.</p>',
      '<h4>11. Is <em>Infinite Bloodcore</em> the hot-blooded part of a trilogy?</h4><p><strong>Question:</strong> Is Bloodcore the hot-blooded part of the trilogy? What do you mean by slightly cold-blooded?</p><p><strong>Answer:</strong> It is not the hot-blooded part. Slightly cold-blooded means it leans toward cold-blooded, but is not as completely and thoroughly cold-blooded as Fang Yuan.</p>',
      '<h4>12. Could RI be published in print?</h4><p><strong>Question:</strong> Could RI eventually have a physical edition? Many readers want to collect it.</p><p><strong>Answer:</strong> To be honest, achieving that would be very difficult. Anyone who has worked with a publisher would know that many laws and regulations are involved. One small mistake and you could be taken in for questioning, or even sent to prison.</p>',
      '<h4>13. What does “Infinite” mean in the title?</h4><p><strong>Question:</strong> Can you explain what “infinite” means in Infinite Bloodcore? When the title was announced, many people guessed it was an infinite-flow story.</p><p><strong>Answer:</strong> “Infinite” is an adjective. It absolutely does not mean an infinite-flow story. I cannot reveal the actual meaning yet. I believe readers will understand it when the book is finished, or perhaps halfway through.</p><p>The book has a theme. Unlike most webnovels, all of its plot events revolve around that theme. The further the story progresses, the more prominent the theme will become. At the ending it will reach its greatest elevation. This will be a novel with a lot of life in it.</p>',
      '<h4>14. Is the ending of RI outlined?</h4><p><strong>Question:</strong> Have you already planned the detailed outline for RI’s ending, or is it still in an unknown quantum state?</p><p><strong>Answer:</strong> I designed the ending long ago. It will be very meaningful.</p>',
      '<h4>15. Will the novels share a universe?</h4><p><strong>Question:</strong> Do you plan to link your works together like the Marvel universe, with each work as a separate world?</p><p><strong>Answer:</strong> It is quite possible that Infinite Bloodcore will connect with other works.</p>',
      '<h4>16. Will all the characters meet in one world?</h4><p><strong>Question:</strong> Will you write a book where all the characters meet in one world and time?</p><p><strong>Answer:</strong> That is quite likely for Infinite Bloodcore!</p>',
      '<h4>17. Will Bai Ning Bing become male again?</h4><p><strong>Question:</strong> Will Bai Ning Bing successfully return to being male?</p><p><strong>Answer:</strong> I cannot spoil that. Please do not make things too difficult for me.</p>',
      '<h4>18. Will you livestream on Bilibili?</h4><p><strong>Question:</strong> Many authors now have Bilibili accounts and livestream. Are you thinking of doing that?</p><p><strong>Answer:</strong> I only learned about this recently, after launching the new book. I have no plans to livestream at present, but I cannot rule it out in the future. Mainly, my appearance is not great right now. I am bald.</p>',
      '<h4>19. A request for a selfie</h4><p><strong>Question:</strong> I want a selfie of you!</p><p><strong>Answer:</strong> After RI was banned, I was very upset for several months. I really had moments when I wanted to die. So I put much more preparation into Infinite Bloodcore than I did into RI. Back then I wrote RI with a burst of drive, throwing myself into it without hesitation.</p>',
      '<h4>20. How often will the new book update?</h4><p><strong>Question:</strong> What update schedule should readers expect?</p><p><strong>Answer:</strong> One chapter a day for now, around noon.</p>',
      '<h4>21. Will there be extra chapters for patrons?</h4><p><strong>Question:</strong> Could there be extra updates for alliance-leader-level support?</p><p><strong>Answer:</strong> There will very likely be an extra-update activity, but it should be after the book goes VIP. During the new-book period, I will probably keep this update pace until it goes VIP. Infinite Bloodcore is a slow-burn story, so readers should be patient. A lot of foreshadowing has been laid early.</p>',
      '<h4>22. Why write <em>Infinite Bloodcore</em>?</h4><p><strong>Question:</strong> Can you talk about why you wanted to write Infinite Bloodcore?</p><p><strong>Answer:</strong> I had many thoughts. During the period when RI was banned, I thought about writing a powerful book and returning with my head held high. That idea almost harmed me.</p><p>After some time, I gradually adjusted my thinking. I began to understand that external motivation becoming stronger than internal motivation is very dangerous. I am not thinking about becoming successful. I just want to write a good book and complete a work of creation. With that mindset, I gradually made it to where I am now and brought this new book to everyone.</p><p>Infinite Bloodcore is fundamentally different from all my previous books. I am using lighter worldbuilding and pursuing literary value over commercial value.</p>',
      '<h4>23. How is your health?</h4><p><strong>Question:</strong> How is your health?</p><p><strong>Answer:</strong> Pretty good. I exercise every day. I have a treadmill and run for about forty minutes every other day. When I do not run, I do planks and things like that.</p>',
      '<h4>24. Will there be more Q&amp;As?</h4><p><strong>Question:</strong> Could there be more Q&amp;A sessions in the future?</p><p><strong>Answer:</strong> I would like to talk with everyone, but time passes very quickly each time. It takes at least half an hour.</p>',
      '<h4>25. Is Zhen Jin really the protagonist?</h4><p><strong>Question:</strong> Is Zhen Jin really the main character?</p><p><strong>Answer:</strong> That is a sharp question. I cannot answer it.</p>',
      '<h4>26. A correction about Zi Di’s character profile</h4><p><strong>Question:</strong> Zi Di is fifteen, 170 cm tall and weighs 80 kg. Are you serious? Wouldn’t that make her very heavy? How could she run?</p><p><strong>Answer:</strong> I will go and change it in a moment. I had already found this mistake. Thanks for pointing it out.</p>',
      '<h4>27. When will there be two updates a day?</h4><p><strong>Question:</strong> When will the book update twice a day?</p><p><strong>Answer:</strong> When it goes VIP.</p>',
      '<h4>28. Where should readers direct their support?</h4><p><strong>Question:</strong> I thought readers should put their support toward the male lead?</p><p><strong>Answer:</strong> Understood. Please be patient for a little while.</p>',
      '<h4>29. When will Zhen Jin recover all his memories?</h4><p><strong>Question:</strong> When will Zhen Jin’s memories fully return?</p><p><strong>Answer:</strong> That is another pretty sharp question...</p>',
      '<h4>30. Is Zi Di the heroine?</h4><p><strong>Question:</strong> Is Zi Di really the female lead? Why does her character profile say she is a supporting character?</p><p><strong>Answer:</strong> Stop asking! Damn it, this is irritating. Ask about something else, like the weather. Why are you all so clever?</p>',
      '<h4>31. Is Zhen Jin not the protagonist?</h4><p><strong>Question:</strong> That sounds unfriendly to the alliance leader. Does it imply Zhen Jin definitely is not the protagonist?</p><p><strong>Answer:</strong> I absolutely did not imply that. These questions are very hard to answer. If I answer, it is a spoiler. If I do not, you think I am hinting at something. Keep reading and you will understand why I am in a difficult position today.</p><p>The outline and structure of this book are even more complete than RI’s. Readers will understand after reading it, and it is suitable for rereading. Once the first volume is finished, many people will read it a second time. I am worried someone will not be able to resist spoiling it, which is why I emphasized three times in the preface: no spoilers!</p>',
      '<h4>32. Where did the cover come from?</h4><p><strong>Question:</strong> Where did you find the cover image?</p><p><strong>Answer:</strong> I hired someone to design an original cover. I want to emphasize that the cover contains a bit of a spoiler. All right, I have told you enough. I cannot say any more.</p>',
      '<h4>33. What is the last of the Ten Extreme Physiques?</h4><p><strong>Question:</strong> What is the last Ten Extreme Physique in RI?</p><p><strong>Answer:</strong> The Ten Extreme Physiques? This is the last question. I will show you the information on the Ten Extreme Physiques. I am not sure which one you mean by “the last.”</p>',
      '<div class="table-wrap"><table class="wiki-table"><thead><tr><th scope="col">No.</th><th scope="col">Name</th><th scope="col">Gender</th><th scope="col">Chinese</th></tr></thead><tbody><tr><td>1</td><td>Tài Rì Yáng Mǎng</td><td>Male</td><td>太日阳莽</td></tr><tr><td>2</td><td>Gǔ Yuè Yīn Huāng</td><td>Female</td><td>古月阴荒</td></tr><tr><td>3</td><td>Běi Míng Bīng Pò</td><td>Male</td><td>北冥冰魄</td></tr><tr><td>4</td><td>Sēn Hǎi Lún Huí</td><td>Female</td><td>森海轮回</td></tr><tr><td>5</td><td>Yán Huáng Léi Zé</td><td>Male</td><td>炎煌雷泽</td></tr><tr><td>6</td><td>Wàn Jīn Miào Huá</td><td>Female</td><td>万金妙华</td></tr><tr><td>7</td><td>Dà Lì Zhēn Wǔ</td><td>Male</td><td>大力真武</td></tr><tr><td>8</td><td>Xiāo Yáo Zhì Xīn</td><td>Female</td><td>逍遥智心</td></tr><tr><td>9</td><td>Hòu Tǔ Yuán Yāng</td><td>Male</td><td>厚土元央</td></tr><tr><td>10</td><td>Yǔ Zhòu Dà Yǎn</td><td>Female</td><td>宇宙大衍</td></tr></tbody></table></div>',
      '<p class="editorial-note"><strong>English renderings in the WebNovel translation:</strong> Verdant Great Sun, Desolate Ancient Moon, Northern Dark Ice Soul, Boundless Forest Samsara, Blazing Glory Lightning Brilliance, Myriad Gold Wondrous Essence, Great Strength True Martial, and Carefree Wisdom Heart. These forms are used in the WebNovel text for the first eight children. We did not find established WebNovel English names for the ninth and tenth in the passages checked, so their Chinese names and romanizations are shown without inventing literal translations.</p></section>',
      '<h3>Source note</h3>',
      '<p>The linked Tieba thread is the source for this Q&amp;A. Its header describes the content as compiled from group-chat records, so these answers should be read as an attributed transcript posted by the thread creator, not as a direct author post. The live Tieba page returned an error during research; the text was checked against the indexed rendering of this exact thread. The original post also refers to an attached image of RI’s outline statistics, which is not reproduced here.</p>'
    ],
    sources: [
      {label: 'Baidu Tieba: “关于蛊真人与《无限血核》的相关访谈（2020.03.10）” (direct thread; its header says “compiled from group-chat records”)', url: 'https://tieba.baidu.com/p/6542350142'},
      {label: 'WebNovel, Reverend Insanity, Chapter 135: Northern Dark Ice Soul, Ten Extreme Talents', url: 'https://www.webnovel.com/book/reverend-insanity_7996858406002505/northern-dark-ice-soul-ten-extreme-talents_25307340840419546'},
      {label: 'WebNovel, Reverend Insanity, Chapter 1158: City Well', url: 'https://m.webnovel.com/book/reverend-insanity_7996858406002505/city-well_39589931118558911'},
      {label: 'WebNovel, Reverend Insanity, Chapter 925: Blazing Glory Lightning Brilliance', url: 'https://m.webnovel.com/book/reverend-insanity_7996858406002505/blazing-glory-lightning-brilliance_36657140080889496'},
      {label: 'WebNovel, Reverend Insanity, Chapter 1473: Myriad Gold Wondrous Essence Physique', url: 'https://m.webnovel.com/book/reverend-insanity_7996858406002505/myriad-gold-wondrous-essence-physique_43335667660415219'},
      {label: 'WebNovel, Reverend Insanity, Chapter 622: Grasping the Biggest Flaw', url: 'https://www.webnovel.com/book/reverend-insanity_7996858406002505/grasping-the-biggest-flaw!_32368015836240026'},
      {label: 'WebNovel, Reverend Insanity, Chapter 969: Losses and Deaths are Natural', url: 'https://m.webnovel.com/book/reverend-insanity_7996858406002505/losses-and-deaths-are-natural_37414487770328142'}
    ],
    related: ['articles-ren-zu-last-two-children', 'ren-zu', 'the-legends-of-ren-zu']
  },
  {
    slug: 'articles-using-the-encyclopaedia',
    featured: 3,
    category: 'Site Guide',
    title: 'A guide to the Gu Zhen Ren Encyclopaedia',
    author: 'The Omniarch',
    dek: 'Find your way around the encyclopaedia, Reader, artwork, community and the little controls that make them yours.',
    date: '2026-11-15',
    dateLabel: 'November 15, 2026',
    tags: ['Start here', 'Site guide', 'Help'],
    cover: '/assets/inline/gu-seal-guide-cover.png',
    coverThumb: '/assets/inline/gu-seal-icon.png',
    coverCaption: 'The Gu seal is a guide back to the encyclopaedia’s home.',
    excerpt: 'New here? Learn where to read, search, explore the gallery, adjust the site and take part in the community.',
    body: [
      '<p>Welcome to the Gu Zhen Ren Encyclopaedia, a fan-made encyclopaedia of <em>Reverend Insanity</em> and the world of Gu Zhen Ren. Whether you have just met Fang Yuan or have followed him for years, this guide is a map of the site and the controls that can make it easier to use.</p>',
      '<h3 id="help-explore">Start exploring</h3>',
      '<p>Use the home page as a starting point, or open the <a href="/wiki/contents/">encyclopaedia index</a> to browse people, Gu, places and ideas. The <a href="/wiki/chapters/">chapter guides</a> connect entries to the story. Follow links between pages, or browse the alphabetical index when you know the beginning of a name. Content is expanding from the opening chapters; later-story community material may contain spoilers.</p>',
      '<h3>Search and shortcuts</h3>',
      '<p>Choose the search icon and type a name or phrase. Search can find article titles and content, quotes, artists and artwork. On the main site, press <kbd>/</kbd> to open search when you are not typing in a field; press <kbd>Escape</kbd> to close it. On a computer, hovering over or focusing some article links shows a preview. Use <kbd>Tab</kbd> to move between controls and <kbd>Enter</kbd> to activate them.</p>',
      '<p id="help-tag-pages">In the artwork viewer, the left and right arrow keys move between works. The viewer has its own close and fullscreen buttons. In discussions, type an asterisk followed by a page name, such as <strong>*Fang Yuan</strong>, and choose a suggestion to link a page. Use the arrow keys and <kbd>Enter</kbd> or a pointer to select it; you can also use Cite a wiki page to search for a title or paste a page link.</p>',
      '<h3 id="help-start">Read at your own pace</h3>',
      '<p>The <a href="/reader/">Reader</a> contains the preface and available translated chapters. Use its chapter list and previous or next controls to navigate. Reading settings let you change the appearance, typeface, size, line width and spacing. Your preferences and reading position are saved in your browser. Some chapters have an expandable author’s postscript; translations and source notes are collected in the <a href="/wiki/authors-archive/">Author’s Archive</a>.</p>',
      '<h3>Make the site yours</h3>',
      '<p>Open the appearance control on the navigation rail to choose text size, colour and page width. Auto follows your device’s light or dark preference. These settings are stored in your browser, so another browser or device may have different settings. The Reader has its own settings panel; <kbd>Escape</kbd> closes it.</p>',
      '<h3 id="help-quotes-gallery">Art, videos and the community</h3>',
      '<p>Visit the <a href="/wiki/gallery/">gallery</a> to explore artwork and artist pages. Published mature works are labelled and accessible without a gate; artwork and linked community material may contain spoilers. <a href="/wiki/videos/">Videos</a> brings together community uploads and The Omniarch’s work, with creators credited individually. Video lists reflect their last successful refresh, not a live ranking.</p>',
      '<p id="help-community">Community profiles and public discussions let readers share their thoughts. Mark spoilers when appropriate. Unposted comment and discussion text can be saved in this browser on this device; discard it in the composer when you no longer need it. Images selected for a draft are not saved. Signing in is required for account features; your public profile and comments are visible to others. Your watchlist, sandbox and notifications are private, while submitted edit suggestions are reviewed by moderators. See the <a href="/wiki/privacy/">privacy policy</a> before sharing personal information.</p>',
      '<h3 id="help-contribute">Sources, corrections and what comes next</h3>',
      '<p>The encyclopaedia is a fan project, not an official publisher or a substitute for the novel. Article references, archive source details and artwork credits help show where information comes from and where it is uncertain. If you find an error, use an edit suggestion where available or share the page and a source with the community. Suggestions are reviewed rather than applied automatically.</p>',
      '<p>We want the site to become easier to navigate as it grows. If a control is hard to find or a shortcut gets in your way, tell us. Return to the <a href="/mainpage/">home page</a>, explore the <a href="/wiki/contents/">index</a>, or simply follow whatever catches your interest.</p>'
    ],
    related: ['chapters','gallery','videos','authors-archive','privacy']
  },
  {
    slug: 'articles-legendary-chair-guy',
    featured: 1,
    category: 'Fan Culture',
    title: 'The Legendary Chair Guy',
    spoiler: 'Contains major later-story spoilers.',
    author: 'The Omniarch',
    dek: 'The internet’s single most reposted picture of Fang Yuan has never, not once, been a picture of Fang Yuan. Here is Sun Tuo, and why the theft might be the most accurate portrait of Fang Yuan ever drawn.',
    date: '2026-11-16',
    dateLabel: 'November 16, 2026',
    tags: ['Fang Yuan Stolen Arts', 'Fan Culture', 'Misattribution'],
    cover: '/assets/inline/sun-tuo-chair-misattribution-4k.webp',
    coverThumb: '/assets/inline/sun-tuo-chair-misattribution-2k.webp',
    coverDimensions: [2310, 3840],
    coverLayout: 'square',
    coverCredit: 'Art: Ibuki Satsuki. Depicts Sun Tuo (Ah-Tuo) from the comic collection Shan He Ren Jian, not Fang Yuan. Reproduced here for identification and commentary, not catalogued as Reverend Insanity fan art.',
    coverCaption: 'The image. You have seen it. You probably called it Fang Yuan. It is not Fang Yuan.',
    excerpt: 'For years, fans crowned a painting of a stranger sitting in a chair as the definitive face of Fang Yuan. The man in the chair is Sun Tuo, drawn by Ibuki Satsuki for an unrelated comic. The mix-up says more about Fang Yuan\u2019s philosophy than almost any officially sanctioned art ever has.',
    body: [
      '<p>Somewhere on Reddit, on a day like any other, someone finally asked the question that a thousand profile pictures had been quietly avoiding: <a href="https://www.reddit.com/r/ReverendInsanity/comments/1rbnmzn/who_is_this_legendary_chair_guy/" target="_blank" rel="noopener noreferrer">\u201cWho is this legendary chair guy?\u201d</a> It is, by a wide margin, the most-circulated \u201cFang Yuan\u201d image the fandom has ever produced: a black-haired man in dark robes, reclining in an ornately carved wooden chair beneath a bare winter tree, hands folded, eyes closed, utterly at peace. It has been a Discord avatar, a phone wallpaper, a TikTok edit backdrop and the header image of more than one fan wiki. There is just one problem. It has never been Fang Yuan.</p>',

      '<h3>Meet the real subject: Sun Tuo, who never asked for any of this</h3>',
      '<p>The painting is the work of the Chinese illustrator <strong>Ibuki Satsuki</strong> (\u6668\u6728\u9e29 / washanapple), created for <em>Shan He Ren Jian</em> (also catalogued under the title <em>Yi Chui Wu Yue Tiao Man Ji</em>), a slice-of-life comic collection following the everyday lives of characters from <em>Jian Wang 3</em>, a wuxia-themed Chinese MMORPG set in the Tang Dynasty. The man in the chair is <strong>Sun Tuo</strong>, sometimes transliterated <strong>Ah-Tuo</strong>, a character with no documented connection to <em>Reverend Insanity</em> at all. Ibuki Satsuki is, separately, a well-known illustrator in her own right: she has drawn official novel covers for other webnovels and is especially known for <em>Jian Wang 3</em> and <em>Gu Jian 3</em> fan art, but <a href="https://www.reddit.com/r/ReverendInsanity/comments/1b3f5jz/are_the_artworks_from_ibuki_satsuki_official/?tl=vi" target="_blank" rel="noopener noreferrer">she has never once drawn anything related to Gu Zhen Ren\u2019s novel</a>. Readers on r/IbukiSatsukiArt confirm the same thing from the other direction: her actual bibliography is a list of <em>other</em> licensed illustration work, and Reverend Insanity is conspicuously, permanently, absent from it.</p>',

      '<h3>How a stranger became the face of a demon lord</h3>',
      '<p>The mechanism was mundane fandom physics. <em>Reverend Insanity</em> spent years as a text-only cult favorite: translated piecemeal, lacking an official manhua for most of its life, banned on its home platform, and never blessed with a wave of professional key art the way bigger webnovels were. Readers who wanted a face to put to the name went looking, and in the absence of anything official they reached for whatever handsome, black-robed, long-haired painting of a composed Chinese man they could find and simply <em>decided</em> it was him. One widely upvoted post on r/ReverendInsanity put it bluntly: <a href="https://www.reddit.com/r/ReverendInsanity/comments/1i8ldu9/we_ri_fans_have_all_reached_supreme_grandmaster/" target="_blank" rel="noopener noreferrer">\u201cWe RI fans have all reached supreme grandmaster level in theft path\u201d</a>, cataloguing the chair portrait alongside several other images of Sun Tuo (one pouring wine, another sifting grain by a riverbank) that had all, separately, been annexed as \u201cFang Yuan.\u201d As one commenter in a later thread summarized the whole affair: <em>\u201cBack when we lacked arts so we named every male character with long black hair and black eyes Fang Yuan.\u201d</em></p>',
      '<blockquote>\u201cIronically, I had been anticipating this moment when Fang Yuan (or the man in the picture) would sit in the chair and relax like that. I thought he had achieved immortality, or accomplished his goal, or was simply resting for a while. So I read the entire novel and couldn\u2019t find a written [scene] of it, only to discover later that it wasn\u2019t actually Fang Yuan.\u201d<cite>u/Low_Hat7118, r/ReverendInsanity</cite></blockquote>',
      '<p>By the time the truth started resurfacing in earnest (repeatedly, patiently, by users citing the same two words, <a href="https://www.reddit.com/r/ReverendInsanity/comments/1tmvjva/whats_with_fang_yuan_and_the_chair_seriously/" target="_blank" rel="noopener noreferrer">\u201cartist: Ibuki Satsuki, character: Sun Tuo\u201d</a>), the chair portrait had already won. It was simply too good a piece of propaganda for a character built on reinvention to give up.</p>',

      '<h3>LarpTok canonizes the theft</h3>',
      '<p>The mix-up did not stay contained to Reddit. As <em>Reverend Insanity</em> clips spread across TikTok\u2019s \u201cLARP-core\u201d philosophy-edit circuit, the chair image became the single most-used visual shorthand for Fang Yuan in edits captioned with his quotes, to the point that the mislabeling became a recognized meme in its own right. One TikTok, <a href="https://www.tiktok.com/@embershade94/video/7601257022264298774" target="_blank" rel="noopener noreferrer">\u201cThe viral Chair Guy meme\u201d by @embershade94</a>, exists specifically to explain to newcomers why the \u201cguy sitting on a chair\u201d clip they keep seeing is not, technically, Fang Yuan at all. Others, like <a href="https://www.tiktok.com/discover/fang-yuan-true-fan-art" target="_blank" rel="noopener noreferrer">@peak__seeker\u2019s \u201cChair Guy is not Fang Yuan? Explained\u201d</a> and @kayrinn__\u2019s breakdown of the misconception, turned correcting the record into content of its own. The confusion got thorough enough, and self-aware enough, that an entire satirical wiki entry now exists cataloguing \u201cFang Yuan (Chair Guy)\u201d as a meme-powered entity in his own right, half-joking that he possesses \u201cAbsorption: he completely absorbed Sun Tuo\u2019s identity; now his images are eternally associated with Fang Yuan.\u201d</p>',

      '<h3>The part where the mistake becomes the point</h3>',
      '<p>Here is the thing worth sitting with, longer than anyone sat with that chair: Fang Yuan, as a character, has no fixed sense of self to betray in the first place. His entire arc is built on shedding identities. He wears other people\u2019s faces with the Familiar Face Gu. He rebuilds his own body from scratch with the Sovereign Immortal Fetus Gu, inhabiting a form that is not his original one and was never meant to look like him. He transmigrates across five hundred years of his own life, splits his intentions across clones, and spends two thousand chapters proving that \u201cFang Yuan\u201d was never a face, a body, or even a fixed set of memories; it is a method, a will, a position relative to everyone else\u2019s plans. A character who is written to be infinitely replaceable, infinitely disguisable, and allergic to anything as rigid as a single canonical appearance was always going to be the easiest person in fiction to mistake for someone else. In a strange way, he can be everything, even beyond the boundaries of his own story, and the chair portrait is proof of just how far that reach extends.</p>',
      '<p>So no: it was never Fang Yuan sitting in that chair. It was Sun Tuo, a character from a completely different work, by a completely different artist, for a completely different fandom. But the identity was not stolen only by the ignorance of fans scrambling for a reference image. Read the novel\u2019s own logic back onto the mix-up, and it looks less like an accident and more like Fang Yuan doing to the internet exactly what he does to every grotto-heaven, inheritance and face he has ever taken: claiming something that was never his, quietly, patiently, until the claim became indistinguishable from the truth. The fandom did not steal Sun Tuo\u2019s face for Fang Yuan. Fang Yuan, as a narrative gravity well, pulled it in, the same way he pulls in resources, bodies, luck and entire clans that were never his to take. If anyone \u201cstole\u201d this image, the thief with the better claim to the crime is the demon lord himself.</p>',
      '<p>Read that way, the chair portrait stops being an embarrassing error and starts looking like one of the more sophisticated pieces of accidental literary criticism this fandom has ever produced. It is a symbol of Fang Yuan\u2019s top ascension in fictional writing: a character so thoroughly defined by reinvention, theft and the hollowing-out of other people\u2019s identities that his fandom reenacted his entire philosophy without realizing it, using a stranger\u2019s portrait as the unwitting vessel. The brilliance of Gu Zhen Ren\u2019s writing was never that Fang Yuan looks a certain way; it is that he does not need to. Somewhere, Sun Tuo is still sitting quietly in his chair, having never heard of Reverend Insanity, having become one of its most iconic pieces of unofficial canon anyway.</p>',

      '<h3>Fang Yuan Stolen Arts</h3>',
      '<p>This chair portrait is the first entry under a tag we are starting on this wiki: <strong>Fang Yuan Stolen Arts</strong>: a running record of images that fandom history has, at one point or another, crowned as Fang Yuan without his actual consent (or his artist\u2019s). It is not a short list. A companion piece of Sun Tuo pouring wine by a riverbank has made the same journey. <a href="https://www.reddit.com/r/okbuddybaka/comments/1qxwa3n/top_5_chair_guys/" target="_blank" rel="noopener noreferrer">A \u201cTop 5 chair guys\u201d roundup</a> turned the phenomenon into its own meta-meme outside the fandom entirely. A red-robed figure with arms spread wide in flight has been claimed and disclaimed in the same breath more than once. One Reddit thread even compares the chair portrait\u2019s aesthetic to a <em>completely unrelated</em> villain from a Mount Hua Sect manhwa, because at this point the image has been attributed to so many different properties that its actual origin keeps needing to be re-discovered. None of these pieces appear in this encyclopedia\u2019s art gallery, for the same reason the chair portrait does not: they are not Reverend Insanity fan art. They are Reverend Insanity <em>folklore</em>: a second, informal canon made entirely of other people\u2019s unrelated work, held together by nothing but how well it fits a character who was always going to outgrow his own illustrations.</p>',

      '<h3>Where the real art lives</h3>',
      '<p>None of this is a knock on the fandom\u2019s actual artists, who exist, and whose work is both plentiful and properly credited. OSOT\u2019s paintings, Kodoku Studio\u2019s fan manhua, and dozens of Chinese illustrators represented in <a href="/wiki/gallery">this wiki\u2019s gallery</a> have drawn Fang Yuan as himself, not borrowed, not misattributed, not quietly absorbed from somebody else\u2019s comic. If you want to know what Fang Yuan actually looks like when an artist sits down and draws Reverend Insanity on purpose, that gallery is the place to look. The chair, as magnificent as it is, was never one of them.</p>'
    ],
    sources: [
      {label: 'r/ReverendInsanity: "Who is this legendary chair guy?"', url: 'https://www.reddit.com/r/ReverendInsanity/comments/1rbnmzn/who_is_this_legendary_chair_guy/'},
      {label: 'r/ReverendInsanity: "What\u2019s with fang yuan and the chair? Seriously"', url: 'https://www.reddit.com/r/ReverendInsanity/comments/1tmvjva/whats_with_fang_yuan_and_the_chair_seriously/'},
      {label: 'r/ReverendInsanity: "Lol I always thought this story took inspiration from Reverend Insanity. This chair scene confirms it."', url: 'https://www.reddit.com/r/ReverendInsanity/comments/1p020ax/lol_i_always_thought_this_story_took_inspiration/'},
      {label: 'r/ReverendInsanity: "We RI fans have all reached supreme grandmaster level in theft path"', url: 'https://www.reddit.com/r/ReverendInsanity/comments/1i8ldu9/we_ri_fans_have_all_reached_supreme_grandmaster/'},
      {label: 'r/ReverendInsanity (Vietnamese): "Are the artworks from Ibuki Satsuki official?"', url: 'https://www.reddit.com/r/ReverendInsanity/comments/1b3f5jz/are_the_artworks_from_ibuki_satsuki_official/?tl=vi'},
      {label: 'r/IbukiSatsukiArt: artist biography thread', url: 'https://www.reddit.com/r/IbukiSatsukiArt/comments/1n551w0/biography/'},
      {label: 'r/okbuddybaka: "Top 5 chair guys"', url: 'https://www.reddit.com/r/okbuddybaka/comments/1qxwa3n/top_5_chair_guys/'},
      {label: 'TikTok: @embershade94, "The viral Chair Guy meme"', url: 'https://www.tiktok.com/@embershade94/video/7601257022264298774'},
      {label: 'TikTok: "Fang Yuan True Fan Art" (discover page, incl. @peak__seeker and @kayrinn__)', url: 'https://www.tiktok.com/discover/fang-yuan-true-fan-art'}
    ],
    related: ['fang-yuan', 'gallery', 'community-omniarch']
  },
  {
    slug: 'articles-the-hiatus-letter',
    featured: 2,
    category: 'Author Updates',
    title: "The Hiatus: Gu Zhen Ren's Depression",
    author: 'The Omniarch',
    dek: 'On September 23, 2026, after a month of silence, Reverend Insanity’s anonymous author finally told readers where he had gone, and the fandom that has spent years quietly worrying about him got the most honest answer it has ever received.',
    date: '2026-11-17',
    dateLabel: 'November 17, 2026',
    tags: ['Author Updates', 'Community', 'Gu Zhen Ren'],
    cover: '/assets/inline/gu-zhen-ren-hiatus-letter-sept2026-4k.webp',
    coverThumb: '/assets/inline/gu-zhen-ren-hiatus-letter-sept2026-2k.webp',
    coverDimensions: [3840, 2892],
    coverCredit: 'Source: the author’s own Qidian chapter page, posted under Xian Gong Kai Wu on September 23, 2026 at 17:12. Reproduced here for identification and commentary, not catalogued as a chapter of the novel.',
    coverCaption: 'The title Gu Zhen Ren gave his September 23, 2026 letter to readers: “正在被生活痛揍着……” (“Currently being beaten up by life…”).',
    excerpt: 'For a month, Xian Gong Kai Wu simply stopped updating. When Gu Zhen Ren finally broke the silence, he did not blame his publisher, or his readers, or even his health alone. He told them, plainly, that he had been diagnosed with mild depression and anxiety, and that this was not the first time writing had nearly broken him.',
    body: [
      '<p>For a month, chapters of <em>Xian Gong Kai Wu</em> (the serialized fantasy Gu Zhen Ren has been writing since April 2024, two books on from the banned <em>Reverend Insanity</em>) simply stopped appearing. No placeholder chapter, no announcement, nothing. Readers filled the silence the way readers always do: worried comments, a few jokes, a lot of “is he okay” posted into a comment section the author may or may not have been reading. A month earlier he had mentioned catching COVID-19 again and asked for a week off. The week came and went. Then another three.</p>',

      '<h3>The letter</h3>',
      '<p>Then, on <strong>September 23, 2026 at 17:12</strong>, something appeared on Qidian that was not a chapter. It was titled, simply, <em>“正在被生活痛揍着……,”</em> or <em>“Currently being beaten up by life…,”</em> and it ran to 908 words, the most direct account Gu Zhen Ren has ever given his readers of what a hiatus actually costs him. The translation that circulated afterward on <a href="https://www.reddit.com/r/ReverendInsanity/comments/1wp03jm/latest_news_gu_zhen_ren_is_currently_dealing_with/" target="_blank" rel="noopener noreferrer">r/ReverendInsanity</a> opens with an apology, not an excuse:</p>',
      '<blockquote>“During this month-long hiatus, many of you left caring messages, while many others were eager for updates. First of all, I sincerely want to say to everyone: I am deeply sorry! It was wrong of me to leave everyone who cares about this story hanging and waiting in vain for so long, and I have kept this sense of guilt in my heart.”<cite>Gu Zhen Ren, September 23, 2026</cite></blockquote>',
      '<p>What follows is unusually specific for a webnovel author’s update post. He describes years of desk work and an irregular schedule finally catching up with him physically: fatigue, a head that felt tense after even brief concentration, then insomnia so persistent that days turned foggy and exhausting. Then he names what came next in plain clinical terms:</p>',
      '<blockquote>“I went to the hospital for an evaluation, and it was diagnosed as mild depression accompanied by anxiety. When I’m in a good state, my mind is clear and I feel everything is manageable. But once an episode hits, I plunge into powerlessness and self-doubt. Even though I know what to write, I lack the strength to put pen to paper. My emotions swing wildly, floating and sinking like waves, completely beyond my control.”<cite>Gu Zhen Ren, September 23, 2026</cite></blockquote>',
      '<p>He is careful, almost defensively so, to draw a line between explaining and excusing: “I will not use health issues as a permanent shield, nor am I playing the pity card to seek sympathy. A hiatus is a hiatus, and the responsibility lies solely with me.” He describes a course of medication, adjusted sleep schedules and psychological counselling, deliberately cutting down on information overload, and forcing himself outside to walk and clear his head, and he is equally careful not to promise a fast fix. There is no return date in the letter. Instead there is a plan to rebuild in short, fixed-duration writing sessions and bring the update frequency back “step by step,” once the recovery “consolidates further.”</p>',

      '<h3>Not the first time</h3>',
      '<p>Readers who have followed Gu Zhen Ren for more than a few years recognized the shape of this letter immediately, because it is not the first one like it. After <em>Reverend Insanity</em> itself was pulled from Qidian in 2019 amid a nationwide crackdown on web fiction, the author wrote in a 2020 preface to his next book that the ban had produced “the biggest crisis” of his writing career:</p>',
      '<blockquote>“I have signs of depression and almost bid farewell to my profession as an author. The process is very painful, suffering every day. So, day by day, month by month, slowly enduring it. The exterior is calm and peaceful, while my heart is turbulent and dark, walking between the cliffs.”<cite>Gu Zhen Ren, preface, 2020</cite></blockquote>',
      '<p>A Q&amp;A session in the series’ official QQ group, later translated and <a href="https://www.reddit.com/r/ReverendInsanity/comments/y9r9b9/qas_of_ri_from_gu_zhen_ren_author_and_fans_in/" target="_blank" rel="noopener noreferrer">archived on r/ReverendInsanity</a>, put the same period in starker terms still: “When RI was banned, I almost got depressive disorder. It took me months to get better,” he told fans directly, adding that his life “went miserable for months” afterward. This encyclopedia will not reproduce the fuller detail of that period’s darkest line here, except to note that it is a matter of public record in the fandom and that the author describes having since recovered from it. The pattern across six years (a ban-era crisis in 2019–2020, a financially strained hiatus during <em>Infinite Bloodcore</em> in 2023, and now a clinically diagnosed episode in 2026) is less a string of unrelated incidents than a single, ongoing cost that writing this particular career has repeatedly extracted from one person.</p>',

      '<h3>How the fandom responded</h3>',
      '<p>If the letter itself was unusually candid, the response underneath it was unusually gentle for a comment section used to counting the days between updates. “Sending prayers,” read one of the first replies. “My goat is currently recovering from being too peak,” wrote another, “his spirit is strong, but the human body is weak.” A reader identified the irony first: “A hiatus is indeed still a hiatus… if anyone complains about it, their brains are smoother than a primeval stone.” Another simply wrote, “I for one never complained. Understanding is a show of maturity.”</p>',
      '<p>This was not a one-off outpouring. It is a pattern of its own. In 2023, with the author visibly struggling through <em>Infinite Bloodcore</em>, a thread titled <a href="https://www.reddit.com/r/ReverendInsanity/comments/17ommqu/lets_put_our_heads_together_and_support_gu_zhen/" target="_blank" rel="noopener noreferrer">“Let’s put our heads together and support Gu Zhen Ren”</a> tried to organize a way to get money to an author who, as one commenter noted, “cannot make any profits from his previous books” because of the ban. A separate, long-running thread simply invites <a href="https://www.reddit.com/r/ReverendInsanity/comments/1eymvyy/i_am_chinese_please_go_here_if_you_want_to_leave/" target="_blank" rel="noopener noreferrer">messages for the author to read</a>, filled with lines like “please take care of your health, there is only one of you in this world” and “we love you.” None of this is the kind of attention a studio public-relations team manufactures. It is a fandom that built its own, slower infrastructure for checking on a stranger it has never met and, by his own account, probably never will.</p>',

      '<h3>What this changes, and what it does not</h3>',
      '<p>The letter does not restart <em>Reverend Insanity</em>, which remains banned, unfinished, with its story unresolved, and outside Gu Zhen Ren’s control to revive even if his health fully recovers tomorrow. It does not set a date for <em>Xian Gong Kai Wu</em>’s next chapter, and it explicitly asks readers not to expect one soon. What it does is close, for now, a month of silence with something more valuable than a chapter: an honest account from a person the fandom has spent years reducing to a pen name, a reputation and a long list of grievances about pacing. “Writing is my passion and my responsibility,” he wrote near the end of the letter, “but the prerequisite is that I must stabilize myself first.”</p>',
      '<p>It is a strange thing to read a sentence like that from the creator of a protagonist defined by his refusal to ever stop, rest, or admit weakness. Fang Yuan schemes through broken bodies, burned clans and five hundred years of accumulated damage without once putting down the pen on his own ambitions. His author, it turns out, is made of considerably more ordinary material, and says so, plainly, in 908 words that did more to humanize him than seven years of chapters ever needed to. This encyclopedia wishes him a genuine, unhurried recovery.</p>'
    ],
    sources: [
      {label: 'r/ReverendInsanity: "Latest News: Gu Zhen Ren is currently dealing with health issues and mild depression" (full translated letter, Sept 23–24, 2026)', url: 'https://www.reddit.com/r/ReverendInsanity/comments/1wp03jm/latest_news_gu_zhen_ren_is_currently_dealing_with/'},
      {label: 'Mysteries (@LOTM_WORLD) on X: announcement thread, September 23, 2026', url: 'https://x.com/LOTM_WORLD/status/2102807542321545368'},
      {label: 'r/ReverendInsanity: "When RL was banned, Gu Zhen Ren suffering from depression" (2020 preface quotes)', url: 'https://www.reddit.com/r/ReverendInsanity/comments/1hkm9dt/when_rl_was_banned_gu_zhen_ren_suffering_from/'},
      {label: 'r/ReverendInsanity: "Q&As of RI from Gu Zhen Ren (author) and fans in official QQ group"', url: 'https://www.reddit.com/r/ReverendInsanity/comments/y9r9b9/qas_of_ri_from_gu_zhen_ren_author_and_fans_in/'},
      {label: 'r/ReverendInsanity: "Let’s put our heads together and support Gu Zhen Ren" (2023)', url: 'https://www.reddit.com/r/ReverendInsanity/comments/17ommqu/lets_put_our_heads_together_and_support_gu_zhen/'},
      {label: 'r/ReverendInsanity: "I am Chinese, please go here if you want to leave a message for RI authors!"', url: 'https://www.reddit.com/r/ReverendInsanity/comments/1eymvyy/i_am_chinese_please_go_here_if_you_want_to_leave/'},
      {label: 'Scribd mirror: "Gu Zhen Ren: Ban Update & New Novel" (2020 preface, English translation)', url: 'https://www.scribd.com/document/912937083/Very-Important-Prelude'}
    ],
    related: ['gu-zhen-ren', 'authors-preface', 'community-omniarch']
  },
  {
    slug: 'articles-the-vote-that-wasnt-about-the-book',
    category: 'Author Updates',
    title: 'The Vote That Wasn’t About The Book: How a Banned Novel Won Qidian’s 20th Anniversary Poll Anyway',
    author: 'The Omniarch',
    dek: 'Reverend Insanity could not appear on the ballot for Qidian’s own 20-year “greatest work” vote: it had been banned off the platform since 2019. So its fans voted for something else instead, and won.',
    date: '2026-11-23',
    dateLabel: 'November 23, 2026',
    tags: ['Fan Culture', 'Author Updates', 'Xian Gong Kai Wu'],
    cover: '/assets/inline/xian-gong-kai-wu-top40-nomination-4k.webp',
    coverThumb: '/assets/inline/xian-gong-kai-wu-top40-nomination-2k.webp',
    coverDimensions: [3840, 672],
    coverCredit: 'Screenshot: a nomination-rank card from Qidian’s “Battle of the Gods” (诸神之战) 20th-anniversary vote, January 2025, reproduced here for identification and commentary.',
    coverCaption: 'Xian Gong Kai Wu, credited to “Gu Zhen Ren,” sitting at nomination rank No. 40, early in a vote it would eventually win outright.',
    excerpt: 'In January 2025, Qidian asked readers to crown the single greatest web novel of its first twenty years. Reverend Insanity, banned and delisted since 2019, was not eligible to compete. Its fans entered a different book instead, and dragged it, through weeks of vote-rigging purges and rival-fandom civil war, all the way to first place.',
    body: [
      '<p>Every so often, a platform tries to settle an argument that was never really designed to be settled, and the result tells you more about the audience than about the art. In December 2024, Qidian (the Chinese web-fiction platform that has published more serialized fantasy than any other site on Earth) opened a public vote called <strong>诸神之战</strong>, “Battle of the Gods,” to mark its twentieth anniversary. The premise was simple: readers would nominate and vote for the single greatest web novel the platform had ever hosted. The premise broke almost immediately, because the platform’s most notorious ghost was not allowed to compete for its own crown.</p>',

      '<h3>A ballot with a banned name missing from it</h3>',
      '<p><em>Reverend Insanity</em> (蛊真人) had been pulled from Qidian in 2019 during a nationwide crackdown on web fiction, its catalogue entry withdrawn, its story left unfinished. By 2025 its author, writing under the same pen name, <strong>Gu Zhen Ren</strong>, had moved on to a new serialization called <em>Xian Gong Kai Wu</em> (仙工开物), only nine months into its run and, by the standards of a twenty-year retrospective vote, barely a new arrival. Nobody could cast a ballot for the book that actually belonged in the conversation. So, in large enough numbers to bend the entire event around them, fans of the banned original decided to cast it for the only book left standing with the author’s name attached to it.</p>',
      '<p>It did not start as a sure thing. Early in the vote, <a href="https://zhuanlan.zhihu.com/p/17206819391" target="_blank" rel="noopener noreferrer">observers on Zhihu</a> clocked <em>Xian Gong Kai Wu</em> sitting around nomination rank No. 40, one new, modestly performing book among hundreds of nominees, most of them with twenty years of accumulated readership behind them. Its own commercial numbers made the point starkly: when the novel’s first paid chapters went up for sale, it moved roughly 56,555 first-subscriptions and hit only two of four milestone reward tiers: solid, unremarkable, nothing close to what a reader-poll frontrunner usually looks like. Whatever won this vote was not going to win it on the new book’s own merits.</p>',

      '<h3>How you turn an also-ran into a movement</h3>',
      '<p>What changed the math was the same machinery that had turned <em>Reverend Insanity</em> into a short-video cult phenomenon in the first place. <a href="https://news.qq.com/rain/a/20250108A0A94U00" target="_blank" rel="noopener noreferrer">Tencent News reported</a> that the vote’s mechanic itself rewarded tenure: the longer a Qidian account had existed, the more votes it was issued, which meant the campaign’s most valuable foot soldiers were not casual new fans but longtime accounts dusted off specifically for this fight. Douyin and Kuaishou clips promising photo or video rewards for vote screenshots spread the campaign into unrelated corners of the internet; organizers raided comment sections of videos that had nothing to do with web fiction at all, leaving vote instructions behind like flyers. Qidian, for its part, repeatedly purged what it called “abnormal votes” over the following weeks, in what Tencent’s second, more detailed account called <a href="https://news.qq.com/rain/a/20250117A09S4000" target="_blank" rel="noopener noreferrer">a tug-of-war (拉锯战)</a> between <em>Xian Gong Kai Wu</em> and its nearest rival, a purge-and-resurge cycle that an account-recycling exploit (players re-registering burner accounts purely to re-farm tenure-based votes) eventually got caught up and swept away in too.</p>',
      '<p>The vote did not stay contained to Chinese-language platforms, either. On <a href="https://www.reddit.com/r/ReverendInsanity/comments/1ht2doi/vote_for_reverend_insanity_%E4%BB%99%E5%B7%A5%E5%BC%80%E7%89%A9_on_the_qidian/" target="_blank" rel="noopener noreferrer">r/ReverendInsanity</a>, English-reading fans who had never used the Qidian app in their lives posted step-by-step guides for downloading it, signing in with an Apple ID or WeChat, swapping a +86 country code for their own, and clawing their way to a single daily vote, sometimes earning a second ticket only by correctly answering ten trivia questions about Chinese literature they could barely read. It was, by any measure, an absurd amount of effort to spend electing a novel most of the voters were not actually reading. That was rather the point.</p>',

      '<h3>A civil war inside the leaderboard</h3>',
      '<p>The vote’s middle stretch turned into something closer to reality television than a literary poll. According to Tencent’s account, prolific fantasy author <strong>Chen Dong</strong> (辰东) briefly saw all seven of his published works sweep into the top ten simultaneously, an avalanche that collapsed almost immediately into open warfare between his two biggest fanbases, one backing <em>Zhe Tian</em> (遮天) and the other backing <em>Perfect World</em> (完美世界). <em>Xian Gong Kai Wu</em>’s own fans read the rift and exploited it directly, splitting the opposition further rather than trying to out-vote a unified front. They also struck a more cooperative arrangement elsewhere: an informal “mutual honest vote-trading” pact (诚信互刷) with fans of <em>Mysteries of the Immortal Puppet Master</em> (神秘复苏), each side agreeing to boost the other rather than fight over the same block of votes.</p>',
      '<p>Help arrived from an unrelated grudge, too. <em>Lord of Mysteries</em> (诡秘之主) entered the vote as a heavy favorite, until fans still furious over the widely panned ending of author 乌贼’s other serialization, <em>Circle of Fate</em> (宿命之环), flooded the poll specifically to drag his numbers down, collateral damage that happened to clear space near the top of the leaderboard for everyone else still climbing. Not every publisher wanted a piece of the circus: <em>Perfect World</em>’s own official Tieba forum went so far as to publicly announce it would not participate in the vote discourse at all, declining to organize its fanbase the way nearly everyone else had.</p>',

      '<h3>The result</h3>',
      '<p>When the dust settled, the final tally (corroborated independently by both Zhihu and Tencent News) read: 1st, <em>Xian Gong Kai Wu</em>; 2nd, <em>Zhe Tian</em>; 3rd, <em>Mysteries of the Immortal Puppet Master</em>; 4th, <em>Perfect World</em>; 5th, <em>Battle Through the Heavens</em>; 6th, <em>Lord of Mysteries</em> (still recovering from the <em>Circle of Fate</em> backlash); 7th, <em>A Record of a Mortal’s Journey to Immortality</em>; 8th, <em>God’s Tomb</em>; 9th, <em>Dao-Weird Immortal</em>; 10th, <em>Swallowed Star</em>. A nine-month-old novel with middling first-subscription numbers had out-polled twenty years of the platform’s most decorated franchises, entirely on the strength of a fandom voting for a different book than the one on the screen.</p>',
      '<p>Tencent’s own headline did not pretend this was a literary verdict: the piece was titled, bluntly, <a href="https://news.qq.com/rain/a/20250117A09S4000" target="_blank" rel="noopener noreferrer">“Turned by a million angry readers into a fandom performance-art piece”</a> (被百万愤怒读者玩成了一场饭圈行为艺术), framing the entire month as proof that “even [traditional web-fiction giants] must kneel before short-video-platform traffic” (在抖音流量面前也要跪). Whatever the vote measured, it was not which book Qidian’s readers thought was best written.</p>',

      '<h3>“Please do not resort to illegal or inappropriate methods”</h3>',
      '<p>Gu Zhen Ren watched the chaos unfold around his own name with visibly mixed feelings. In <a href="https://www.reddit.com/r/ReverendInsanity/comments/1hsdcvj/gu_zhen_ren_authors_note_for_new_year_2025_hello/" target="_blank" rel="noopener noreferrer">a New Year’s author’s note posted as the vote neared its close</a>, he opened with an apology rather than a victory lap:</p>',
      '<blockquote>“First, I must apologize! I deeply regret the unpleasant experience some of you may have encountered during the Battle of the Gods event. I am truly humbled and overwhelmed because I know that my recent busy schedule and health issues have resulted in insufficient updates, falling short of your support and expectations.”<cite>Gu Zhen Ren, author’s note, January 2025</cite></blockquote>',
      '<p>He was explicit about the one thing he did not want his readers doing on his behalf:</p>',
      '<blockquote>“Fake votes will not count. The voting process is continuously monitored. Missteps could result in locked votes, which would be counterproductive. Above all, please do not resort to illegal or inappropriate methods to garner votes for me. This is the last thing I want to see!”<cite>Gu Zhen Ren, author’s note, January 2025</cite></blockquote>',
      '<p>And then, almost in passing, he drew the line back to a fight this fandom had fought once before, a smaller, earlier dress rehearsal for exactly this kind of mass mobilization:</p>',
      '<blockquote>“This situation reminded me of Qidian’s 515 Event back in 2018. The ‘Gu Xian’ team broke through in fierce competition and ranked near the top, which could not help but stir a lot of emotion!”<cite>Gu Zhen Ren, author’s note, January 2025</cite></blockquote>',
      '<p>“Gu Xian” (蛊仙) was an early working title for <em>Reverend Insanity</em> itself, back when it was still climbing Qidian’s charts under its own name, years before any of this became necessary. The parallel was not an accident. According to Tencent’s reporting, Gu Zhen Ren later thanked readers in an author’s note for helping him “fulfill a dream of storming the heavens” (圆一个战天庭的梦), the kind of line that only means something if you already know which heaven, and which court, his actual protagonist spent five hundred years trying to burn down.</p>',

      '<h3>What the vote actually proved</h3>',
      '<p>No part of this changes <em>Reverend Insanity</em>’s status. It is still banned, still absent from Qidian’s catalogue, still unfinished a chapter short of its final battle, and winning a poll under a different book’s name does not get it restored. What the vote did prove (expensively, chaotically, and in front of millions of readers who had no horse in the race) is that seven years after the ban, the fandom built around a deleted novel is still large enough, organized enough, and angry enough to reroute an entire platform’s anniversary celebration around its own grief. Readers who could not vote for the book they loved simply found the closest thing still standing and made it carry the weight anyway. That is not generally what “greatest work in twenty years” polls are built to measure. It turned out to be exactly what this one did.</p>'
    ],
    sources: [
      {label: '知乎 (Zhihu): “起点二十年神作投票结束，仙工开物登顶” (final vote tally and analysis)', url: 'https://zhuanlan.zhihu.com/p/17206819391'},
      {label: '腾讯新闻 (Tencent News): “起点的‘网文神作’排行出来了” (vote mechanics, author alias, campaign tactics)', url: 'https://news.qq.com/rain/a/20250108A0A94U00'},
      {label: '腾讯新闻 (Tencent News): “被百万愤怒读者玩成了一场饭圈行为艺术” (detailed blow-by-blow of the vote war)', url: 'https://news.qq.com/rain/a/20250117A09S4000'},
      {label: 'r/ReverendInsanity: “Vote for Reverend insanity 仙工开物 on the Qidian Chinese app” (fan voting guide)', url: 'https://www.reddit.com/r/ReverendInsanity/comments/1ht2doi/vote_for_reverend_insanity_%E4%BB%99%E5%B7%A5%E5%BC%80%E7%89%A9_on_the_qidian/'},
      {label: 'r/ReverendInsanity: “[Gu Zhen Ren Author’s Note for New Year] 2025, hello!” (translated author’s note)', url: 'https://www.reddit.com/r/ReverendInsanity/comments/1hsdcvj/gu_zhen_ren_authors_note_for_new_year_2025_hello/'},
    ],
    related: ['gu-zhen-ren', 'articles-the-hiatus-letter', 'community-omniarch']
  },
  {
    slug: 'articles-infinite-bloodcore-profile',
    category: 'Author Updates',
    title: 'Infinite Bloodcore: The Novel Gu Zhen Ren Wrote With Everything Except Fang Yuan',
    author: 'The Omniarch',
    dek: 'Between the ban that erased Reverend Insanity and the vote that made Xian Gong Kai Wu famous, Gu Zhen Ren spent four years writing a shipwreck survival epic with a moral knight for a protagonist, the strangest, least-discussed book of his career.',
    date: '2026-11-23',
    dateLabel: 'November 23, 2026',
    tags: ['Infinite Bloodcore', 'Gu Zhen Ren', 'Author Updates'],
    cover: '/assets/inline/infinite-bloodcore-cover-4k.webp',
    coverThumb: '/assets/inline/infinite-bloodcore-cover-2k.webp',
    coverDimensions: [2879, 3840],
    coverCredit: 'Cover art: Infinite Bloodcore (无限血核), official Qidian book listing. Reproduced here for identification and commentary.',
    coverCaption: 'Infinite Bloodcore (无限血核), serialized 2020–2024, the Western-fantasy survival epic Gu Zhen Ren wrote in the gap between Reverend Insanity’s ban and Xian Gong Kai Wu.',
    excerpt: 'Most readers who know Gu Zhen Ren know him for Reverend Insanity, and some now know him for Xian Gong Kai Wu. Almost nobody talks about the book he wrote in between: a four-year, 3.1-million-character survival epic about a shipwrecked knight who refuses to stop being decent.',
    body: [
      '<p>When <em>Reverend Insanity</em> was pulled from Qidian in 2019, Gu Zhen Ren did not quietly retire the pen name and vanish, and he did not try to write a safer version of the same book. He did something harder to explain: he built an entirely different novel, in a different genre, with a protagonist who is in almost every way Fang Yuan’s opposite. The book was <strong><em>Infinite Bloodcore</em></strong> (无限血核), serialized from 2020 to 2024, and it remains the least-discussed major chapter of his career, overshadowed on one side by the novel that made him infamous and on the other by the one that would eventually make him, improbably, a 20th-anniversary poll winner.</p>',

      '<h3>A knight, not a schemer</h3>',
      '<p>The premise could not be further from a five-hundred-year revenge plot built on gu worms and betrayal. <em>Infinite Bloodcore</em> opens with <strong>Zhen Jin</strong>, a young Templar Knight of the Bai Zhen Clan in the Sheng Ming Empire, shipwrecked and stripped of his memories on a hostile, monster-infested island. He does not remember his own past, but he remembers (or simply refuses to abandon) his code: fairness, duty, the refusal to lie even when lying would be easier. He spends the opening volume trying to hold a camp of desperate castaways together under that code while something else complicates the picture considerably: Zhen Jin is secretly able to transform into a beast, a power he has to hide from the very people trusting him as their decent, upstanding leader. An early chapter has him talking himself through the fear of discovery in the third person: <em>“I am a leader, I will lead these people off this island. Regardless of how they regard me, I will practice my knightly principles.”</em> His companion through all of it, <strong>Zi Di</strong> (eventually his wife, and the <em>only</em> female lead Gu Zhen Ren has ever written across his bibliography), keeps him alive through blood transfusions, improvised medicine, and a loyalty that never requires him to be anything other than what he claims to be.</p>',
      '<p>The worldbuilding leans deliberately Western: a human empire ruled by a demigod emperor, a nobility stratified into baron, viscount, count and up, other sentient species sharing the setting (one castaway is noted to have “a rich life experience as a goblin”), and a magic-and-bloodline power system that has nothing to do with Gu Dao or Immortal Gu at all. None of it reads like a xianxia writer dabbling. According to the author’s own account, the book’s outline took two months to plan and five or six revision passes before the first chapter went up, drawing on research into biology, wilderness survival and European historical settings, an unusually heavy prep cycle for a web serial.</p>',

      '<h3>The deliberate opposite of Fang Yuan</h3>',
      '<p>Fans who picked up <em>Infinite Bloodcore</em> expecting Fang Yuan in a new coat quickly discovered it was not built to deliver that. One of the earliest and most-cited defenses of the book, <a href="https://www.reddit.com/r/ReverendInsanity/comments/mjx3ux/why_you_should_give_infinite_bloodcore_a_try/" target="_blank" rel="noopener noreferrer">“Why you should give Infinite BloodCore a try”</a>, put the contrast plainly: <em>“Unlike RI, IB does not have a villainous MC like Fang Yuan… there is instead a much greater focus on morality. The brilliance of IB comes from viewing how even the most seemingly rigidly moralistic human personalities can change when forced against the wall by cold rationalism… Where RI focuses on the individual, IB is about the group. Where RI had a relatively cliched ‘dog eat dog’ Xianxia world, IB examines a much more nuanced and realistic world.”</em> The same poster was careful to add what became the standard disclaimer for anyone recommending the book ever since: <em>“I won’t pretend that IB is a continuation of RI. It’s not. It differs in ideas and execution.”</em></p>',
      '<p>The experimentation went beyond theme. Later readers who finished the whole run noted that <a href="https://www.reddit.com/r/ReverendInsanity/comments/1qlds0o/infinite_bloodcore_translation_complete/" target="_blank" rel="noopener noreferrer">Gu Zhen Ren structured its two books in entirely different registers</a>: the first volume written like a movie script tracking one tight survival scenario, the second restructured into a multiple-point-of-view group drama. “Gu Zhenren wanted to create something new, something different, something that went against the three golden rules of webnovel writing,” one retrospective review summarized. “He wanted to improve as a writer, and as such, was highly experimental with his writing style.”</p>',

      '<h3>A slow burn that lost readers before it won them back</h3>',
      '<p>The experiment cost the book readers, at least at first. <em>Infinite Bloodcore</em> opens slowly by webnovel standards: heavy on environmental description, survival logistics and internal moral debate, light on the schemes and power escalation that hooked <em>Reverend Insanity</em>’s audience in its first chapters. A <a href="https://www.reddit.com/r/ReverendInsanity/comments/zh4o4n/infinite_bloodcore/" target="_blank" rel="noopener noreferrer">2022 discussion thread</a> captured the split verdict in real time: one reader called the opening “as slow as it can be but good at the same time,” while another admitted bluntly, “It starts, feels and probably will be your generic chinese novels… trying to justify random power ups of MC by ‘amnesia’… such a bad writing.” A third pushed back with the line that would end up defining the book’s entire reputation: “have some patience[,] the author is still the same man who [made] RI.”</p>',
      '<p>Patience, it turned out, was the right call for a meaningful slice of the audience. By the time the full translation wrapped, one reader called it flatly <a href="https://www.reddit.com/r/ReverendInsanity/comments/1qlds0o/infinite_bloodcore_translation_complete/" target="_blank" rel="noopener noreferrer">“a masterpiece, a 10/10 novel that everyone should read, and Gu Zhenren’s best literary work of his career”</a>, going so far as to suggest the author “should just go into traditional publishing.” Others were more measured but still generous: “It cant really compare to RI, but on its own its pretty decent,” read one typical assessment, while another reader who had read <em>Reverend Insanity</em> four times over insisted “I don’t know why everyone calls it mid… infinite blood core is good.” The consensus that emerged was less a ranking than a boundary: judged as a sequel to Fang Yuan, it disappoints by design; judged as its own book, a meaningful share of readers rate it among the author’s best work.</p>',

      '<h3>What the numbers say</h3>',
      '<p>On the Chinese side, <a href="https://www.qidiantu.com/info/1013607299" target="_blank" rel="noopener noreferrer">Qidian’s own book-data listings</a> show <em>Infinite Bloodcore</em> finishing at roughly 3.14 million characters, with over 70,000 “true fans,” north of 1.2 million total collections and a “精品” (featured/quality) badge the book earned during its run: solid numbers for a book written under the shadow of its author’s most famous work being erased. They are also, pointedly, smaller numbers than <em>Reverend Insanity</em> ever put up, and the book’s own update history shows the strain behind them: data aggregator analysis found a serialization pocked with leave-of-absence notices, a steep slowdown in 2021 down to roughly 240,000 characters for the year, and chapters later tagged with the character “修” (“revised”), all consistent with the same health struggles the author would eventually describe in detail years later in <a href="/wiki/articles-the-hiatus-letter">his 2026 hiatus letter</a>. <em>Infinite Bloodcore</em> was never a side project written in comfort; it was written by someone rebuilding a career and a sense of purpose at the same time, one strained update at a time.</p>',

      '<h3>Where it leads</h3>',
      '<p>Gu Zhen Ren closed out <em>Infinite Bloodcore</em> in April 2024 and moved directly into his next serialization, <em>Xian Gong Kai Wu</em> (仙工开物), the book that, less than a year later, would be swept to an improbable first-place finish in <a href="/wiki/articles-the-vote-that-wasnt-about-the-book">Qidian’s 20th-anniversary “greatest work” vote</a>, not because it had out-written four million characters of competition, but because it was the only vessel left standing for a fandom that still wanted to vote for <em>Reverend Insanity</em>. <em>Infinite Bloodcore</em> sits quietly in between those two headline-grabbing chapters of the author’s story: unbanned, uncontroversial, un-viral, and, to the readers who actually finished it, one of the most interesting things he has ever written. It never tried to be Fang Yuan again. Most of its fans, eventually, stopped wanting it to.</p>'
    ],
    sources: [
      {label: 'r/ReverendInsanity: "Why you should give Infinite BloodCore a try" (2021)', url: 'https://www.reddit.com/r/ReverendInsanity/comments/mjx3ux/why_you_should_give_infinite_bloodcore_a_try/'},
      {label: 'r/ReverendInsanity: "infinite bloodcore" discussion thread (2022)', url: 'https://www.reddit.com/r/ReverendInsanity/comments/zh4o4n/infinite_bloodcore/'},
      {label: 'r/ReverendInsanity: "Infinite Bloodcore Translation Complete" (retrospective review)', url: 'https://www.reddit.com/r/ReverendInsanity/comments/1qlds0o/infinite_bloodcore_translation_complete/'},
      {label: '起点图 (Qidiantu): Infinite Bloodcore book-data listing', url: 'https://www.qidiantu.com/info/1013607299'},
      {label: '知乎 (Zhihu): "6本被封！爆火的小说成禁书！蛊真人的更新统计" (update-history analysis)', url: 'https://zhuanlan.zhihu.com/p/2010732379464021617'}
    ],
    related: ['gu-zhen-ren', 'articles-the-hiatus-letter', 'articles-the-vote-that-wasnt-about-the-book']
  },
  {
    slug: 'articles-mythbusting-gu-zhen-ren-rumors',
    category: 'Mythbusting',
    title: 'Mythbusting Gu Zhen Ren: Six Rumors the Tieba Faithful Keep Having to Debunk',
    author: 'The Omniarch',
    dek: 'When an author and his most famous book both get erased from search results, the vacuum fills with something, and for Reverend Insanity, it filled with secret endings, Japanese knockoffs, and a conspiracy theory involving the author of Soul Land.',
    date: '2026-11-23',
    dateLabel: 'November 23, 2026',
    tags: ['Mythbusting', 'Community', 'Gu Zhen Ren'],
    cover: '/assets/inline/gu-zhen-ren-search-blocked-4k.webp',
    coverThumb: '/assets/inline/gu-zhen-ren-search-blocked-2k.webp',
    coverDimensions: [3840, 2926],
    coverCredit: 'Screenshot: a Baidu search for "蛊真人" ("Gu Zhen Ren"), illustrating how thoroughly the name has been scrubbed from mainstream Chinese search results. Reproduced here for identification and commentary.',
    coverCaption: 'Search "蛊真人" on Baidu and you will not find the author or his banned novel at all: a vacuum that six years of rumors have been happy to fill instead.',
    excerpt: 'Type the author’s name into a mainstream Chinese search engine and nothing useful comes back. Into that silence, the fandom has poured secret endings, a Japanese knockoff, a Soul Land grudge theory, and more. Baidu Tieba’s own moderators have spent years quietly debunking all of it. Here is the ledger.',
    body: [
      '<p>Search “蛊真人” (Gu Zhen Ren’s own pen name) on Baidu, and the results come back almost entirely unrelated: a CCTV documentary about Miao ethnic minority gu-poison folklore, a totally different news story about a hacked social media account, nothing about the author or the banned novel that made his name. A <a href="https://zhuanlan.zhihu.com/p/2010732379464021617" target="_blank" rel="noopener noreferrer">2026 Zhihu analysis</a> that tried to run the same search came away with the same conclusion: “search engines have basically blacklisted or redirected the term entirely.” When the official record goes this quiet, a fandom does not stay quiet along with it: it starts filling the silence with its own guesses, and some of those guesses have had six years to calcify into things people now repeat as fact. Reverend Insanity’s own Baidu Tieba forum, 蛊真人吧, has spent years running its own informal fact-check desk against exactly this problem. Here is a tour through the rumor mill, and what actually holds up.</p>',

      '<h3>Myth #1: “It just got unbanned” (it did not: you are thinking of the overseas listing)</h3>',
      '<p>This is the most persistent rumor going, and it resurfaces every few months with a fresh wave of excited TikTok and Douyin videos. The confusion traces back to a real event: the English-language Qidian International listing of the novel went offline around January 2025 and was quietly restored months later, by most Tieba accounts’ reckoning sometime around September 2025. A detailed Tieba post dedicated specifically to killing this rumor laid out the timeline bluntly: the overseas listing had already been back for five or six months by the time certain bloggers started breathlessly reposting it as breaking news, citing a comment thread where a reader had already written “he’s back” months earlier. The mainland Chinese original (the actual <em>Reverend Insanity</em>, under its actual Chinese title) remains exactly where it has been since 2019: delisted, unrestorable without a government reversal, and not coming back because an overseas mirror flickered on and off. <strong>Verdict: false, by conflation.</strong> Something real happened; it just was not the thing people think happened, and it did not happen to the version of the book most fans actually care about.</p>',

      '<h3>Myth #2: Soul Land’s author got Reverend Insanity banned out of jealousy</h3>',
      '<p>This one shows up constantly in English-language discussion too, usually some version of: Tang Jia San Shao (唐家三少), author of the mega-hit <em>Soul Land</em> and a member of a cultural-policy advisory body, allegedly used his position to get a rival author’s book banned. It is a satisfying story: a literal industry titan, personally jealous, pulling government strings against a smaller writer. It is also a rumor the Tieba forum itself lists explicitly among the myths its own curated debunking-video playlist exists to kill, right alongside “will the protagonist get swapped partway through” and “is a side character based on the author’s real daughter.” Even fans repeating the theory on <a href="https://www.reddit.com/r/ReverendInsanity/comments/1g4hqu5/reverend_insanity_real_update/" target="_blank" rel="noopener noreferrer">r/ReverendInsanity</a> tend to hedge it themselves: “these are only rumors, I hate to be the one bringing them.” The documented reason for the ban is both less personal and far larger in scope: <em>Reverend Insanity</em> was one title among well over a million caught in 2019’s nationwide Jingwang (净网) web-fiction purge, officially flagged for “unhealthy values of violence, cruelty, and extreme individualism,” the same sweep that hit dozens of other dark-themed xianxia novels with no connection to Tang Jia San Shao at all. <strong>Verdict: unproven, and almost certainly a coincidence mistaken for a conspiracy.</strong></p>',

      '<h3>Myth #3: The author secretly already finished writing the ending</h3>',
      '<p>A durable piece of hopeful fan logic goes like this: Gu Zhen Ren surely wrote far ahead of where the ban caught him, so the actual ending of <em>Reverend Insanity</em> already exists somewhere, finished, just waiting for the ban to lift. It would be a nice thing to believe. The author has said, on the record, that it is not true. In a 10th-anniversary author Q&A hosted on Tieba, a reader asked directly whether he was continuing to write the book in secret. His answer was unambiguous: <em>“没有写”</em>, “Not writing it.” He went further, explicitly ruling out the stronger version of the rumor too: <em>“结局早就定好了，但存稿只有一点点，不存在所谓的‘早就写好了只是发不了’”</em>, “The ending was decided long ago, but I only have a small amount banked; there is no such thing as ‘it was already finished, it just can’t be published.’” <strong>Verdict: busted, in the author’s own words.</strong> The ending exists as an outline in his head, not as a stash of unpublished chapters in a drawer.</p>',

      '<h3>Myth #4: “Ten Venerables team up to fight Fang Yuan” in one grand final battle</h3>',
      '<p>This one is almost charming, because it is a rumor born entirely from fans over-reading a real interview answer. When asked in a Tieba Q&A whether a particular Gu would matter in the endgame, Gu Zhen Ren mentioned it related to “the final refinement of the Immortal Gu, and to the whole world ultimately challenging the final boss, Fang Yuan,” and from that single phrase, “the whole world challenges Fang Yuan,” the fandom extrapolated a specific, highly quotable mental image: all ten of the series’ Venerables teaming up for one climactic team fight. The author has had to shoot this down twice in the same interview thread, appending the same note both times: <em>“这里并非所谓的‘十尊战方源’，请勿谣传”</em>, “this is not the so-called ‘Ten Venerables vs. Fang Yuan,’ please do not spread this as rumor.” <strong>Verdict: busted by the author, directly, twice, in writing.</strong> The ending does involve a world-scale confrontation; it was never confirmed to be that specific ten-on-one shape.</p>',

      '<h3>Myth #5: Reverend Insanity got “reskinned” and secretly republished in Japan</h3>',
      '<p>Among the stranger rumors to go viral: a 2026 video claiming <em>Reverend Insanity</em> had been quietly relaunched on a Japanese platform under Kadokawa, with Fang Yuan renamed “Ryan” and the Spring Autumn Cicada Gu rebranded as something called “Nishi,” implying the novel had found a sneaky backdoor republication overseas by swapping out every identifying name. The claim spread far enough on Bilibili to need its own direct rebuttal video, explicitly titled as a debunking (“直接辟谣”) of the reskin story. No such Kadokawa edition exists. <strong>Verdict: false</strong>, though it says something about how starved this fandom is for good news that a claim this specific could spread at all before anyone checked it.</p>',

      '<h3>Myth #6: The ban happened in 2020, not 2019</h3>',
      '<p>A smaller, more forgivable mix-up: because Gu Zhen Ren’s most widely quoted reflection on the ban (the 2020 preface describing his depressive episode) is dated 2020, some retellings online have started citing 2020 as the year the novel itself was pulled. The removal itself happened in 2019, during the Jingwang crackdown; 2020 is simply when the author wrote about having survived the year before. <strong>Verdict: true date is 2019</strong>, a one-year drift that keeps creeping into casual summaries, including, occasionally, this encyclopedia’s own early drafts.</p>',

      '<h3>Why the myths keep coming back</h3>',
      '<p>None of this is unique to Reverend Insanity; every piece of media with an absent creator and a censored record develops its own folklore. What is unusual here is how actively the fandom has had to do the debunking itself, with no publisher, no official social account until recently, and for years no search engine willing to even surface the conversation. The Tieba forum’s own curated “rumor-debunking” video playlist exists for exactly this reason: when the official channels go silent, someone has to be the one saying, patiently, for the sixth time, no, that is not what happened. It is a strange kind of fan labor: not building new lore, but guarding the actual, confirmed version of events against a vacuum that never stops trying to fill itself with something more exciting.</p>'
    ],
    sources: [
      {label: '百度贴吧: "关于海外版《蛊真人》‘解封’一事" (overseas listing timeline, rumor correction)', url: 'https://tieba.baidu.com/p/10533022009'},
      {label: '百度贴吧: "（2022.12.15）《蛊真人》十周年相关访谈" (author Q&A: no secret ending, "Ten Venerables" denial)', url: 'https://tieba.baidu.com/p/9226427897'},
      {label: '百度贴吧: "【情报】书外的作者访谈、书友回答汇总" (compiled author-interview myth corrections)', url: 'https://tieba.baidu.com/p/9086632794'},
      {label: 'Bilibili: "蛊真人作者书外透露：蛊真人还能完结吗？" (curated rumor list: Tang Jia San Shao theory, protagonist-swap theory, author\'s-daughter theory)', url: 'https://www.bilibili.com/video/BV1ZmWmeUE8P/'},
      {label: 'Bilibili: "《蛊真人》换皮登上日本角川平台…直接辟谣！" (Japanese "reskin" rumor and its debunking)', url: 'https://www.bilibili.com/video/BV11bW96xEjK/'},
      {label: '知乎 (Zhihu): "6本被封！爆火的小说成禁书！蛊真人的更新统计" (search-engine blackout observation)', url: 'https://zhuanlan.zhihu.com/p/2010732379464021617'},
      {label: 'r/ReverendInsanity: "Reverend insanity real update" (Tang Jia San Shao theory discussed, hedged as rumor)', url: 'https://www.reddit.com/r/ReverendInsanity/comments/1g4hqu5/reverend_insanity_real_update/'},
    ],
    related: ['gu-zhen-ren', 'articles-the-hiatus-letter', 'articles-the-vote-that-wasnt-about-the-book']
  },
  {
    slug: 'articles-the-ten-year-author-qa',
    category: 'Author Updates',
    title: 'The Ten-Year Q&A: What Gu Zhen Ren Actually Said, In His Own Words',
    spoiler: 'Contains endgame hints and setting spoilers the author himself tried to limit.',
    author: 'The Omniarch',
    dek: 'On December 15, 2022, ten years after Reverend Insanity began, Gu Zhen Ren sat in a QQ group chat and typed out answers to dozens of fan questions by hand. No livestream, no PR filter, just a tired author and a wall of text. Here is what actually got said.',
    date: '2026-11-24',
    dateLabel: 'November 24, 2026',
    tags: ['Author Q&A', 'Worldbuilding', 'Author Updates'],
    cover: '/assets/inline/gu-zhen-ren-portrait-square-4k.webp',
    coverThumb: '/assets/inline/gu-zhen-ren-portrait-square-2k.webp',
    coverDimensions: [3823, 3840],
    coverLayout: 'square',
    coverCredit: 'Photograph supplied by a reader; original source not established. This is not an image of the Q&A.',
    coverCaption: 'Gu Zhen Ren, identified by the reader who supplied this photograph.',
    excerpt: 'A decade after Reverend Insanity began, fans crowdsourced questions into a QQ group and Gu Zhen Ren answered them one by one, by hand. The result is the single largest cache of the author’s own words on the record: endgame hints, Infinite Bloodcore’s real design philosophy, and a few lines that are funnier than anything in the books.',
    body: [
      '<p>One source for Gu Zhen Ren’s views on his writing is the fan Q&A from December 15, 2022, when the tenth anniversary of <em>Reverend Insanity</em>’s serialization quietly passed and a fan group on QQ decided to mark it by crowdsourcing a list of questions and handing them to the author directly. He answered dozens of them, typed out one at a time, over what reads like hours. Readers later transcribed and reposted the exchange across Baidu Tieba, where it has been copied, archived, and cross-referenced by the fandom’s own rumor-control effort ever since; it is, in fact, one of the primary sources this encyclopedia already leaned on for <a href="/wiki/articles-mythbusting-gu-zhen-ren-rumors">debunking the “Ten Venerables vs. Fang Yuan” and “secret finished ending” myths</a>. This article is the rest of that transcript: the parts that are not about killing a rumor, but about an author just talking.</p>',

      '<h3>“打字回答问题，太累啦”: answering readers</h3>',
      '<p>A fan asked, simply, if they could ever hear Gu Zhen Ren’s actual voice. His answer doubles as an explanation for why nearly everything we have from him is text: <em>“哈哈哈，有机会直播吧。一个个打字回答问题，太累啦。需要找个有效率的方式，去进行沟通。”</em>, “Haha, maybe I’ll livestream sometime. Typing out answers one by one is exhausting. I need a more efficient way to communicate.” This comment belongs to the 2022 Q&A, not a permanent statement about his public appearances. He later appeared in a <a href="https://write.qq.com/portal/content/87775794767646501?feedType=2&amp;lcid=87377805918130537" target="_blank" rel="noopener noreferrer">2025 video interview</a> on Yuewen’s writing platform.</p>',

      '<h3>On the ending: confirmed, vague, and deliberately so</h3>',
      '<p>Asked whether every major character (across every era of the story, down to figures like Bai Ningbing, Hei Loulan and Feng Jiuge) would get a resolution, the answer was unambiguous: <em>“是的，会有。基本上每个角色都有自己的下场。”</em>, “Yes, there will be. Basically every character has their own fate.” But he was careful to puncture the assumption that the story, stalled where it is, must be close to finished: <em>“《蛊真人》目前停更的地方，看似离大结局不远，其实不是这样的，后面还有一大段剧情呢。”</em>, “Where Reverend Insanity currently stands looks close to the grand finale, but it is not: there is still a large stretch of plot left.” Pressed on Fang Yuan’s own talent relative to the Venerables, he deflected the ranking question entirely in favor of a thesis statement about the whole character: <em>“方源的人物特质，并不是在才情上的，他的执着、坚持更出众。”</em>, “Fang Yuan’s defining trait was never raw talent. What stands out is his persistence, his refusal to stop.” Asked directly about the endgame Immortal Gu, he confirmed it ties to “和最终全世界挑战大boss方源有关” (the eventual world-versus-Fang-Yuan confrontation) while again explicitly rejecting the fan shorthand for it: <em>“这里并非所谓的‘十尊战方源’，请勿谣传”</em>, not the so-called “Ten Venerables vs. Fang Yuan.”</p>',

      '<h3>The side stories that got away</h3>',
      '<p>One exchange quietly explains a loose thread that still shows up in fan wishlists and, more recently, in jokes: whether under-explored characters like Taibai Yunsheng, Wu Yong or the Dragon Duke would ever get their own spin-off arcs. Gu Zhen Ren’s answer was wistful rather than dismissive: <em>“我记得本来写过狂蛮传的，可惜断掉了，狂蛮传其实已经有大纲了。”</em>, “I remember I actually started writing Kuang Yu Man Zhuan once, but sadly it got cut off: it already had an outline.” He added that side-story updates would resume if the main novel were ever allowed to update normally again, but that policy and copyright complications currently rule them out: <em>“现在由于政策、版权问题，这些外传也不能写啊。唉……”</em>, “Because of policy and copyright issues right now, I can’t even write these spin-offs. Sigh…” He did leave one deliberately cryptic thread dangling, that previously-exited characters would resurface later, and that “这和大梦仙尊有关” (“this is connected to the Great Dream Venerable”), which is, incidentally, the exact kind of line that gives <a href="/wiki/articles-the-perfect-revision-satire">a certain piece of 2024 fan satire</a> its punchline.</p>',

      '<h3>On Infinite Bloodcore: the book he built to not be easy</h3>',
      '<p>Several answers amount to the clearest design statement Gu Zhen Ren has ever given about <em>Infinite Bloodcore</em>, the Western-fantasy serialization he wrote in the years <em>Reverend Insanity</em> sat banned. Asked whether the cast would keep adventuring as one fixed party, he ruled it out on principle: <em>“这个不会。《无限血核》不是常规的冒险，也不是传统的团体文。它是群像剧，时散时聚。”</em>, “No. Infinite Bloodcore isn’t a conventional adventure or a traditional party-based story. It’s an ensemble drama: people scatter and regroup.” He went further, previewing a climax bigger in scale than anything in his most famous book: a final volume where every surviving character converges into “一场囊括全世界的动荡战争,” a war engulfing the entire world, that he explicitly called larger in scope than <em>Reverend Insanity</em>’s own Heavenly Court battle. Asked why the protagonist is written without a revealed name for most of the story, he described it as a deliberate structural choice, not a gimmick: <em>“当初设定的时候，是想突出主题。这里面有一个发现自我的哲学渐变的过程。当他发现自己的姓名的时候，是这场哲学渐变的一个节点，但不是终点。”</em>, “The intent was thematic: there is a gradual philosophical process of self-discovery built into it. The moment he learns his own name is a milestone in that process, not its endpoint.”</p>',

      '<h3>The golden-finger question, answered like a craft essay</h3>',
      '<p>The sharpest answer in the whole transcript responds to a reader asking what happens to the protagonist’s advantage if his signature power source could simply be mass-produced. Gu Zhen Ren treated it as worth answering properly rather than brushing off: <em>“这个问题要好好回答一下。无限血核的深沉主题，先不说。单说网文金手指这一块，就从未有过很多人都有和主角一样金手指的情况。所以这本书设计的时候，就想打破这个常规。我一向认为，金手指只是工具，真正的关键是使用的人。”</em>, “Let me actually answer this properly. Setting the deeper themes aside for a moment: in web-fiction ‘golden finger’ tropes, it is almost unheard of for many other people to share the protagonist’s exact advantage. When designing this book, I specifically wanted to break that convention. I have always believed a golden finger is just a tool: what actually matters is the person using it.” It is as close as he has come, on the record, to stating his own writing philosophy outright.</p>',

      '<h3>On fame, platforms, and not wanting the easy version</h3>',
      '<p>Asked how it felt watching <em>Reverend Insanity</em> suddenly go viral on Douyin years after its ban, while he was in the middle of writing something slower and stranger, his answer reads less like a complaint and more like an artist explaining a career choice: <em>“嗯，实话实说，就像一个演员，想突破自己，在新的戏路上获得新的成果。我如果写类似《蛊真人》风格的东西，其实很容易，驾轻就熟。更不需要像《无限血核》这样大修了。但是我写书主要还是为了兴趣，喜欢挑战吧。”</em>, “Honestly, it’s like an actor trying to break out of their usual roles to find something new. If I wrote something in the same style as Reverend Insanity, it would genuinely be easy, I could do it on autopilot, and I wouldn’t need to overhaul Infinite Bloodcore the way I did. But I write mainly for the sake of interest. I like a challenge.” Elsewhere he was blunter about the toll of just being a working author in his forties: <em>“中年了，日常精力、时间也有限了”</em>, “I’m middle-aged now; my daily energy and time are limited too,” a line that, read next to <a href="/wiki/articles-the-hiatus-letter">the 2026 hiatus letter</a> describing his diagnosed depression and anxiety, lands differently in hindsight than it did in 2022.</p>',

      '<h3>And a few answers that are just funny</h3>',
      '<p>Not everything in the transcript is worldbuilding or introspection. Asked whether the famous “Top 10 Strange Gu” ranking was now fully revealed, he got visibly exasperated at his own setting: <em>“十大奇蛊你们都有了？我这都还没全，还差一只呢，就离谱啊！！！”</em>, “You readers already have all ten Strange Gu? I don’t even have the full list myself, I’m still missing one, that’s ridiculous!!!” Asked when the ban might lift, rather than offering false hope he gave the fandom its own in-joke, deadpan: <em>“等待解禁蛊！（努力）”</em>, roughly, “Awaiting-the-Unban Gu! (working hard on it),” a nonsense Gu name invented on the spot that the fandom has quietly treasured ever since. And in a smaller, stranger aside, a reader mentioned that Arabic-speaking fans had found their way into the fandom through a comic adaptation, with at least one overseas reader reportedly tattooing an English line from the novel on their arm. Gu Zhen Ren’s entire response: <em>“？”</em>, one question mark, the most honest reaction an author has ever had to learning how far his banned book had traveled without him.</p>'
    ],
    sources: [
      {label: '百度贴吧: "（2022.12.15）《蛊真人》十周年相关访谈" (primary transcript)', url: 'https://tieba.baidu.com/p/9226427897'},
      {label: '百度贴吧: "（2022.12.15）《蛊真人》十周年相关访谈" (archived repost)', url: 'https://tieba.baidu.com/p/8186114243'},
      {label: '百度贴吧: "蛊真人十周年访谈（补档）" (backup archive of the same Q&A)', url: 'https://tieba.baidu.com/p/9142023616'},
      {label: '百度贴吧: "【情报】书外的作者访谈、书友回答汇总" (compiled author-interview index, cites this Q&A)', url: 'https://tieba.baidu.com/p/9086632794'}
    ],
    related: ['gu-zhen-ren', 'articles-mythbusting-gu-zhen-ren-rumors', 'articles-the-hiatus-letter', 'articles-infinite-bloodcore-profile']
  },
  {
    slug: 'articles-the-perfect-revision-satire',
    category: 'Satire',
    title: 'SATIRE: Someone on Tieba Wrote the “Perfect Revision” of Reverend Insanity. It Exists Only in His Dreams. Literally.',
    spoiler: 'This article is a commentary on a piece of fan satire. It describes no real changes to the novel. Contains spoilers for Xie Hanmo\u2019s established storyline.',
    author: 'The Omniarch',
    dek: 'A detailed, plausible, utterly fake announcement once swept through 蛊真人吧 claiming the author had quietly released a definitive revised edition: plot holes filled, side stories canonized, logic errors fixed. The tenth and final line gave the joke away.',
    date: '2026-11-23',
    dateLabel: 'November 23, 2026',
    tags: ['Satire', 'Fan Culture', 'Humor'],
    cover: '/assets/inline/gu-zhen-ren-dream-revision-satire-4k.webp',
    coverThumb: '/assets/inline/gu-zhen-ren-dream-revision-satire-2k.webp',
    coverDimensions: [3840, 2160],
    coverCredit: 'No cover exists for a revision that was never written. This is a title card, not a recreation of a real document.',
    coverCaption: 'Where, according to the joke itself, the only fully revised edition of Reverend Insanity has ever been published.',
    excerpt: 'A Tieba post titled simply \u201cHello everyone, I am Gu Zhen Ren\u201d once described, in loving nine-point detail, the definitive revised edition of Reverend Insanity: plot holes patched, side stories folded into canon, a beloved character\u2019s backstory deepened. Point ten revealed it was all a joke. This is not news. It is the fandom\u2019s funniest coping mechanism, and it deserves to be read as exactly that.',
    body: [
      '<p><strong>Before anything else: nothing in this article happened.</strong> <em>Reverend Insanity</em> has not been revised. No new edition exists. The author has not quietly fixed its plot holes or rewritten its weaker volumes. What follows is a close reading of a piece of fan satire, a joke post, built with real craftsmanship, that a meaningful number of readers on Baidu Tieba\u2019s 蛊真人吧 forum have nonetheless spent years half-sharing as though it might be true. It deserves to be documented precisely because of how well it worked, and precisely because this encyclopedia does not want to be the next site that forgets to mention the part where it is a joke.</p>',

      '<h3>The setup</h3>',
      '<p>The post in question is titled, with perfect deadpan mimicry of the author\u2019s real voice, <em>\u201c大家好，我是蛊真人\u201d</em>, \u201cHello everyone, I am Gu Zhen Ren.\u201d It opens exactly the way a genuine author\u2019s-note announcement would: <em>\u201cAfter years of deliberation, reflection and writing, I have completed the revised edition of Reverend Insanity. This is the first revision this work has undergone in recent years. The revision was done from beginning to end, reviewing and revising every single sentence.\u201d</em> From there it lists its changes in the exact clipped, numbered format Gu Zhen Ren actually uses in his real author\u2019s notes, which is precisely what makes the bit land.</p>',

      '<h3>The fake announcement, point by point</h3>',
      '<p>The joke commits fully to its own premise. Among the claimed revisions: the main storyline\u2019s key plot points are kept intact (point 1); a round of \u201cpit-filling\u201d patches major unresolved plot threads, removes redundant ones, and clarifies others (point 2); original setting details get minor adjustments, and \u201ca large number of logic and math problems\u201d are resolved (point 3); the prose receives a general polish (point 4). Further down the list, the side stories <em>Wild and Savage</em> (parts 1\u20134) and <em>Defeated Under the Sword: Li Huang\u2019s Tale</em> are folded into official canon after their own revision pass, alongside brand-new extras for several Venerables and for Xie Hanmo, Fang Yuan\u2019s wife (point 8). Point 9 delivers the mock-authoritative verdict: <em>\u201cFrom my perspective as the author, this is now the final, definitive version of Reverend Insanity.\u201d</em></p>',
      '<p>Then comes point 10, and the entire bit: <em>\u201cCurrently exclusively published in my dreams. The old edition has been taken down; the new edition has been released all at once.\u201d</em> 独家发布在我的梦里, \u201cexclusively released in my dreams.\u201d The old version, in this telling, is not even being quietly phased out; it has been retroactively un-published from a dream that nobody else can read. It is, structurally, a perfect joke: nine paragraphs of completely plausible craftsmanship engineered purely to make the tenth line\u2019s absurdity land harder.</p>',

      '<h3>The fandom played along, and that is the real story</h3>',
      '<p>What makes this worth writing about is not the original joke but what happened underneath it. Commenters did not just laugh and move on; they wrote fan fiction <em>about</em> the fake revision, describing its contents as though they had already read it. \u201cI\u2019ve already read the revised edition in advance, let me briefly describe what\u2019s changed,\u201d one reply began, before inventing an entirely new layer of fictional detail: that the revision trims volumes one through three along with five and six, while greatly expanding volume four\u2019s immortal-zombie arc to sharpen the story\u2019s pacing around its best material, and, in an aside clearly engineered to make long-time readers feel something, \u201crevealing\u201d that Xie Hanmo\u2019s past-life backstory was secretly different than canon: not a white-scaled mermaid at all, but a red-scaled one who used a Transformation Dao Gu to disguise herself, with a tragic fate once the deception was discovered. Another reply added only: <em>\u201cI\u2019ve read it. I was deeply shaken after finishing the revised edition.\u201d</em> None of this exists. All of it was written collaboratively, as play, by readers building out a more satisfying version of a story they cannot currently have any real new version of at all.</p>',
      '<p>Read that way, the joke is not really about mocking the author; it is a wish list wearing a punchline as a disguise. Every specific change the satire invents is a real, commonly cited complaint about the actual book: the early volumes do run long and uneven; the fifth and sixth volumes are the ones longtime readers most often say could be tightened; the fourth volume\u2019s immortal-zombie siege is widely considered one of the strongest stretches in the entire novel; and Xie Hanmo, a quiet, underused figure in the actual text, is exactly the kind of character fans keep wishing had gotten more page time and a deeper arc. The fake revision is a crowdsourced fantasy edit of the book the fandom already loves, built collectively, entirely out loud, entirely in jest, and entirely because the real author cannot legally publish a real revision of a book the government will not let back onto any Chinese platform.</p>',

      '<h3>Why this encyclopedia is covering a joke as a joke</h3>',
      '<p>There is a version of this subject that gets written up irresponsibly: stripped of its punchline, screenshotted out of context, recirculated as \u201cbreaking: Gu Zhen Ren secretly released revised Reverend Insanity,\u201d exactly the kind of misinformation <a href="/wiki/articles-mythbusting-gu-zhen-ren-rumors">this encyclopedia\u2019s own mythbusting piece</a> exists to push back against. The honest version of the story is funnier anyway: a fandom starved of any real update on its favorite book got together and wrote the update it wanted, gave it a joke ending so nobody could mistake it for real, and then kept extending the bit in the replies purely because it felt good to imagine, for a minute, that someone had actually gone back and fixed everything. No one has. The old version has not been taken down. The new version was never released. It is still, by the joke\u2019s own admission, sitting exactly where it was always going to stay, in somebody\u2019s dream.</p>'
    ],
    sources: [
      {label: '百度贴吧: "大家好，我是蛊真人" (the original satirical "revision" post and fan reply-fiction)', url: 'https://tieba.baidu.com/p/9016319405'}
    ],
    related: ['articles-mythbusting-gu-zhen-ren-rumors', 'gu-zhen-ren', 'community-omniarch']
  }
,
  {
    "slug": "articles-apology-eight-honours",
    "category": "Publishing History",
    "title": "The Eight Honours and Eight Disgraces",
    "spoiler": "The final section discusses violence in Volume 2, Chapter 27.",
    "author": "The Omniarch",
    "dek": "The history, public campaign and contested meaning of China’s eight moral pairings, and why they appear in Gu Zhen Ren’s public statement.",
    "date": "2026-11-15",
    "dateLabel": "November 15, 2026",
    "tags": [
      "History",
      "Publishing History",
      "Analysis"
    ],
    "cover": "/assets/inline/eight-honours-editorial-4k.webp",
    "coverThumb": "/assets/inline/eight-honours-editorial-2k.webp",
    "coverDimensions": [
      3840,
      2160
    ],
    "coverCredit": "Editorial illustration created for this article; not a historical photograph.",
    "coverCaption": "A public moral code and its unexpected appearance in an author’s statement.",
    "excerpt": "A closer look at the 2006 moral campaign, its public presence and its appearance in a statement by Gu Zhen Ren.",
    "body": [
      "<p>The <strong>Eight Honours and Eight Disgraces</strong> (八榮八恥, <em>ba rong ba chi</em>) were a set of paired moral instructions promoted across China in 2006. Each contrasts conduct presented as honourable with its supposed opposite. The campaign reached schools, workplaces and public spaces, forming part of a larger official effort to define the values of a “harmonious society.”</p>",
      "<p>Years later, Gu Zhen Ren reproduced the eight pairs in a public statement apologising for a controversial chapter of <em>Reverend Insanity</em>. To understand why those lines are recognisable, it helps to look at the campaign in its own right before considering the novel.</p>",
      "<h3>Who introduced the idea?</h3>",
      "<figure class=\"news-history-image news-history-portrait\"><img src=\"/assets/inline/hu-jintao-2011-roberto-stuckert-filho.jpg\" width=\"500\" height=\"638\" loading=\"lazy\" alt=\"Hu Jintao in Beijing in 2011\"><figcaption>Hu Jintao in Beijing, 2011. Photograph by Roberto Stuckert Filho / Presidência da República, via <a href=\"https://commons.wikimedia.org/wiki/File:Chinese_President_Hu_Jintao_in_2011.jpg\">Wikimedia Commons</a>, <a href=\"https://creativecommons.org/licenses/by-sa/2.0/\">CC BY-SA 2.0</a>. Resized from the original; the photograph is not from the 2006 speech.</figcaption></figure>",
      "<p>On 4 March 2006, Hu Jintao, then China’s president and Communist Party general secretary, set out eight standards of honour and disgrace during a meeting with delegates to the Chinese People’s Political Consultative Conference. Political scientist Alice Miller describes them as a foundation for civic ethics within the leadership’s wider programme for a socialist harmonious society. They were formally promoted as the <em>socialist concept of honour and disgrace</em>. <a href=\"https://www.hoover.org/sites/default/files/research/docs/clm20am.pdf\">[1]</a></p>",
      "<p>The campaign responded to official concern about social trust, corruption and the uneven consequences of rapid economic change. Its language joined familiar ethical appeals, such as honesty and mutual help, to explicitly political expectations, including patriotism, service to the people, and obedience to law and discipline. Its eight pairings were designed to be short and memorable, not to resolve the practical question of who decides what counts as a violation.</p>",
      "<h3>The eight pairs</h3>",
      "<p>The following is a concise English rendering of the eight principles. English versions differ: the official Xinhua summary, for example, renders the science pairing as “follow science; discard superstition,” while other translations contrast science with ignorance. <a href=\"https://web.archive.org/web/20080303120342/http:/news3.xinhuanet.com/english/2006-10/18/content_5220576.htm\">[2]</a></p>",
      "<ol class=\"news-principles\"><li><strong>Love the country;</strong> do not harm it.</li><li><strong>Serve the people;</strong> do not turn away from them.</li><li><strong>Uphold science;</strong> reject ignorance.</li><li><strong>Work diligently;</strong> do not be idle and averse to work.</li><li><strong>Unite and help one another;</strong> do not profit at others’ expense.</li><li><strong>Be honest and trustworthy;</strong> do not sacrifice integrity for profit.</li><li><strong>Observe law and discipline;</strong> do not break them.</li><li><strong>Work hard and live plainly;</strong> do not indulge in extravagance.</li></ol>",
      "<p>The Chinese uses the repeated construction 以…為榮, 以…為恥: treating one thing as honour and its opposite as disgrace. The parallel wording makes the list suitable for recitation. The campaign’s English name is also translated as “Eight Honours and Eight Shames”; the differing words do not indicate a different set of principles.</p>",
      "<h3>From political slogan to everyday surroundings</h3>",
      "<figure class=\"news-history-image\"><img src=\"/assets/inline/eight-honours-haikou-school-banner.jpg\" width=\"1600\" height=\"1200\" loading=\"lazy\" alt=\"A banner displaying the eight honours and eight shames near a school in Haikou\"><figcaption>A banner bearing the principles near a school in Haikou, Hainan. The photographer dated it 18 August 2006, though the camera metadata differs. Photograph: Watashiwabakayo, public domain, via <a href=\"https://commons.wikimedia.org/wiki/File:Eight_Honors_and_Eight_Shames_sign.jpeg\">Wikimedia Commons</a>.</figcaption></figure>",
      "<p>The campaign was not confined to a single speech. In March 2006, <a href=\"https://www.irishtimes.com/news/china-combats-moral-disgraces-1.1289379\">The Irish Times</a> reported on public events in Beijing, volunteer activities and printed posters. Contemporary reporting also described the principles appearing in educational material and children’s rhymes. A photograph of a school-area banner in Haikou gives one concrete example of the slogans in the built environment, although it cannot establish how everyone there responded to them. <a href=\"https://www.koreajoongangdaily.com/opinion/observertouting-chinas-moral-minority/10594703\">[3]</a></p>",
      "<p>By October 2006, the Communist Party had incorporated the socialist sense of honour and disgrace into its discussion of a broader socialist core value system. Xinhua reported that the system was to be integrated into education and the promotion of ethics. This was a political programme as well as a list of personal virtues: it linked individual conduct to the state’s vision of order and social harmony. <a href=\"https://web.archive.org/web/20080303120342/http:/news3.xinhuanet.com/english/2006-10/18/content_5220576.htm\">[2]</a></p>",
      "<h3>Reception and criticism</h3>",
      "<p>Accounts of the campaign differed. Some observers welcomed a reminder of integrity amid rapid commercialisation; others questioned whether slogans could address the incentives behind corruption or inequality. Reporting in 2006 noted public frustration with dishonest officials, while a later research discussion by Thomas Boutonnet interpreted the campaign as an attempt to discourage consumerism and respond to concerns about social stability. These are interpretations and reported reactions, not a reliable measure of what all Chinese citizens thought. <a href=\"https://www.irishtimes.com/news/china-combats-moral-disgraces-1.1289379\">[4]</a> <a href=\"https://www.wgtn.ac.nz/chinaresearchcentre/programmes-and-projects/seminars/2013/shame-on-those-who-wallow-in-luxury,-extravagance,-pleasures-and-leisure-president-hu-jintaos-crusade-against-consumerism\">[5]</a></p>",
      "<p>Commentators have compared the maxims with older moral teaching. Miller cautions against treating the campaign as simply a restoration of Confucianism: similarities in public moral instruction do not erase differences in political setting and content. The list is best understood as a 2006 Communist Party initiative drawing on a longer history of organised moral campaigns. <a href=\"https://www.hoover.org/sites/default/files/research/docs/clm20am.pdf\">[1]</a></p>",
      "<h3>Why the code appears in Gu Zhen Ren’s statement</h3>",
      "<p>In the <a href=\"https://tw.hjwzw.com/Book/Read/32808,6827762\">public statement preserved by Golden House</a>, Gu Zhen Ren apologises for an “inappropriate” passage in Volume 2, Chapter 27, says editors corrected him, and reports revisions to Chapters 27, 28, 32 and 34 on Qidian. He reproduces the eight principles, discusses the portrayal of evil in fiction, offers age-based warnings, and ends with an appeal for the book to endure as a witness to freedom of speech online. The <a href=\"/wiki/author-writing-326/\">full statement</a> is available in the Author’s Archive.</p>",
      "<p>The surviving <a href=\"https://tw.hjwzw.com/Book/Read/32808,6691610\">Golden House copy of Chapter 27</a> depicts Fang Yuan sacrificing the Bai clan siblings in a fire to refine Bone Flesh Unity Gu. The statement identifies the chapter but does not specify a particular sentence or supply the editors’ instructions. The mirror’s survival does not establish when it captured the text, whether it preserves an uncensored original, or the exact changes made on Qidian.</p>",
      "<p>The juxtaposition of a public moral code, a novel about a ruthless protagonist and an appeal to freedom of speech can invite an ironic reading. It can also be read as self-defence or an attempt to comply with editorial expectations. We have not found evidence establishing the author’s intended tone or an order from a government official to issue this particular statement. Those possibilities should not be presented as established fact.</p>"
    ],
    "sources": [
      {
        "label": "1. Alice Miller, Hoover Institution: Hu Jintao and the Sixth Plenum",
        "url": "https://www.hoover.org/sites/default/files/research/docs/clm20am.pdf"
      },
      {
        "label": "2. Xinhua: the socialist core value system, October 2006 (archived)",
        "url": "https://web.archive.org/web/20080303120342/http:/news3.xinhuanet.com/english/2006-10/18/content_5220576.htm"
      },
      {
        "label": "3. Maria Siow: Touting China’s moral minority, 2006",
        "url": "https://www.koreajoongangdaily.com/opinion/observertouting-chinas-moral-minority/10594703"
      },
      {
        "label": "4. The Irish Times: China combats moral disgraces, 2006",
        "url": "https://www.irishtimes.com/news/china-combats-moral-disgraces-1.1289379"
      },
      {
        "label": "5. Victoria University of Wellington: Thomas Boutonnet on the campaign and consumerism",
        "url": "https://www.wgtn.ac.nz/chinaresearchcentre/programmes-and-projects/seminars/2013/shame-on-those-who-wallow-in-luxury,-extravagance,-pleasures-and-leisure-president-hu-jintaos-crusade-against-consumerism"
      },
      {
        "label": "Golden House: Gu Zhen Ren’s statement (Chinese mirror)",
        "url": "https://tw.hjwzw.com/Book/Read/32808,6827762"
      },
      {
        "label": "Golden House: Volume 2, Chapter 27 (graphic violence)",
        "url": "https://tw.hjwzw.com/Book/Read/32808,6691610"
      }
    ],
    "related": [
      "authors-archive",
      "gu-zhen-ren",
      "reverend-insanity"
    ]
  },
  /* Add future articles above this line, following the template at the top of this file. */
];

(function(){
  var A = window.OMNIARCH_ARTICLES;
  if(!A) return;
  function stripHtml(s){ return String(s).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim(); }
  window.OMNIARCH_NEWS.forEach(function(n){
    A[n.slug] = {
      t: n.title,
      k: 'Post',
      ib: [],
      see: n.related || [],
      cat: [],
      b: [n.excerpt || n.dek || ''].concat((n.body||[]).map(stripHtml)),
      news: n
    };
  });
  if(!A['articles']) A['articles'] = {
    t: 'Posts',
    k: 'Index',
    ib: [], see: [], cat: [],
    index: 'news-portal',
    b: ['Posts about Gu Zhen Ren, fan art and the community.']
  };
})();
