'use client';

/**
 * Get in touch, anchor #contact (02-CONTENT.md section 10.4): the email with Copy, three links
 * and the closing line, the end of the tour.
 */
import { BuildGroup } from '@/components/build/Build';
import { CopyButton } from '@/components/interactions/CopyButton';
import { ViewLink } from '@/components/interactions/gate/ViewLink';
import { site } from '@/content/site';
import { ROUTES } from '@/lib/routes';

const { contact } = site.about;

export function Contact() {
  return (
    <div id="contact" className="about__part">
      <h3 className="about__subheading">{contact.heading}</h3>
      <p className="contact__line">{contact.line}</p>
      <BuildGroup section="about" group="contact-email" className="contact__email">
        <a href={`mailto:${contact.email}`} className="contact__address">
          {contact.email}
        </a>
        <CopyButton
          text={contact.email}
          label={contact.copy}
          copiedLabel={contact.copied}
          failMessage={site.messages.copyFailed}
        />
      </BuildGroup>
      <BuildGroup section="about" group="contact-links" className="contact__links">
        {contact.links.map((link) => {
          const body = (
            <>
              <small>{link.label}</small>
              <b>{link.text}</b>
              <small>{link.note}</small>
            </>
          );
          return link.href === ROUTES.resume ? (
            <ViewLink key={link.label} view="resume" className="contact__link">
              {body}
            </ViewLink>
          ) : (
            <a key={link.label} href={link.href} className="contact__link">
              {body}
            </a>
          );
        })}
      </BuildGroup>
      <BuildGroup section="about" group="closing" as="p" className="contact__closing">
        {contact.closing}
      </BuildGroup>
    </div>
  );
}
