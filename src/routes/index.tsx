import { createFileRoute } from "@tanstack/react-router";
import { Canvas } from "@/components/flow/Canvas";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Influxus · Data Orchestration Canvas" },
      { name: "description", content: "Drag-and-drop, no-code data pipelines for insurance teams." },
      { property: "og:title", content: "Influxus · Data Orchestration Canvas" },
      { property: "og:description", content: "Drag-and-drop, no-code data pipelines for insurance teams." },
    ],
  }),
  component: Index,
});

function Index() {
  return <Canvas />;
}
