import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/tips")({
  component: () => <Navigate to="/pesticides" search={{ product: "", q: "" }} replace />,
});
