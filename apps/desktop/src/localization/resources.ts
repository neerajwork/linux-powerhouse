import enApp from "./resources/en/app.json";
import knApp from "./resources/kn/app.json";
import enCommon from "./resources/en/common.json";
import knCommon from "./resources/kn/common.json";
import enDashboard from "./resources/en/dashboard.json";
import knDashboard from "./resources/kn/dashboard.json";
import enSystemHealth from "./resources/en/systemHealth.json";
import enActions from "./resources/en/actions.json";
import knSystemHealth from "./resources/kn/systemHealth.json";
import knActions from "./resources/kn/actions.json";
import enAlerts from "./resources/en/alerts.json";
import knAlerts from "./resources/kn/alerts.json";

export const localizationResources = {
  en: {
    app: enApp,
    common: enCommon,
    dashboard: enDashboard,
    systemHealth: enSystemHealth,
    actions: enActions,
    alerts: enAlerts,
  },
  kn: {
    app: knApp,
    common: knCommon,
    dashboard: knDashboard,
    systemHealth: knSystemHealth,
    actions: knActions,
    alerts: knAlerts,
  },
};

export const localizationNamespaces = [
  "app",
  "common",
  "dashboard",
  "systemHealth",
  "actions",
  "alerts",
] as const;

export const defaultLocalizationNamespace = "app";
