import { onCleanup, onMount } from "solid-js";

const fetchGuestToken = async () => {
  try {
    const response = await fetch("/api/superset");
    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const data = await response.json();
    console.log({ message: "Guest Token Retrieved", data: data });

    if (!data.success) {
      throw new Error(data.error || "Failed to retrieve token");
    }

    return data.token;
  } catch (err) {
    console.error("Error fetching token:", err);
    throw err;
  }
};

export default function Superset(props: {
  dashboardId: string;
  title: string;
  supersetDomain: string;
}) {
  let containerRef!: HTMLDivElement;

  onMount(async () => {
    const embedDashboardModule = await import("@preset-sdk/embedded");

    // Embed the dashboard with custom options to prevent removal
    const { embedDashboard } = embedDashboardModule;
    const { unmount } = await embedDashboard({
      id: props.dashboardId,
      supersetDomain: props.supersetDomain,
      mountPoint: containerRef,
      fetchGuestToken: fetchGuestToken,
      dashboardUiConfig: {
        hideTitle: false,
        hideChartControls: false,
        filters: { expanded: false },
      },
      referrerPolicy: "strict-origin-when-cross-origin",
      iframeTitle: props.title,
    });

    onCleanup(() => {
      unmount();
    });
  });

  return (
    <div class="w-full h-screen flex flex-col">
      <div
        ref={containerRef}
        class="w-full flex-1 bg-base-100 shadow-lg rounded-xl overflow-hidden"
      >
        <p>Hello From SS</p>
      </div>
    </div>
  );
}
