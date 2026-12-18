import Link from 'next/link';

export const metadata = { title: 'Privacy — SIGNAL' };

export default function PrivacyPage() {
  return <main className="legal-page">
    <nav className="legal-nav"><Link href="/" className="logo">SIGNAL</Link><Link href="/">BACK TO EXPERIENCE ↗</Link></nav>
    <article className="legal-content">
      <div className="eyebrow">SIGNAL / INFORMATION</div>
      <h1>Privacy <em>notice.</em></h1>
      <p className="legal-lead">How SIGNAL handles your audio and preferences.</p>
      <p className="legal-draft"><strong>Draft — complete before publishing.</strong> Confirm the hosting details, including retention and processing locations. Applicable legal rights and other required disclosures depend on where the service operates and whom it serves.</p>
      <h2>Who operates SIGNAL</h2>
      <p>Operator: <strong>Melih Yasar</strong><br />Privacy contact: <strong>melih.edu.work@gmail.com</strong></p>
<h2>Live audio</h2>
      <p>If you choose to connect live audio, your browser asks you to select a tab, window or screen to share. Your browser may capture a video track as well as audio; SIGNAL uses the audio for visualization and does not display, record or upload the shared stream. Stop sharing using SIGNAL or your browser’s sharing controls.</p>
      <h2>Preferences</h2>
      <p>SIGNAL saves visual preferences in your browser’s local storage so they remain available on a later visit. You can remove them by clearing this site’s stored data in your browser.</p>
      <h2>Analytics</h2>
      <p>SIGNAL does not currently use analytics or advertising trackers. GitHub Pages may still process connection information as described below.</p>
      <h2>Hosting and network data</h2>
      <p>SIGNAL is intended to be hosted on GitHub Pages. GitHub states that it logs and stores visitors’ IP addresses for security purposes, whether or not they are signed in to GitHub. See the <a href="https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages">GitHub Pages documentation</a> and <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub’s privacy statement</a> for more information.</p>
      <p><strong>[Confirm the hosting setup, retention periods, processing locations, international transfers and any other services used before publishing.]</strong></p>
      <h2>Your choices and rights</h2>
      <p>You can stop live sharing at any time and clear locally saved preferences in your browser. Under Swiss data protection law, you may request information about personal data processed about you and, where applicable, request correction or deletion. Contact us at the email below to exercise your rights. You may also contact the Swiss Federal Data Protection and Information Commissioner (FDPIC). <strong>[Review any additional rights and disclosures that apply to your audience before publication.]</strong></p>
      <h2>Contact</h2>
      <p>For privacy questions, contact <strong>melih.edu.work@gmail.com</strong>.</p>
    </article>
  </main>;
}
