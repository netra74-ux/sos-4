import { type RouteConfig, index, prefix, route } from "@react-router/dev/routes";

const devRoutes = import.meta.env.DEV ? prefix("dev", [route("components", "dev/components.tsx")]) : [];

export default [
  index("routes/home.tsx"),
  route("contacts", "routes/contacts.tsx"),
  route("history", "routes/history.tsx"),
  route("settings", "routes/settings.tsx"),
  ...devRoutes,
] satisfies RouteConfig;
