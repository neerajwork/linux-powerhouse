import enApp from "./resources/en/app.json";
import knApp from "./resources/kn/app.json";
import enCommon from "./resources/en/common.json";
import knCommon from "./resources/kn/common.json";
import enDashboard from "./resources/en/dashboard.json";
import knDashboard from "./resources/kn/dashboard.json";
import enSystemHealth from "./resources/en/systemHealth.json";
import knSystemHealth from "./resources/kn/systemHealth.json";

export const localizationResources = {
  en: {
    app: enApp,
    common: enCommon,
    dashboard: enDashboard,
    systemHealth: enSystemHealth,
  },
  kn: {
    app: knApp,
    common: knCommon,
    dashboard: knDashboard,
    systemHealth: knSystemHealth,
  },
};

export const localizationNamespaces = [
  "app",
  "common",
  "dashboard",
  "systemHealth",
] as const;

export const defaultLocalizationNamespace = "app";
