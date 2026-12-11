export default function PrivacyPage() {
  return (
    <article className="grid max-w-prose gap-5">
      <h1>Privacy</h1>
      <section className="grid gap-2">
        <h2>Guest progress</h2>
        <p className="text-soft">Guest progress, notes and journal entries are stored in your browser. Guest activity is excluded from course analytics.</p>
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
        <p className="text-soft">Use Export to download your progress, notes and journal. Delete my account in Account permanently removes your account and its data, including sent feedback.</p>
      </section>
    </article>
  );
}
