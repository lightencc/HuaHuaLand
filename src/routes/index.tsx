import { createFileRoute } from "@tanstack/react-router";
import { GardenApp } from "@/components/garden/GardenApp";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  return <GardenApp />;
}
