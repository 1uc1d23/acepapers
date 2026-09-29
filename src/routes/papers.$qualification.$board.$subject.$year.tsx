import { createFileRoute, Outlet } from "@tanstack/react-router";
export const Route = createFileRoute("/papers/$qualification/$board/$subject/$year")({ component: () => <Outlet /> });
