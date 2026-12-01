import enApp from "./resources/en/app.json";
import knApp from "./resources/kn/app.json";
import enCommon from "./resources/en/common.json";
import knCommon from "./resources/kn/common.json";
import enDashboard from "./resources/en/dashboard.json";
import knDashboard from "./resources/kn/dashboard.json";

export const localizationResources = {
  en: {
    app: enApp,
    common: enCommon,
    dashboard: enDashboard,
  },
  kn: {
    app: knApp,
    common: knCommon,
    dashboard: knDashboard,
  },
};

export const localizationNamespaces = [
  "app",
  "common",
  "dashboard",
] as const;

export const defaultLocalizationNamespace = "app";
