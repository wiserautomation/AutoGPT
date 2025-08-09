export default function Home() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-6 p-8">
      <h1 className="text-3xl font-semibold">Freelance Proposals Assistant</h1>
      <p className="text-gray-600 text-center max-w-2xl">Link your freelance accounts, scrape job listings, generate tailored proposals with AI, and track your applications with follow-up reminders.</p>
      <div className="flex gap-3">
        <a className="px-4 py-2 bg-black text-white rounded" href="/signin">Get Started</a>
        <a className="px-4 py-2 border rounded" href="/dashboard">Open Dashboard</a>
      </div>
    </div>
  );
}
