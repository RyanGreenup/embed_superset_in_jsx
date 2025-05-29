export default function PowerBI(props: { src: string }) {
  return (
    <iframe
      title="Qep Reporting (V1.0)"
      src={props.src}
      class="w-full h-full"
    />
  );
}
