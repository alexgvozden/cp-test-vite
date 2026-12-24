import { useEffect, useState } from 'react';

type RateGuide = {
  updated: string;
  countries: {
    name: string;
    typical: string;
    note: string;
  }[];
};

export default function RatesPage() {
  const [guide, setGuide] = useState<RateGuide | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/rates.json')
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Rates request failed with status ${response.status}`);
        }
        return response.json() as Promise<RateGuide>;
      })
      .then((data) => {
        if (active) {
          setGuide(data);
        }
      })
      .catch(() => {
        if (active) {
          setFailed(true);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="panel">
      <h1>Tip rates</h1>
      <p className="lead">Common tipping habits by country.</p>
      {failed && <p className="notice">Couldn't load today's tip rates.</p>}
      {!failed && !guide && <p className="loading">Loading tip rates…</p>}
      {guide && (
        <>
          <p className="updated">Updated {guide.updated}</p>
          <table className="rate-table">
            <thead>
              <tr>
                <th>Country</th>
                <th>Typical tip</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {guide.countries.map((country) => (
                <tr key={country.name}>
                  <td>{country.name}</td>
                  <td>{country.typical}</td>
                  <td>{country.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  );
}
