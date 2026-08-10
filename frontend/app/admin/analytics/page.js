import { Card } from "../../../components/UI";

export default function AdminAnalyticsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display font-extrabold text-2xl text-cq-ink mb-1">Analytics</h1>
        <p className="text-sm text-cq-gray font-semibold">Usage insights.</p>
      </div>
      <Card>
        <p className="text-sm text-cq-gray font-semibold">Coming soon.</p>
      </Card>
    </div>
  );
}