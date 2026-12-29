import { readFileSync } from 'node:fs';

const ids = ['seedance', 'sparkprogram', 'qingtu', 'voluma'];
export default {
  watch: ['../../data/*.json'],
  load: () => ids.map((id) => {
    const d = JSON.parse(readFileSync(new URL(`../../data/${id}.json`, import.meta.url), 'utf8'));
    return { id, name: d.name, latest: d.latest, versions: d.versions.slice(0, 3).map(({ v, date, title, notes }) => ({ v, date, title, notes })) };
  }),
};
