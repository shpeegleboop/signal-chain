const SOURCES = [
  { name: 'MIT OCW 21M.380: Recording Techniques & Audio Production (Fall 2016)', url: 'https://ocw.mit.edu/courses/21m-380-music-and-technology-recording-techniques-and-audio-production-fall-2016/', note: 'Curriculum spine: acoustics → microphones → stereo → dynamics → mixing → mastering. Session reports inspired the Studio Log.' },
  { name: 'MIT OCW 21M.385: Interactive Music Systems (Fall 2016)', url: 'https://ocw.mit.edu/courses/21m-385-interactive-music-systems-fall-2016/', note: 'Synthesis, sequencing, generative music and music games. The model for our interactive widgets.' },
  { name: 'MIT OCW 21M.380: Contemporary History & Aesthetics (Fall 2009)', url: 'https://ocw.mit.edu/courses/21m-380-music-and-technology-contemporary-history-and-aesthetics-fall-2009/', note: 'Recording history lore.' },
  { name: 'MIT OCW 21M.361: Composing with Computers I', url: 'https://ocw.mit.edu/courses/21m-361-composing-with-computers-i-electronic-music-composition-spring-2008/', note: 'Electronic composition and sound design.' },
  { name: 'Harvard Extension: Technomusicology', url: 'https://coursebrowser.dce.harvard.edu/course/technomusicology', note: 'Sampling, remixing, and pairing making with history (syllabus reference; not a free course).' },
  { name: 'Berklee / Coursera: The Technology of Music Production', url: 'https://www.coursera.org/learn/technology-of-music-production', note: 'The “tools every DAW shares” framing.' },
  { name: 'r/audioengineering wiki & FAQ', url: 'https://www.reddit.com/r/audioengineering/wiki/index', note: 'The questions people actually ask.' },
  { name: 'Ableton: Learning Music & Learning Synths', url: 'https://learningmusic.ableton.com', note: 'UX inspiration for hands-on, in-browser music teaching.' },
  { name: 'Mike Senior: Mixing Secrets for the Small Studio', url: 'https://www.cambridge-mt.com/ms/main/', note: 'Small-studio mixing philosophy.' },
];

export function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-12">
      <div className="text-[11px] uppercase tracking-[0.24em] text-amber/80 font-semibold">Credits</div>
      <h1 className="font-display text-4xl md:text-5xl font-bold mt-1">Sources & inspiration</h1>
      <p className="text-dim mt-3 leading-relaxed">
        Signal Path's curriculum draws on free university courseware, classic engineering texts and years of community wisdom from recording forums. All audio examples in the app are synthesized in your browser in real time. No copyrighted recordings are used.
      </p>
      <div className="mt-8 space-y-3">
        {SOURCES.map((s) => (
          <a key={s.url} href={s.url} target="_blank" rel="noreferrer" className="block rounded-2xl border border-line bg-black/40 p-5 hover:border-amber/60 transition-colors">
            <div className="font-display font-semibold text-text">{s.name} ↗</div>
            <div className="text-sm text-dim mt-1">{s.note}</div>
          </a>
        ))}
      </div>
      <p className="text-xs text-faint mt-8">
        Product names (DAWs, plugins, hardware) are trademarks of their owners and are mentioned for educational purposes only. Prices and versions change; check vendor sites before buying.
      </p>
    </div>
  );
}
