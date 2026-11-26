import { useState } from 'react';
import { useProgress } from '@/state/progress';
import { Button } from '@/design-system';

export function LogPage() {
  const log = useProgress((s) => s.log);
  const addLog = useProgress((s) => s.addLog);
  const removeLog = useProgress((s) => s.removeLog);
  const addXp = useProgress((s) => s.addXp);
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-12">
      <div className="text-[11px] uppercase tracking-[0.24em] text-amber/80 font-semibold">Your notebook</div>
      <h1 className="font-display text-4xl md:text-5xl font-bold mt-1">Studio Log</h1>
      <p className="text-dim mt-2 max-w-2xl">
        MIT's recording course has students write session reports. Do the same: what you recorded, the mic and position, gain settings, what worked and what didn't. (+10 XP per entry.)
      </p>
      <div className="mt-8 rack rounded-2xl p-5 space-y-3">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Session title, e.g. Acoustic demo, take 3" className="w-full bg-black/50 border border-line-2 rounded-xl px-4 py-2.5 focus:outline-none focus:border-amber" />
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={6}
          placeholder={'Gear & chain:\nMic position:\nInput gain / peak level:\nWhat worked:\nWhat to fix next time:'}
          className="w-full bg-black/50 border border-line-2 rounded-xl px-4 py-3 font-mono text-sm focus:outline-none focus:border-amber"
        />
        <Button
          variant="primary"
          disabled={!title.trim()}
          onClick={() => {
            addLog({ title: title.trim(), notes });
            addXp(10);
            setTitle('');
            setNotes('');
          }}
        >
          Save entry
        </Button>
      </div>
      <div className="mt-8 space-y-3">
        {log.length === 0 && <div className="text-center text-faint py-10">No sessions logged yet.</div>}
        {log.map((e) => (
          <div key={e.id} className="rounded-2xl border border-line bg-black/40 p-5">
            <div className="flex justify-between gap-4">
              <div>
                <div className="font-display font-semibold text-lg">{e.title}</div>
                <div className="font-mono text-xs text-faint">{new Date(e.date).toLocaleString()}</div>
              </div>
              <button type="button" onClick={() => removeLog(e.id)} className="text-xs text-faint hover:text-red">Delete</button>
            </div>
            {e.notes && <pre className="mt-3 whitespace-pre-wrap font-mono text-sm text-dim">{e.notes}</pre>}
          </div>
        ))}
      </div>
    </div>
  );
}
