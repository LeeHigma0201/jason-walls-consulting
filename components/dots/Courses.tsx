import { COURSES, COURSE_COUNT } from "@/lib/courses";

// Course certificates as stickers, grouped by what a buyer gets from them.
export function Courses() {
  return (
    <section className="dots-band" id="courses">
      <h2 className="dots-h">{COURSE_COUNT} Claude courses. {COURSE_COUNT} certificates.</h2>
      <p className="dots-lead">All from Anthropic, June 2026.</p>
      <div className="certs">
        {COURSES.map((c) => (
          <div key={c.group}>
            <h3>{c.group}</h3>
            <ul>{c.names.map((n) => <li key={n}>{n}</li>)}</ul>
          </div>
        ))}
      </div>
    </section>
  );
}
