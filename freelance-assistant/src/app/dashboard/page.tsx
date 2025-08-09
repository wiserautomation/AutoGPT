export default function DashboardPage() {
  return (
    <main className="mx-auto max-w-5xl p-6 space-y-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <section className="border rounded-lg p-4">
          <h2 className="font-semibold mb-2">Active Jobs</h2>
          <p className="text-sm text-gray-600">Scrape jobs from your platforms and see them here.</p>
          <a className="text-blue-600 underline mt-2 inline-block" href="/scrape">Go to Scraping</a>
        </section>
        <section className="border rounded-lg p-4">
          <h2 className="font-semibold mb-2">Proposals</h2>
          <p className="text-sm text-gray-600">Generate and track your proposals.</p>
          <a className="text-blue-600 underline mt-2 inline-block" href="/proposals">View Proposals</a>
        </section>
        <section className="border rounded-lg p-4">
          <h2 className="font-semibold mb-2">Follow-ups</h2>
          <p className="text-sm text-gray-600">Set reminders for follow-ups.</p>
          <a className="text-blue-600 underline mt-2 inline-block" href="/tracking">Tracking</a>
        </section>
      </div>
    </main>
  );
}