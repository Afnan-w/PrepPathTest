import { appConfig } from '../config/app.config';
import { Card, SectionHeading } from '../components/ui';

type Kind = 'privacy' | 'terms' | 'cookies';

const appName = appConfig.name;

const content: Record<Kind, { title: string; intro: string; sections: Array<[string, string]> }> = {
  privacy: {
    title: 'Privacy policy',
    intro: `${appName} is designed to minimise data collection. You can use the app fully as a guest.`,
    sections: [
      ['What we store', 'Profile details you enter, test attempts, answers, flashcards, study plans and AI feedback. Guest data is stored on your device until you sign up to sync.'],
      ['Accounts', 'If Supabase is configured, authentication is handled by Supabase. We never see your password.'],
      ['AI data', 'Writing, speaking and question text may be sent to the configured AI provider to generate feedback. Responses are cached to reduce repeat calls.'],
      ['Your choices', 'You can clear browser storage at any time to remove local data. Contact us for account deletion requests.'],
      ['Children', `${appName} is intended for exam preparation and is not directed at children under 13.`],
    ],
  },
  terms: {
    title: 'Terms of service',
    intro: `By using ${appName} you agree to these simple terms.`,
    sections: [
      ['Educational use', `${appName} provides practice materials and estimated scores. It does not guarantee any exam result.`],
      ['Original content', 'All questions are original. You may not copy, resell or redistribute the content as official exam material.'],
      ['AI feedback', 'AI can be wrong. Always verify feedback against official criteria and your own judgement.'],
      ['Availability', 'The app is provided as-is on free hosting tiers, which may have occasional limits or downtime.'],
      ['Affiliation', appConfig.disclaimer],
    ],
  },
  cookies: {
    title: 'Cookie & storage notice',
    intro: `${appName} uses essential browser storage only. We do not run advertising or tracking cookies.`,
    sections: [
      ['Essential storage', 'localStorage keeps your theme, language, cookie choice and session preference. IndexedDB keeps offline progress, attempts and cached feedback.'],
      ['Authentication', 'Supabase may store a session token to keep you signed in. This is essential for sync.'],
      ['Analytics', 'The admin panel shows aggregate counts from your own database. No third-party analytics scripts are loaded.'],
      ['Control', 'Use the cookie notice to accept or keep essential storage only. Clearing site data removes local progress.'],
    ],
  },
};

export default function Legal({ kind }: { kind: Kind }) {
  const page = content[kind];
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <SectionHeading title={page.title} subtitle={page.intro} />
      <Card className="space-y-5 p-6 text-sm leading-7 text-ink/80 dark:text-cream/70">
        {page.sections.map(([heading, body]) => (
          <section key={heading}>
            <h2 className="font-semibold text-ink dark:text-cream">{heading}</h2>
            <p>{body}</p>
          </section>
        ))}
      </Card>
      <p className="text-center text-xs text-muted dark:text-cream/55">{appConfig.disclaimer}</p>
    </div>
  );
}
