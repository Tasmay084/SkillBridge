import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import './InfoPage.css';

const PAGE_CONTENT = {
  about: {
    eyebrow: 'About SkillBridge',
    title: 'Connecting Skills, Empowering Local Communities',
    paragraphs: [
      'SkillBridge is a hyperlocal community-based skill-sharing platform built to connect people who have practical skills with neighbours who want to learn them.',
      'We support students, homemakers, retired teachers, local artisans, skilled workers, and college students—making learning accessible, affordable, and community-driven.',
    ],
  },
  provider: {
    eyebrow: 'Share What You Know',
    title: 'Become a Local Skill Provider',
    paragraphs: [
      'Whether you teach school subjects, tailoring, cooking, computer basics, spoken languages, or traditional handicrafts, SkillBridge helps you reach learners in your neighbourhood.',
      'Provider onboarding and profile creation will launch in Phase 2 with Firebase integration. You can preview how provider cards work on the homepage today.',
    ],
  },
  contact: {
    eyebrow: 'Get in Touch',
    title: 'Contact SkillBridge',
    paragraphs: [
      'Have questions about local learning circles, community partnerships, or upcoming features? Reach out to our team at hello@skillbridge.local.',
      'Interactive contact forms and local community support channels will be expanded in upcoming phases.',
    ],
  },
  privacy: {
    eyebrow: 'Privacy & Trust',
    title: 'Privacy Policy',
    paragraphs: [
      'SkillBridge respects your privacy. During Phase 1, browsing the homepage, searching sample skills, and viewing demonstration profiles requires no account or personal data collection.',
      'Full privacy controls and data handling terms for Firebase accounts will be published alongside Phase 2 authentication.',
    ],
  },
  terms: {
    eyebrow: 'Community Guidelines',
    title: 'Terms and Conditions',
    paragraphs: [
      'SkillBridge is dedicated to respectful, safe, and constructive neighbourhood learning—whether through free sessions, affordable lessons, or peer-to-peer skill exchanges.',
      'Detailed community guidelines and session policies will be finalized prior to live user onboarding in Phase 2.',
    ],
  },
};

export default function InfoPage({ pageKey }) {
  const content = PAGE_CONTENT[pageKey] || PAGE_CONTENT.about;

  return (
    <PublicLayout>
      <section className="info-page">
        <div className="container">
          <div className="info-page__card">
            <span className="section__eyebrow">{content.eyebrow}</span>
            <h1>{content.title}</h1>
            {content.paragraphs.map((text, idx) => (
              <p key={idx}>{text}</p>
            ))}
            <div className="info-page__actions">
              <Link to="/" className="btn btn--primary">
                <ArrowLeft size={16} />
                <span>Back to Homepage</span>
              </Link>
              <Link to="/register" className="btn btn--secondary">
                Get Started Free
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

