import React from 'react';
import { PageWrapper } from '../components/PageWrapper';
import { Shield, EyeOff, Lock, Database } from 'lucide-react';

export const PrivacyPolicy: React.FC = () => {
  return (
    <PageWrapper>
      <div className="container mx-auto px-4 py-16 max-w-4xl">
        <div className="mb-12 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-none bg-dark-900 border-4 border-dark-600 text-jenga-500 mb-6">
            <Shield className="w-8 h-8" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-surface-text mb-4 uppercase tracking-widest">Privacy Policy</h1>
          <p className="text-surface-muted text-lg font-mono">Last updated: December 23, 2026</p>
        </div>

        <div className="prose prose-invert prose-slate max-w-none">
          <div className="bg-dark-800 border-4 border-dark-600 rounded-none p-8 mb-10 shadow-[8px_8px_0px_0px_rgba(255,140,0,1)]">
            <h2 className="text-2xl font-black text-surface-text mb-4 flex items-center gap-3 mt-0 uppercase tracking-widest">
              <EyeOff className="w-6 h-6 text-jenga-400" />
              1. Information Collection
            </h2>
            <p className="text-surface-muted leading-relaxed mb-4 font-mono">
              JengaForge is committed to protecting your privacy. We collect information to provide better services to our users. The types of information we collect include:
            </p>
            <ul className="space-y-3 text-surface-muted mb-0 font-mono">
              <li><strong>Account Information:</strong> When you sign in with Google Authentication, we store your display name, email address, and profile avatar URL in Cloud Firestore.</li>
              <li><strong>Usage Data:</strong> Our app uses request information for security and rate limiting. App logs record the request method, path, response status, and timing. Vercel also processes requests to deliver the site.</li>
              <li><strong>Optional public-guide analytics:</strong> When configured and expressly enabled by an adult (18+) during a public guide visit, Microsoft Clarity can measure clicks, scrolling and session interactions on the separate public discovery guides. It is not loaded on the app, authenticated pages, private workspaces or share links. Advertising storage is declined. Consent does not persist across guide visits. You can turn optional analytics off across open guide tabs using the controls on a public guide. Without adult confirmation and opt-in, the site does not load the Clarity tag.</li>
              <li><strong>User Content:</strong> We store stacks, reviews, votes, and tool submissions when you use those features. Custom stacks are private by default; anyone with a link can open a stack only after you enable link sharing. Reviews are public and may show your display name. Ask AI is off for the catalog pilot. When enabled, prompts you submit to Ask AI are sent to Google Gemini. Do not include passwords, API keys, or personal information in prompts.</li>
              <li><strong>Newsletter and partner notes:</strong> If you join the weekly AI tools list or send a submit-a-tool or partnership note, we store the email address and the details you submit in Cloud Firestore. Newsletter signup requires a consent checkbox. These records are write-only from the website: other visitors cannot read them. We use them to send catalog updates you asked for, or to review and reply to maker notes.</li>
            </ul>
          </div>

          <div className="bg-dark-800 border-4 border-dark-600 rounded-none p-8 mb-10 shadow-[8px_8px_0px_0px_rgba(255,140,0,1)]">
            <h2 className="text-2xl font-black text-surface-text mb-4 flex items-center gap-3 mt-0 uppercase tracking-widest">
              <Database className="w-6 h-6 text-jenga-400" />
              2. Use of Information
            </h2>
            <p className="text-surface-muted leading-relaxed mb-4 font-mono">
              We use the collected information for various purposes:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-surface-muted mb-0 font-mono">
              <li>To provide, maintain, and improve our Service.</li>
              <li>To save your tools and stacks across sessions.</li>
              <li>To communicate with you regarding updates, security alerts, and support messages.</li>
              <li>To send weekly AI tool emails if you opted in, and to review tool or partnership notes you submitted.</li>
              <li>To diagnose technical issues and detect abuse.</li>
            </ul>
          </div>

          <div className="bg-dark-800 border-4 border-dark-600 rounded-none p-8 mb-10 shadow-[8px_8px_0px_0px_rgba(255,140,0,1)]">
            <h2 className="text-2xl font-black text-surface-text mb-4 flex items-center gap-3 mt-0 uppercase tracking-widest">
              <Lock className="w-6 h-6 text-jenga-400" />
              3. Data Security & Protection
            </h2>
            <p className="text-surface-muted leading-relaxed mb-4 font-mono">
              We implement robust security measures designed to protect your personal information from unauthorized access, alteration, disclosure, or destruction. However, no method of transmission over the Internet or electronic storage is 100% secure.
            </p>
            <div className="p-4 bg-dark-900 rounded-none border-2 border-dark-600">
              <h3 className="text-lg font-black text-surface-text mb-2 mt-0 uppercase tracking-widest">Security Enforcement</h3>
              <p className="text-surface-muted text-sm mb-0 font-mono">
                In accordance with our Terms of Service, any unauthorized attempts to access our databases, scrape user information, or circumvent our security protocols are strictly prohibited. We use account permissions and Firestore rules to restrict who can read or change private content.
              </p>
            </div>
          </div>

          <div className="bg-dark-800 border-4 border-dark-600 rounded-none p-8 mb-10 shadow-[8px_8px_0px_0px_rgba(255,140,0,1)]">
            <h2 className="text-2xl font-black text-surface-text mb-4 mt-0 uppercase tracking-widest">4. Sharing of Information</h2>
            <p className="text-surface-muted leading-relaxed mb-4 font-mono">
              We do not sell, trade, or otherwise transfer your personally identifiable information to outside parties without your consent, except in the following circumstances:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-surface-muted mb-0 font-mono">
              <li>Google provides sign-in through Firebase Authentication and stores app data in Cloud Firestore. Vercel hosts the site and API. When Ask AI is enabled, Google Gemini processes the prompts you choose to submit.</li>
              <li>When we believe release is appropriate to comply with the law, enforce our site policies, or protect ours or others' rights, property, or safety.</li>
            </ul>
          </div>

          <div className="bg-dark-800 border-4 border-dark-600 rounded-none p-8 mb-10 shadow-[8px_8px_0px_0px_rgba(255,140,0,1)]">
            <h2 className="text-2xl font-black text-surface-text mb-4 mt-0 uppercase tracking-widest">5. Your Rights</h2>
            <p className="text-surface-muted leading-relaxed mb-0 font-mono">
              You can edit your profile and remove your own stacks and reviews in the app. There is no self-service account deletion yet. To request access, correction, or deletion of your JengaForge account data, newsletter email, or partner note, contact <a className="text-jenga-400 underline" href="mailto:aicreatorske@gmail.com">aicreatorske@gmail.com</a> from the email address you used. Do not send your password or API keys.
            </p>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};
