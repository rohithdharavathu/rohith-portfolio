/**
 * The recruiter view (brief section 4, 02-CONTENT.md section 12): a server-rendered one-page
 * résumé in blue on white. 1px blue rules frame the page and split the columns; the giant name
 * ends in a period, with an oval "Résumé" tag and a solid blue cursor mark. Experience, Projects
 * and Research sit on the left; the photo, About, Contact, Skills, Education and Off the clock on
 * the right; the two stack under 900 px. Never shows the welcome dialog. Occam's razor: plain
 * text and rules, no skill bars and no decoration that says nothing. Owned by the Recruiter view
 * part; its styles are in styles/recruiter-view.css.
 */
import type { Metadata } from 'next';
import Image from 'next/image';
import { ViewLink } from '@/components/interactions/gate/ViewLink';
import { ResumeTopBar } from '@/components/recruiter-view/ResumeTopBar';
import { site } from '@/content/site';
import { ROUTES } from '@/lib/routes';

// A page's openGraph replaces the layout's, so each page sets the whole object (decision D27).
// The image comes from app/resume/opengraph-image.tsx.
export const metadata: Metadata = {
  title: { absolute: site.meta.resumeTitle },
  alternates: { canonical: ROUTES.resume },
  openGraph: {
    type: 'website',
    title: site.meta.ogTitle,
    description: site.meta.ogDescription,
    url: ROUTES.resume,
  },
};

const resume = site.recruiter;
const { photo } = site.assets;

export default function ResumePage() {
  return (
    <div className="resume">
      <div className="resume__frame">
        <ResumeTopBar />
        <main id="main">
          <div className="resume__name">
            <h1>{resume.name}</h1>
            <div className="resume__tag">
              <span className="resume__oval">{resume.tag}</span>
              <svg className="resume__cursor" width="64" height="70" viewBox="0 0 24 26" aria-hidden="true">
                <path d="M3 2.5 3 21 8.2 16.3 11.6 24 15 22.5 11.7 15 18.6 14.6Z" fill="currentColor" />
              </svg>
            </div>
          </div>
          <div className="resume__columns">
            <div className="resume__main">
              <section className="resume__block">
                <h2>{resume.headings.experience}</h2>
                {resume.experience.map((role) => (
                  <article key={role.title} className="resume__role">
                    <h3>{role.title}</h3>
                    <p className="resume__meta">{role.meta}</p>
                    <ul className="resume__bullets">
                      {role.bullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  </article>
                ))}
              </section>
              <section className="resume__block">
                <h2>{resume.headings.projects}</h2>
                <div className="resume__projects">
                  {resume.projects.map((project) => (
                    <div key={project.title} className="resume__project">
                      <h3>{project.title}</h3>
                      <p className="resume__meta">{project.meta}</p>
                      <p>{project.text}</p>
                    </div>
                  ))}
                </div>
              </section>
              <section className="resume__block">
                <h2>{resume.headings.research}</h2>
                <ul className="resume__research">
                  {site.about.papers.items.map((paper) => (
                    <li key={paper.id}>
                      <b>{paper.title}</b>
                      <span>{paper.venue}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
            <div className="resume__side">
              <div className="resume__photo">
                <Image src={photo.src} width={photo.width} height={photo.height} alt={site.selfWritten.photo} sizes="360px" />
              </div>
              <section>
                <h2>{resume.headings.about}</h2>
                <p>{resume.about}</p>
              </section>
              <section className="resume__contact">
                <h2>{resume.headings.contact}</h2>
                <a href={`mailto:${resume.contact.email}`}>{resume.contact.email}</a>
                <a href={resume.contact.linkedin.href}>{resume.contact.linkedin.label}</a>
                <a href={resume.contact.github.href}>{resume.contact.github.label}</a>
                <span>{resume.contact.location}</span>
              </section>
              <section>
                <h2>{resume.headings.skills}</h2>
                <dl className="resume__skills">
                  {resume.skills.map((skill) => (
                    <div key={skill.group}>
                      <dt>{skill.group}</dt>
                      <dd>{skill.items}</dd>
                    </div>
                  ))}
                </dl>
              </section>
              <section>
                <h2>{resume.headings.education}</h2>
                <p>{site.about.education.degree}</p>
                <p>{site.about.education.school}</p>
              </section>
              <section>
                <h2>{resume.headings.offTheClock}</h2>
                <p>{resume.offTheClock}</p>
              </section>
            </div>
          </div>
        </main>
        <footer className="resume__footer">
          <span>{resume.footer.text}</span>
          <ViewLink view="tour" className="resume-link">
            {resume.footer.link}
          </ViewLink>
        </footer>
      </div>
    </div>
  );
}
