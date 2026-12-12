export const metadata = { title: 'Privacy' };

export default function PrivacyPage() {
  return (
    <article className="grid max-w-prose gap-5">
      <h1>Privacy</h1>
      <section className="grid gap-2">
        <h2>Guest progress</h2>
        <p className="text-soft">Guest progress, notes and journal entries are stored in your browser. Unfinished journal drafts stay in the current tab and are cleared when you save or cancel. Guest activity is excluded from course analytics.</p>
      </section>
      <section className="grid gap-2">
        <h2>Account data</h2>
        <p className="text-soft">Google sign-in provides your name and email. Your account stores progress, notes and journal entries so you can access them across devices. Course analytics show aggregate starts, completions, recent activity and task completions.</p>
      </section>
      <section className="grid gap-2">
        <h2>Feedback and suggestions</h2>
        <p className="text-soft">The dashboard owner can read your message, the linked task, your name and your email.</p>
      </section>
      <section className="grid gap-2">
        <h2>Export and deletion</h2>
        <p className="text-soft">Open the settings gear next to your progress count and choose Export progress. Each backup includes one course’s progress, notes and saved journal entries. Delete my account in Account permanently removes your account and its data, including sent feedback.</p>
      </section>
    </article>
  );
}
