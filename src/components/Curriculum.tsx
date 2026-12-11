import { useStore } from '@nanostores/react';
import { useEffect } from 'react';
import { completed, loadProgress, progress } from '../lib/progress';

export type CourseItem = {slug:string; title:string; available?:boolean; stepCount?:number; time?:string; description?: string};

export default function Curriculum({items}: {items:CourseItem[]}) {
  const all = useStore(progress);
  useEffect(loadProgress,[]);
  const available = items.filter(item=>item.available);
  const started = (item:CourseItem) => Boolean(all[item.slug]?.seen.length || all[item.slug]?.challenges.length || all[item.slug]?.best);
  const done = (item:CourseItem) => completed(all[item.slug],item.stepCount ?? 0);
  const total = available.filter(done).length;
  return <section aria-labelledby="map-title" className="course-map">
    <div className="map-heading"><h2 id="map-title">Le parcours</h2><p className="progress-pill" role="status">{total}/{available.length} leçons terminées</p></div>
    <ol className="course-grid">
      {items.map(item => <li key={item.slug} className={item.available ? 'available' : 'upcoming'}>
        {item.available ? <a href={`/lecons/${item.slug}/`} className="course-card">
          <strong>{item.title}</strong>
          <span>{item.description}</span>
          <small>{item.time} · {done(item) ? 'Terminée' : started(item) ? 'En cours' : 'À découvrir'}</small>
        </a> : <div className="course-card"><strong>{item.title}</strong><small>Bientôt</small></div>}
      </li>)}
    </ol>
  </section>;
}
