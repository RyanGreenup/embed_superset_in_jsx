import Superset from "~/components/Superset";

export default function SupersetPage() {
  return (
    <div class="h-full flex flex-col">
      <div class="mb-4">
        <h1 class="text-3xl font-bold">Superset Dashboard</h1>
        <p>Interactive data visualizations powered by Apache Superset</p>
      </div>
      <div class="flex-grow">
        <Superset
          title="Superset Dashboard"
          dashboardId="09928922-f850-4d55-a1cf-574b3f28b7d1"
          supersetDomain="https://77faae26.us1a.app.preset.io"
        />
      </div>
    </div>
  );
}
