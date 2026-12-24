import { useEffect, useState } from 'react';

type Note = {
  title: string;
  body: string;
};

const NOTE_FILES = [
  '01-before-you-order.txt',
  '02-reading-the-bill.txt',
  '03-when-to-tip-more.txt',
  '04-splitting-a-group.txt',
  '05-rounding-and-cash.txt',
  '06-tipping-abroad.txt',
];

const REQUEST_SPACING_MS = 800;

function wait(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

async function loadNotes(): Promise<Note[]> {
  const notes: Note[] = [];
  for (const file of NOTE_FILES) {
    const response = await fetch(`${import.meta.env.BASE_URL}notes/${file}`);
    if (response.ok) {
      const text = await response.text();
      const [firstLine, ...rest] = text.split('\n');
      notes.push({
        title: firstLine.replace(/^#\s*/, '').trim(),
        body: rest.join('\n').trim(),
      });
    }
    await wait(REQUEST_SPACING_MS);
  }
  return notes;
}

export default function GuidePage() {
  const [notes, setNotes] = useState<Note[] | null>(null);

  useEffect(() => {
    let active = true;
    loadNotes().then((loaded) => {
      if (active) {
        setNotes(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  if (!notes) {
    return <p className="loading">Loading the quick guide…</p>;
  }

  return (
    <article className="panel guide">
      <h1>The quick guide to tipping</h1>
      <p className="guide-lead">
        A short set of notes for working out a fair tip at the table, at the counter, or on the
        road.
      </p>
      <ol className="guide-notes">
        {notes.map((note) => (
          <li key={note.title}>
            <h2>{note.title}</h2>
            <p>{note.body}</p>
          </li>
        ))}
      </ol>
    </article>
  );
}
