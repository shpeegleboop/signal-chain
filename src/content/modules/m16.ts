import type { Module } from '../types';

const LEGAL = `**General education, not legal or financial advice.** This is US-centric (with notes for other countries), rules change, and for real contracts or disputes talk to a music attorney or your local rights organization.`;

const mod: Module = {
  id: 'm16',
  code: 'M16',
  title: 'Releasing Music',
  tagline: 'Distribution, rights, royalties and metadata.',
  room: 'label',
  color: '#9b6bff',
  icon: '🚀',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'm16-distribution',
      title: 'Getting on Spotify: Distributors Explained',
      summary: 'You cannot upload to Spotify or Apple Music directly. A distributor does it. Here is how to pick one without getting fleeced.',
      minutes: 12,
      xp: 60,
      level: 'beginner',
      objectives: [
        'Explain what a distributor does and what it does not do',
        'Compare the major distributors by pricing model and trade-offs',
        'Know the difference between a distributor and a direct-to-fan store like Bandcamp',
        'Avoid the classic distributor traps (annual fees, takedowns, Content ID on non-exclusive beats)',
      ],
      steps: [
        {
          type: 'text',
          title: 'The middleman you actually need',
          body: `Spotify, Apple Music, Amazon, Deezer, Tidal, TikTok and friends (the **DSPs**, digital service providers) don't take uploads from individual artists. They take deliveries from a [[distributor]]: a company that packages your audio, artwork and [[metadata]] into the formats each store wants, delivers it, collects the money the stores pay for your **recording**, and passes it to you.

What a distributor **does not** do by default: collect your songwriting royalties (that's a [[pro]] and [[publishing administration|publishing admin]]), promote you, or get you on playlists. Anyone who promises guaranteed playlist placement is selling you a problem (more in lesson 4).`,
        },
        {
          type: 'table',
          title: 'The main options (approximate, 2026: prices and terms change constantly)',
          headers: ['Distributor', 'Pricing model', 'You keep', 'Good for', 'Watch out for'],
          rows: [
            ['DistroKid', 'Annual subscription (~$20–$45/yr by tier), unlimited releases', '100% of store royalties', 'Prolific artists releasing often; fastest delivery', 'Stop paying and your music can be taken down; many paid add-ons (Content ID, "Leave a Legacy")'],
            ['TuneCore', 'Tiered annual plans (roughly $15–$50/yr); a free tier for social platforms', '100% on paid tiers (varies)', 'Artists who want publishing admin from the same company', 'Plan tiers decide which stores you get; read the comparison table'],
            ['CD Baby', 'One-time fee per release (~$10 single, ~$30 album) + ~9% commission', '~91%', 'Release once, stay up forever; also does physical', 'The commission adds up if a song takes off'],
            ['Amuse', 'Free and paid tiers (terms have shifted several times)', 'Varies by tier', 'Trying distribution cheaply', 'Free tiers are slower and have fewer features; check the current plan'],
            ['Ditto', 'Annual subscription (~$20–$70/yr)', '100%', 'Budget unlimited releases; label services', 'Same "stop paying = takedown" logic as other subscriptions'],
            ['UnitedMasters', 'Free tier with ~10% commission, or paid annual tier', '90–100%', 'Hip-hop/R&B, brand-deal opportunities', 'Commission on the free tier'],
            ['BandLab', 'Free distribution for BandLab users', 'Check current terms', 'Absolute beginners already recording in BandLab', 'Fewer pro features; verify which stores are included'],
            ['Bandcamp', 'Not a distributor: your own store. Takes ~15% of digital sales (~10% merch)', '~82–85% after fees', 'Selling downloads, vinyl and merch directly to fans; "Bandcamp Fridays" waive the fee', 'Does not put you on Spotify; use it alongside a distributor'],
          ],
          caption: 'Numbers are approximate and for orientation only. Always check the distributor\'s current pricing page before you pay.',
        },
        {
          type: 'compare',
          title: 'Subscription vs. pay-per-release',
          left: {
            title: 'Subscription (DistroKid, Ditto, TuneCore)',
            body: `One yearly fee, release as much as you like. Great if you put out a single every 6 weeks. **The catch:** your catalog is tied to the subscription. Miss a payment and releases can be removed (some offer a paid "keep it up forever" option per release).`,
          },
          right: {
            title: 'Per-release fee + commission (CD Baby)',
            body: `Pay once per release, it stays up. Great if you release one EP a year and want to forget about it. **The catch:** the store takes a slice of every dollar forever, so a song that does well costs you more over time.`,
          },
        },
        {
          type: 'callout',
          tone: 'forum',
          title: 'What r/WeAreTheMusicMakers says, every single week',
          body: `"The distributor doesn't matter much; they all deliver to the same stores. Pick one, read the terms, keep your metadata consistent, and spend your energy on the music and on promotion." Switching later is possible but annoying: you must re-deliver with the **same [[isrc|ISRCs]]** so your play counts and playlist placements survive.`,
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Two classic traps',
          body: `**1. Content ID on beats you don't own exclusively.** If you leased a non-exclusive beat (or used a royalty-free loop pack), do NOT opt into YouTube [[content id|Content ID]] monetization. Other people legally used the same beat, and your claim will hit their videos, leading to disputes and possibly a ban from the service.

**2. Releasing the same song twice through two distributors.** It creates duplicate listings, split play counts and can trigger "duplicate content" flags. One song, one distributor, one ISRC.`,
        },
        {
          type: 'callout',
          tone: 'history',
          title: 'From CD racks to the cloud',
          body: `CD Baby started in 1998 selling independent artists' CDs online when labels controlled physical distribution. iTunes (2003) created the digital-download era, and "aggregators" like TuneCore (2005) let anyone get into the store for a flat fee. DistroKid (2013) made unlimited-uploads-for-a-yearly-fee the norm. Today well over 100,000 tracks hit streaming services every day.`,
        },
        {
          type: 'keyNumbers',
          title: 'Streaming reality check',
          items: [
            { label: 'Spotify payout', value: '≈ $0.003–0.005', note: 'per stream to the master side, very roughly; varies by country, subscription mix and deal' },
            { label: 'Spotify royalty threshold', value: '1,000 streams', note: 'a track must reach this in the prior 12 months to earn recording royalties (policy since 2024)' },
            { label: 'Delivery time', value: '1 day – 3 weeks', note: 'depends on distributor and store; plan for the slow end' },
          ],
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'You record a cover-free original single in BandLab and want it on Spotify and Apple Music. What do you need?',
              choices: ['Upload it directly in Spotify for Artists', 'A distributor', 'A record label', 'A PRO membership first'],
              answer: 1,
              explain: 'Spotify for Artists is for managing and pitching, not uploading. A distributor (BandLab\'s own, DistroKid, CD Baby, etc.) delivers your release to the stores. PRO membership matters for songwriting royalties but is not needed to release.',
            },
            {
              q: 'You leased a non-exclusive beat for $30. Should you turn on YouTube Content ID for that song?',
              choices: ['Yes, always monetize', 'No: others legally use the same beat, so your claims would hit their videos', 'Only if the song gets popular', 'Yes, but only on Shorts'],
              answer: 1,
              explain: 'Content ID fingerprints the audio. With a non-exclusive beat, many artists own the right to use it, and your claim would wrongly target them. Most lease contracts forbid it.',
            },
            {
              q: 'What happens to your play counts if you move a song to a new distributor?',
              choices: ['They are always lost', 'They can be kept if the new delivery uses the same ISRC and metadata', 'They double', 'Spotify merges them automatically whatever you do'],
              answer: 1,
              explain: 'The ISRC identifies the recording. Re-deliver with the same ISRC (and matching title/artist), then take down the old version once the new one is live.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Shortlist your distributor',
          body: `Open the pricing pages of three distributors from the table. For each, write down: yearly cost (or per-release cost), commission, what happens if you stop paying, whether Content ID and publishing admin are add-ons, and which stores are included. Pick one based on how often you realistically plan to release in the next 12 months. Log it in your Studio Log.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm16-two-copyrights',
      title: 'The Two Copyrights & Where the Money Comes From',
      summary: 'Every recorded song is two things legally: the song and the recording. Each earns different money from different places.',
      minutes: 14,
      xp: 70,
      level: 'intermediate',
      objectives: [
        'Distinguish the composition copyright (©) from the sound recording copyright (℗)',
        'Name the royalty types and who collects each one (PRO, The MLC, SoundExchange, distributor)',
        'Understand what a PRO and a publishing administrator do',
        'Know what registering with the US Copyright Office adds',
      ],
      steps: [
        { type: 'callout', tone: 'warning', title: 'Disclaimer', body: LEGAL },
        {
          type: 'compare',
          title: 'One song, two copyrights',
          left: {
            title: '© The composition (the song)',
            body: `The melody, chords-as-written and lyrics. Owned by the **songwriters** and their **publishers**. If someone covers your song, they use your composition. Earns **performance** and **mechanical** royalties, plus sync fees. See [[composition copyright]].`,
          },
          right: {
            title: '℗ The sound recording (the master)',
            body: `This specific recorded performance: your guitar take, your mix. Owned by whoever paid for or made the recording (you, if you're DIY; the label in a classic deal). Earns money from streams/downloads via your distributor, plus SoundExchange and master-use fees. See [[sound recording copyright]].`,
          },
        },
        {
          type: 'text',
          title: 'You own them the moment you make them',
          body: `In the US (and in all Berne Convention countries), copyright exists automatically as soon as a work is **fixed in a tangible form**: a phone voice memo counts. Registering with the **US Copyright Office** (copyright.gov, roughly $45–$65 per online application) is optional but gives you a public record, the right to sue for infringement of a US work, and access to statutory damages and attorney's fees if you registered before (or soon after) the infringement. If you own both the song and the recording, a single Form SR registration can cover both.`,
        },
        {
          type: 'callout',
          tone: 'myth',
          title: `"Poor man's copyright" (mailing it to yourself)`,
          body: `Mailing yourself a sealed envelope gives you nothing that a dated file, a DAW project, or a timestamped upload doesn't already give you, and it is **not** a substitute for registration in the US. Keep your project files and dated bounces; register the songs you release.`,
        },
        {
          type: 'widget',
          widget: 'mastery-royalty-flow',
          props: { stream: 'stream' },
          title: 'Follow the money',
          caption: 'Click a stream type to watch where each slice of money goes. Simplified for learning: real rates and splits vary by country and contract.',
        },
        {
          type: 'table',
          title: 'Who collects what (US)',
          headers: ['Royalty', 'For which copyright', 'Triggered by', 'Collected by'],
          rows: [
            ['Master/streaming income', '℗ recording', 'On-demand streams, downloads', 'Your distributor (DistroKid, CD Baby…)'],
            ['[[performance royalty|Performance royalty]]', '© composition', 'Streams, radio, TV, live venues, bars, stores', 'A [[pro|PRO]]: ASCAP, BMI, SESAC, GMR'],
            ['[[mechanical royalty|Mechanical royalty]]', '© composition', 'Reproductions: on-demand streams, downloads, CDs, vinyl', '[[the mlc|The MLC]] (US streaming/downloads), Harry Fox or direct for physical'],
            ['Digital performance of recordings', '℗ recording', 'Non-interactive digital radio: SiriusXM, Pandora radio, webcasts', '[[soundexchange|SoundExchange]]'],
            ['Sync fee', 'Both', 'Your music in film/TV/ads/games', 'Negotiated directly or via a library/agent ([[sync license]] + master use license)'],
            ['[[neighboring rights|Neighboring rights]]', '℗ recording', 'Radio/public performance of recordings outside the US', 'PPL (UK), SCPP, GVL etc., often via a neighboring-rights admin'],
          ],
        },
        {
          type: 'text',
          title: 'PROs, publishers and admin',
          body: `A **PRO** (performing rights organization) licenses venues, radio, TV and streaming services to "publicly perform" songs, and pays writers. Every PRO payment has a **writer share** and a **publisher share** (50/50). If you have no publisher, the publisher share can go uncollected or be paid less directly, depending on the PRO.

- **US:** ASCAP and BMI are free or cheap to join as a writer; SESAC and GMR are invite-only.
- **Canada:** SOCAN. **UK:** PRS for Music (performance + mechanicals via MCPS). **Australia/NZ:** APRA AMCOS. **Germany:** GEMA. You can only belong to one PRO per territory as a writer.

A [[publishing administration|publishing administrator]] (Songtrust, TuneCore Publishing, CD Baby Pro Publishing, Sentric…) registers your songs with PROs and mechanical societies **worldwide** and collects the publisher share and mechanicals for a commission (often 15–20%), without taking ownership of your copyrights.`,
        },
        {
          type: 'callout',
          tone: 'history',
          title: 'The Music Modernization Act (2018)',
          body: `Streaming services used to struggle to find who to pay for mechanicals, and millions went "unmatched." The MMA created a **blanket mechanical license** for US digital services and **The MLC** (Mechanical Licensing Collective), which started operating in January 2021. Songwriters and self-publishers can register directly with The MLC for free. SoundExchange, by contrast, dates back to 2003 and handles a different right: recordings on non-interactive digital radio.`,
        },
        {
          type: 'callout',
          tone: 'pro',
          title: `The one fact that surprises everyone`,
          body: `US AM/FM radio pays **songwriters** (via PROs) but pays **nothing** to the recording owners or performers. The US is nearly alone among major markets in this. That's why SoundExchange only covers *digital* radio.`,
        },
        {
          type: 'keyNumbers',
          title: 'Splits worth knowing',
          items: [
            { label: 'PRO payment', value: '50 / 50', note: 'writer share / publisher share' },
            { label: 'SoundExchange', value: '50 / 45 / 5', note: 'rights owner / featured artist / non-featured musicians & vocalists' },
            { label: 'US mechanical (physical/download)', value: '≈ 12–13¢', note: 'per copy for songs up to 5 minutes; statutory, adjusted yearly' },
          ],
        },
        {
          type: 'checklist',
          title: 'DIY artist rights setup',
          items: [
            'Join a PRO as a writer (ASCAP or BMI in the US; SOCAN, PRS, APRA etc. elsewhere)',
            'Register every released song with your PRO (title, writers, splits)',
            'Register with The MLC (or use a publishing admin who does it for you)',
            'Register with SoundExchange as both featured artist and rights owner',
            'Consider a publishing administrator for worldwide collection',
            'Register key releases with the US Copyright Office (or keep dated records elsewhere)',
          ],
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Your song is played on SiriusXM. Who pays the recording side of that performance?',
              choices: ['Your distributor', 'The MLC', 'SoundExchange', 'Nobody, radio never pays'],
              answer: 2,
              explain: 'SiriusXM is non-interactive digital radio. SoundExchange collects for the sound recording; your PRO collects for the composition.',
            },
            {
              q: 'Which royalty does The MLC collect?',
              choices: ['Performance royalties', 'US digital mechanical royalties', 'Sync fees', 'Master streaming income'],
              answer: 1,
              explain: 'The MLC administers the blanket mechanical license for US streaming and download services, paying songwriters and publishers.',
            },
            {
              q: 'Someone covers your song on their EP. Which of your copyrights are they using?',
              choices: ['The sound recording', 'The composition', 'Both', 'Neither'],
              answer: 1,
              explain: 'A cover re-records the song (composition) but uses none of your recording. You earn mechanical and performance royalties as the writer.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Map your own rights',
          body: `Pick one song you've written. Write down: who wrote it (and the % each), who made the recording, which PRO each writer belongs to (or "none yet"), and whether you've registered with The MLC and SoundExchange. If you're solo, this takes two minutes, and now you know exactly which sign-ups are missing.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm16-covers-samples',
      title: 'Covers, Samples & Clearance',
      summary: 'Covers are easy and legal with the right license. Samples are not "free under 5 seconds". Know the difference before you hit release.',
      minutes: 10,
      xp: 55,
      level: 'intermediate',
      objectives: [
        'Know which licenses a cover needs (audio-only vs. video)',
        'Understand why a sample needs two clearances',
        'Bust the "under X seconds is fine" myth',
        'Use royalty-free sounds and AI tools without getting burned',
      ],
      steps: [
        { type: 'callout', tone: 'warning', title: 'Disclaimer', body: LEGAL },
        {
          type: 'text',
          title: 'Covers: the compulsory license is your friend',
          body: `In the US, once a song has been released, anyone may record and distribute their own version **audio-only** by paying the statutory mechanical rate: the owner can't say no (a "compulsory license"). You can't change the fundamental character of the song (rewriting lyrics, for example), and you are licensing the **composition only**: you record your own performance.

- **Streaming (US):** covered by the DSPs' blanket mechanical license via The MLC.
- **Downloads/physical:** you need a mechanical license. Many distributors sell cover licensing as an add-on, or you can use a licensing service.
- **Video (YouTube with your cover):** technically needs a **[[sync license]]** from the publisher. In practice YouTube's Content ID usually lets publishers monetize your cover instead of blocking it, but that's their choice, not your right.`,
        },
        {
          type: 'text',
          title: 'Samples: two owners, two permissions',
          body: `Sampling a recording means using **both** copyrights: the master (owned by the label/artist) and the composition (owned by the publishers). You need [[sample clearance]] from **both** sides, usually an upfront fee plus a share of your song's publishing and/or royalties. Clearance can take months and they can simply say no.

Interpolation (re-playing the melody yourself instead of sampling the recording) only needs the **publishing** side, which is why so many modern hits re-record the hook.`,
        },
        {
          type: 'callout',
          tone: 'myth',
          title: `"Under 5 seconds (or 3 notes) is fair use"`,
          body: `There is **no** safe length. In *Bridgeport Music v. Dimension Films* (6th Cir. 2005) a two-second, re-pitched guitar sample was ruled infringing ("get a license or do not sample"). Other courts have since applied a *de minimis* test, but "it might be okay in one circuit" is not a business plan. Fair use is a defense you argue in court, not a permission.`,
        },
        {
          type: 'table',
          title: 'What is safe to use?',
          headers: ['Source', 'Release on DSPs?', 'Notes'],
          rows: [
            ['Your own playing and recordings', 'Yes', 'The best option, and you are a guitarist: play it'],
            ['Royalty-free sample packs (Splice, Loopcloud, stock DAW loops)', 'Usually yes', 'Read the license: fine inside music, not as standalone loops; Content ID often prohibited'],
            ['Leased beats (non-exclusive)', 'Yes, within the lease limits', 'Stream/sale caps, credit requirements, no Content ID'],
            ['Exclusive beat purchase', 'Yes', 'Check whether the producer keeps publishing share'],
            ['A sample from a commercial record', 'Only once cleared', 'Master + publishing clearance'],
            ['Public-domain compositions (very old works)', 'The composition, yes', 'But a specific *recording* of it is still protected'],
            ['AI-generated audio', 'Depends on the tool\'s terms and platform rules', 'Purely AI-made material may not be copyrightable in the US (see lesson 5)'],
          ],
        },
        {
          type: 'callout',
          tone: 'forum',
          title: 'Forum wisdom',
          body: `"If you'd be nervous about the original artist hearing it, clear it or replace it." Also: keep the license PDFs / receipts for every pack and beat in your project folder. When a distributor or YouTube asks for proof, you'll have it in 30 seconds.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'You want to release an audio-only cover on Spotify in the US. What do you need?',
              choices: ['Permission from the original artist', 'A mechanical license (streaming is covered by the blanket license; downloads need one)', 'Nothing: covers are public domain', 'A master use license'],
              answer: 1,
              explain: 'Covers need a mechanical license for the composition, which is compulsory in the US. You don\'t need the artist\'s permission, and you don\'t use their master.',
            },
            {
              q: 'You flip a 2-second guitar lick from a 1970s funk record. What do you need?',
              choices: ['Nothing, it is under 5 seconds', 'Publishing clearance only', 'Master AND publishing clearance', 'Only a credit in the description'],
              answer: 2,
              explain: 'Sampling a recording uses both the recording and the composition. There is no safe length.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'License audit',
          body: `Open your last project. List every sound that you didn't play or program yourself (loops, one-shots, beats, vocal chops). Next to each, write the source and license. Anything with "no idea" either gets replaced or gets cleared before release.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm16-metadata-release-plan',
      title: 'Metadata, Artwork & the Release Timeline',
      summary: 'ISRCs, UPCs, credits, 3000 px art and a 6-week plan, so your release is findable, paid and pitched.',
      minutes: 13,
      xp: 65,
      level: 'beginner',
      objectives: [
        'Know what ISRC, UPC and ISWC identify',
        'Prepare metadata and artwork that pass distributor checks',
        'Plan a release timeline that leaves time for editorial pitching',
        'Use Spotify for Artists, pre-saves, short-form video and email well',
      ],
      steps: [
        {
          type: 'text',
          title: 'Metadata is how you get paid',
          body: `[[metadata|Metadata]] is the text attached to your audio: titles, artist names, writers, codes. Bad metadata = royalties that never find you, songs listed under someone else's artist profile, and rejected releases. Spend twenty boring minutes on it; it pays for years.`,
        },
        {
          type: 'table',
          title: 'The codes',
          headers: ['Code', 'Identifies', 'Format', 'Who issues it'],
          rows: [
            ['[[isrc|ISRC]]', 'One specific **recording** (each remix, radio edit, live version gets its own)', '12 characters: CC-XXX-YY-NNNNN (country, registrant, year, number)', 'Your distributor (free), or your national ISRC agency'],
            ['[[upc|UPC]] / EAN', 'One **release** (single, EP, album)', '12 or 13 digits (barcode)', 'Your distributor (free)'],
            ['[[iswc|ISWC]]', 'One **composition**', 'T-123.456.789-C', 'Assigned via PROs/publishers when the song is registered'],
            ['IPI / CAE', 'You as a **songwriter**', '9–11 digits', 'Your PRO when you join'],
          ],
        },
        {
          type: 'checklist',
          title: 'Release checklist',
          items: [
            'Master WAV (16 or 24-bit, 44.1 kHz or the distributor\'s spec), checked on phone, car and headphones',
            'Artist name spelled exactly like your existing profile (case, spaces, "&" vs "and")',
            'Track title without extra info like "(Official Audio)" or "(prod. by…)" in the title field',
            'Featured artists in the "featuring" field, not crammed into the title',
            'Songwriter legal names and producer credits entered',
            'Explicit flag set correctly',
            'Genre and sub-genre chosen (they affect editorial routing)',
            'Language and lyrics added (lyrics can be submitted via your distributor or Musixmatch)',
            'Cover art 3000×3000 px, RGB JPG/PNG, sharp, no URLs, social handles, prices or store logos',
            'Release date set at least 3–4 weeks out',
            'Cover-song licensing done (if it is a cover) and all sample/beat licenses filed',
            'Song registered with your PRO and The MLC / publishing admin',
          ],
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Artwork that passes on the first try',
          body: `Distributors and stores reject art that is blurry, has text that doesn't match the metadata, includes website/social links, shows store logos, or uses images you don't have rights to. Design at 3000×3000 px, check it at **thumbnail size** (60 px on a phone) because that's how most people will see it, and keep the title text huge or skip it.`,
        },
        {
          type: 'steps',
          title: 'A realistic 6-week timeline for a single',
          items: [
            { title: 'Week −6: Finish & master', body: 'Final master approved, art done, metadata written. Register the song with your PRO now.' },
            { title: 'Week −5: Deliver', body: 'Upload to your distributor with the release date 4+ weeks out. Ask for the Spotify URI / pre-save link once it appears.' },
            { title: 'Week −4: Pitch', body: 'In Spotify for Artists, pitch the unreleased song to editorial (one song per release). Fill in genre, mood, instruments ("electric guitar"!), and a short honest story. Apple Music and Amazon pitching go through some distributors.' },
            { title: 'Weeks −4 to −1: Build up', body: 'Short-form clips (TikTok, Reels, Shorts): the riff, the making-of, the before/after of the mix. Pre-save link in bio. Email your list.' },
            { title: 'Release day', body: 'Post, email, tell your people. Pitching at least 7 days before release is also what gets you into followers\' Release Radar.' },
            { title: 'Weeks +1 to +4: Keep going', body: 'Most songs grow slowly. Keep posting clips, add it to your own playlists, thank people. Then start the next one.' },
          ],
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Paid playlist & bot scams',
          body: `Services promising "10,000 streams" or "guaranteed playlist placement" for a fee frequently use bots or fake playlists. [[artificial streaming|Artificial streams]] get detected: tracks can be removed, royalties withheld, and distributors may charge penalty fees or ban you. Spotify explicitly says paying for placement on its editorial playlists isn't possible. Legit curator platforms that charge for a **review** (not a guaranteed add) exist; treat even those as ads, not magic.`,
        },
        {
          type: 'table',
          title: 'Promotion that actually works for a new artist',
          headers: ['Tactic', 'Why it works', 'Guitarist angle'],
          rows: [
            ['Short-form video, consistently', 'The algorithm finds listeners for you', 'Riff close-ups, tone breakdowns, "phone vs. interface" demos'],
            ['Email list', 'You own it; no algorithm', 'Free tier of any newsletter tool; one email per release'],
            ['[[editorial playlist|Editorial]] + algorithmic playlists', 'Release Radar / Discover Weekly feed off saves and follows', 'Ask fans to save and follow, not just stream'],
            ['[[pre-save|Pre-saves]]', 'Converts hype into day-one saves', 'Link in bio 2–4 weeks out'],
            ['Collaborations', 'Shares audiences', 'Feature a singer, swap stems with another producer'],
            ['Release regularly', 'Each release refreshes your profile', 'A single every 6–8 weeks beats one album every 2 years for discovery'],
          ],
        },
        {
          type: 'daw',
          title: 'Exporting the release master',
          intro: 'The file you send the distributor: a WAV at the distributor\'s spec (commonly 16 or 24-bit, 44.1 kHz or higher). No MP3s.',
          steps: {
            bandlab: ['In the Studio, open the project menu and choose **Export / Download** (wording varies by version).', 'Pick **WAV**.', 'If you use BandLab Distribution, you can release straight from your BandLab library instead of exporting.'],
            reaper: ['**File → Render…** (Ctrl+Alt+R).', 'Source: **Master mix**, Bounds: **Entire project** (or time selection), add a little tail.', 'Format **WAV**, 24-bit PCM (or 16-bit with dither if the distributor requires it), sample rate 44100 or your project rate.', 'Click **Render**.'],
            garageband: ['**Share → Export Song to Disk…**', 'Choose **WAVE** (or AIFF) and **24-bit** quality.', 'Click **Export**.'],
            logic: ['**File → Bounce → Project or Section…** (Cmd+B).', 'Destination: PCM, File Format **WAVE**, Resolution **24-bit**, Sample Rate 44.1 kHz.', 'Dithering: only when reducing to 16-bit.'],
            ableton: ['**File → Export Audio/Video…** (Ctrl+Shift+R).', 'Rendered Track: **Main**, file type **WAV**, bit depth 24, sample rate 44100.', 'Dither: none at 24-bit; Triangular/POW-r only if exporting 16-bit.'],
            fl: ['**File → Export → WAV file…** (Ctrl+R).', 'Mode: **Full song**, choose leave remainder / wrap as needed so tails aren\'t cut.', 'Bit depth 24-bit (or 16-bit with dither), Resampling at a good quality.'],
            studiopro: ['**Song → Export Mixdown…**', 'Format WAV, 24-bit, 44.1 kHz; choose the range (song start/end markers).'],
            cubase: ['**File → Export → Audio Mixdown…**', 'Choose the Stereo Out channel, WAV, 24-bit, 44.1 kHz, set the locators around the song including the tail.'],
            protools: ['**File → Bounce Mix…** (Ctrl+Alt+B).', 'WAV, Interleaved, 24-bit, 44.1 kHz; select the full song in the timeline first.'],
          },
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'You release a radio edit of your single. Does it need a new ISRC?',
              choices: ['No, ISRCs are per song', 'Yes, ISRCs are per recording/version', 'Only if it is shorter than 3 minutes', 'Only on Apple Music'],
              answer: 1,
              explain: 'An ISRC identifies one specific recording. Edits, remixes, live and acoustic versions each get their own. The composition stays the same (same ISWC).',
            },
            {
              q: 'How early should you deliver a single to have a real shot at Spotify editorial pitching?',
              choices: ['The night before', 'At least 3–4 weeks before release', 'After release', 'Six months'],
              answer: 1,
              explain: 'You can pitch once the release appears in Spotify for Artists. Editors need time; 7 days is the minimum for Release Radar, 3–4+ weeks gives editors a real chance.',
            },
            {
              q: 'A service offers 50,000 guaranteed streams for $99. What is the most likely outcome?',
              choices: ['A viral hit', 'Bot or fake-playlist streams that can get your track removed and royalties withheld', 'An editorial playlist', 'Free promo with no downside'],
              answer: 1,
              explain: 'Guaranteed stream counts are a red flag for artificial streaming. Platforms detect it and penalize the track, the distributor or you.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Write your release sheet',
          body: `Create a one-page "release sheet" for your next song: title, artist name (exactly), featured artists, writers with % splits and PROs, producer, genre, explicit flag, language, release date (4+ weeks out), and a 2-sentence pitch story for Spotify for Artists that mentions instruments and mood. Make a 3000×3000 cover draft (even a photo of your guitar works) and check it at thumbnail size.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm16-collab-splits-ai',
      title: 'Collaboration, Split Sheets & AI Ethics',
      summary: 'Agree on splits before the song blows up, deliver stems like a pro, and navigate AI tools and voice cloning responsibly.',
      minutes: 12,
      xp: 60,
      level: 'intermediate',
      objectives: [
        'Fill in a split sheet and know when to do it',
        'Separate composition splits from master splits and producer points',
        'Deliver and receive stems with professional etiquette',
        'Understand AI disclosure, copyrightability and voice-cloning ethics',
      ],
      steps: [
        { type: 'callout', tone: 'warning', title: 'Disclaimer', body: LEGAL },
        {
          type: 'text',
          title: 'Do the split sheet the same day',
          body: `A [[split sheet]] is a short signed document listing who wrote a song and what percentage of the **composition** each person owns. Do it **at the end of the writing session**, while everyone remembers and is still friends. Splits negotiated after a song gets popular are how bands break up.

A split sheet includes: song title, date, each writer's legal name, role (lyrics/music), ownership %, PRO and IPI number, publisher (if any), contact info, and signatures. Percentages must total 100%.`,
        },
        {
          type: 'compare',
          title: 'Two different pies',
          left: {
            title: 'Composition splits (writers)',
            body: `Who wrote the song. Common approaches: equal split among everyone in the room ("it's a team"), or by contribution (lyrics vs. melody vs. chords). A producer who creates the beat or key musical parts is usually a writer too. Registered with PROs and The MLC.`,
          },
          right: {
            title: 'Master splits (recording owners)',
            body: `Who owns the recording and its income. DIY: whoever paid and made it. Producers often get **points** (a % of the master royalties, e.g. 2–5% in label deals, often more in indie deals) and/or a fee. Session players are usually paid a flat fee and own nothing unless agreed otherwise. Configured in your distributor's split payment feature.`,
          },
        },
        {
          type: 'callout',
          tone: 'pro',
          title: 'The common default',
          body: `Many writing camps and Nashville sessions use "everyone in the room splits evenly" to avoid arguing over who wrote which line. It isn't the law; it's a culture that keeps people collaborating. Whatever you choose, **write it down**.`,
        },
        {
          type: 'steps',
          title: 'Stems etiquette (sending a song to a mixer or collaborator)',
          items: [
            { title: 'Start every file at bar 1 (or 0:00)', body: 'Export every stem from the exact same start point, the full length of the song, so they line up when dropped in at zero. No trimmed clips.' },
            { title: 'Same format for everything', body: 'WAV, the session sample rate (44.1 or 48 kHz), 24-bit or 32-bit float. Mono sources as mono files, stereo as stereo.' },
            { title: 'Name them clearly', body: '"SongName_120bpm_Am_GtrRhythmL.wav", not "Audio 14 (bounce 3).wav". Include tempo and key in a text file or the names.' },
            { title: 'Dry or wet? Say it', body: 'Send dry stems for mixing (plus printed effects that are part of the sound, like a creative delay or your amp sim tone, in separate files). Note what\'s printed.' },
            { title: 'No master-bus processing', body: 'Bypass the limiter/clipper on the master bus when exporting stems.' },
            { title: 'Include a reference', body: 'A rough mix bounce so the receiver knows what you intended, plus notes, tempo map and lyrics.' },
          ],
        },
        {
          type: 'text',
          title: 'AI tools: what to know in 2026',
          body: `AI is now everywhere in production: stem separation, mastering assistants, smart EQs, generative music, voice models. Some ground truth (evolving fast, verify before you release):

- **Copyright (US):** the US Copyright Office's position is that copyright requires **human authorship**. Material generated entirely by AI isn't protected; your human-written lyrics, melody, performance and creative arrangement can be. You may be asked to disclose AI-generated parts when registering.
- **Platform policies:** streaming services have been adding rules about AI content: removing spam/mass-uploaded tracks, banning unauthorized voice impersonation, and supporting **AI disclosure** in credits metadata. Some services tag fully AI-generated tracks. Your distributor's upload form may ask you directly. Answer honestly.
- **Tool terms:** generative services' terms differ on who owns outputs and whether you may distribute them commercially. Read them.`,
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Voice cloning: just don\'t without consent',
          body: `Using a model of a real singer's voice without permission can violate their **right of publicity** (state laws in the US; Tennessee's 2024 ELVIS Act specifically targets unauthorized voice cloning), break platform rules against impersonation, and is ethically gross. Use your own voice, a consenting collaborator's licensed model, or clearly synthetic voices whose terms allow release.`,
        },
        {
          type: 'callout',
          tone: 'forum',
          title: 'Forum wisdom on AI in the studio',
          body: `The broad consensus among working engineers: AI **assistants** (stem separation for practice, mastering assistants as a reference, noise removal) are just tools. AI that replaces the **creative performance** is where questions of authorship, disclosure and audience trust start. As a guitarist, your playing is the thing nobody can generate for you; lean into it.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'When is the best time to fill in a split sheet?',
              choices: ['After the song charts', 'At the end of the writing session', 'When the distributor asks', 'Never; verbal is fine'],
              answer: 1,
              explain: 'Everyone remembers who did what and nobody is yet fighting over money. Signed, dated, totals 100%.',
            },
            {
              q: 'You hire a session bassist for a flat $150 to play on your song. By default (without other agreements), what do they usually own?',
              choices: ['50% of the composition', 'Master points', 'Nothing beyond their fee, if agreed as work-for-hire', 'The ISRC'],
              answer: 2,
              explain: 'Session work is usually paid as a flat fee. Put it in writing (a simple work-for-hire or release form). If they wrote a key part of the song, discuss writer credit too.',
            },
            {
              q: 'Your stems start at different times because you exported only the clips. What is the fix?',
              choices: ['Send the project file instead', 'Re-export every stem from bar 1 to the song end', 'Tell the mixer to line them up by ear', 'Normalize them'],
              answer: 1,
              explain: 'Consolidated, same-length stems from the same start point drop in perfectly aligned in any DAW.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Make your templates',
          body: `Create a reusable split-sheet document (title, date, writers, roles, %, PRO, IPI, publisher, signatures) and a stems checklist from this lesson. Save both in your music folder. Next time you write with someone, use them that day.`,
        },
      ],
    },
  ],
};

export default mod;
