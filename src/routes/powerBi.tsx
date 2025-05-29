import PowerBI from "~/components/PowerBI";

export default function PowerBIPage(props: { src: string }) {
  return (
    <div class="w-full h-screen flex flex-col">
      <div
        id="power-bi-iframe"
        class="w-full flex-1 bg-base-100 shadow-lg rounded-xl overflow-hidden"
      >
        <PowerBI src="https://app.powerbi.com/reportEmbed?reportId=1f0a47ee-b375-4ff2-8830-d6ea40f1c59f&autoAuth=true&ctid=958396ab-ad68-4597-a191-355dfbbf2144" />
      </div>
    </div>
  );
}
