import test from "node:test";
import assert from "node:assert/strict";
import i18next from "i18next";

import enApp from "../../src/localization/resources/en/app.json" with { type: "json" };
import knApp from "../../src/localization/resources/kn/app.json" with { type: "json" };
import enCommon from "../../src/localization/resources/en/common.json" with { type: "json" };
import knCommon from "../../src/localization/resources/kn/common.json" with { type: "json" };
import enDashboard from "../../src/localization/resources/en/dashboard.json" with { type: "json" };
import knDashboard from "../../src/localization/resources/kn/dashboard.json" with { type: "json" };
import enSystemHealth from "../../src/localization/resources/en/systemHealth.json" with { type: "json" };
import knSystemHealth from "../../src/localization/resources/kn/systemHealth.json" with { type: "json" };
import enActions from "../../src/localization/resources/en/actions.json" with { type: "json" };
import knActions from "../../src/localization/resources/kn/actions.json" with { type: "json" };
import enAlerts from "../../src/localization/resources/en/alerts.json" with { type: "json" };
import knAlerts from "../../src/localization/resources/kn/alerts.json" with { type: "json" };

const resources = {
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

async function createI18n(lng = "en", customResources = resources) {
  const instance = i18next.createInstance();

  await instance.init({
    resources: customResources,
    lng,
    fallbackLng: "en",
    supportedLngs: ["en", "kn"],
    ns: ["app", "common", "dashboard", "systemHealth", "actions", "alerts"],
    defaultNS: "app",
  });

  return instance;
}

test("i18next resolves English application and common translations", async () => {
  const instance = await createI18n();

  assert.equal(instance.language, "en");
  assert.equal(instance.t("name"), "Linux Powerhouse");
  assert.equal(instance.t("tagline"), "Powerful Linux. Simplified.");
  assert.equal(instance.t("language.label"), "Language");
  assert.equal(instance.t("actions.save", { ns: "common" }), "Save");
});

test("i18next switches from English to Kannada translations", async () => {
  const instance = await createI18n();

  await instance.changeLanguage("kn");

  assert.equal(instance.language, "kn");
  assert.equal(instance.t("tagline"), "ಶಕ್ತಿಯುತ ಲಿನಕ್ಸ್. ಸರಳೀಕೃತ.");
  assert.equal(instance.t("language.label"), "ಭಾಷೆ");
  assert.equal(instance.t("actions.save", { ns: "common" }), "ಉಳಿಸಿ");
  assert.equal(instance.t("status.loading", { ns: "common" }), "ಲೋಡ್ ಆಗುತ್ತಿದೆ");
});

test("i18next falls back to English when a Kannada application translation is missing", async () => {
  const fallbackResources = {
    ...resources,
    kn: {
      ...resources.kn,
      app: {
        name: "Linux Powerhouse",
      },
    },
  };

  const instance = await createI18n("kn", fallbackResources);

  assert.equal(instance.language, "kn");
  assert.equal(instance.t("tagline"), "Powerful Linux. Simplified.");
});

test("i18next falls back to English for missing common namespace translations", async () => {
  const fallbackResources = {
    ...resources,
    kn: {
      ...resources.kn,
      common: {
        actions: {
          save: "ಉಳಿಸಿ",
        },
      },
    },
  };

  const instance = await createI18n("kn", fallbackResources);

  assert.equal(instance.t("status.loading", { ns: "common" }), "Loading");
});

test("i18next switches from Kannada back to English", async () => {
  const instance = await createI18n("kn");

  assert.equal(instance.t("tagline"), "ಶಕ್ತಿಯುತ ಲಿನಕ್ಸ್. ಸರಳೀಕೃತ.");

  await instance.changeLanguage("en");

  assert.equal(instance.language, "en");
  assert.equal(instance.t("tagline"), "Powerful Linux. Simplified.");
  assert.equal(instance.t("actions.save", { ns: "common" }), "Save");
});

test("i18next falls back to English for an unsupported language", async () => {
  const instance = await createI18n("fr");

  assert.equal(instance.resolvedLanguage, "en");
  assert.equal(instance.t("tagline"), "Powerful Linux. Simplified.");
  assert.equal(instance.t("actions.save", { ns: "common" }), "Save");
});


test("i18next resolves English dashboard translations and interpolation", async () => {
  const instance = await createI18n();

  assert.equal(instance.t("operatingSystem", { ns: "dashboard" }), "Operating System");
  assert.equal(instance.t("availableOf", {
    ns: "dashboard",
    total: "16 GB",
  }), "available of 16 GB");
  assert.equal(instance.t("logicalCpuCores", {
    ns: "dashboard",
    count: 4,
  }), "4 logical CPU cores");
});

test("i18next resolves Kannada dashboard translations and interpolation", async () => {
  const instance = await createI18n("kn");

  assert.equal(instance.t("operatingSystem", { ns: "dashboard" }), "ಆಪರೇಟಿಂಗ್ ಸಿಸ್ಟಮ್");
  assert.equal(instance.t("availableOf", {
    ns: "dashboard",
    total: "16 GB",
  }), "ಒಟ್ಟು 16 GB ರಲ್ಲಿ ಲಭ್ಯ");
});

test("i18next switches dashboard translations between English and Kannada", async () => {
  const instance = await createI18n();

  assert.equal(instance.t("kernel", { ns: "dashboard" }), "Kernel");

  await instance.changeLanguage("kn");

  assert.equal(instance.t("kernel", { ns: "dashboard" }), "ಕರ್ನಲ್");

  await instance.changeLanguage("en");

  assert.equal(instance.t("kernel", { ns: "dashboard" }), "Kernel");
});

test("i18next falls back to English for missing Kannada dashboard translations", async () => {
  const fallbackResources = {
    ...resources,
    kn: {
      ...resources.kn,
      dashboard: {
        operatingSystem: "ಆಪರೇಟಿಂಗ್ ಸಿಸ್ಟಮ್",
      },
    },
  };

  const instance = await createI18n("kn", fallbackResources);

  assert.equal(instance.t("kernel", { ns: "dashboard" }), "Kernel");
});


test("i18next resolves English System Health translations and interpolation", async () => {
  const instance = await createI18n();

  assert.equal(instance.t("title", { ns: "systemHealth" }), "System Health");
  assert.equal(instance.t("status.healthy", { ns: "systemHealth" }), "Healthy");
  assert.equal(
    instance.t("summary.signalsRequiringAttention", {
      ns: "systemHealth",
      count: 3,
    }),
    "3 signal(s) requiring attention",
  );
  assert.equal(
    instance.t("feedback.loadError", {
      ns: "systemHealth",
      error: "Permission denied",
    }),
    "Unable to load system health: Permission denied",
  );
});

test("i18next resolves Kannada System Health translations and interpolation", async () => {
  const instance = await createI18n("kn");

  assert.equal(instance.t("title", { ns: "systemHealth" }), "ಸಿಸ್ಟಮ್ ಆರೋಗ್ಯ");
  assert.equal(
    instance.t("status.healthy", { ns: "systemHealth" }),
    "ಆರೋಗ್ಯಕರ",
  );
  assert.ok(
    instance.t("summary.signalsRequiringAttention", {
      ns: "systemHealth",
      count: 3,
    }).includes("3"),
  );
  assert.ok(
    instance.t("feedback.loadError", {
      ns: "systemHealth",
      error: "Permission denied",
    }).includes("Permission denied"),
  );
});

test("i18next switches System Health translations between English and Kannada", async () => {
  const instance = await createI18n();

  assert.equal(instance.t("subsystems.storage", { ns: "systemHealth" }), "Storage");

  await instance.changeLanguage("kn");

  assert.equal(
    instance.t("subsystems.storage", { ns: "systemHealth" }),
    "ಸಂಗ್ರಹಣೆ",
  );

  await instance.changeLanguage("en");

  assert.equal(instance.t("subsystems.storage", { ns: "systemHealth" }), "Storage");
});

test("i18next falls back to English for missing Kannada System Health translations", async () => {
  const fallbackResources = {
    ...resources,
    kn: {
      ...resources.kn,
      systemHealth: {
        title: "ಸಿಸ್ಟಮ್ ಆರೋಗ್ಯ",
      },
    },
  };

  const instance = await createI18n("kn", fallbackResources);

  assert.equal(
    instance.t("status.healthy", { ns: "systemHealth" }),
    "Healthy",
  );
});


test("i18next resolves English Health Action Workspace translations and interpolation", async () => {
  const instance = await createI18n();

  assert.equal(
    instance.t("workspace.title", { ns: "actions" }),
    "Understand first. Act safely.",
  );
  assert.equal(
    instance.t("subsystems.storage", { ns: "actions" }),
    "Storage",
  );
  assert.equal(
    instance.t("healthStatus.healthy", { ns: "actions" }),
    "Healthy",
  );

  const review = instance.t("preview.needsReview", {
    ns: "actions",
    subsystem: "Storage",
  });

  assert.equal(review, "Storage needs review");

  const error = instance.t("errors.workflow", {
    ns: "actions",
    error: "Permission denied",
  });

  assert.ok(error.includes("Permission denied"));
  assert.ok(!error.includes("{{error}}"));
});

test("i18next resolves Kannada Health Action Workspace translations and interpolation", async () => {
  const instance = await createI18n("kn");

  assert.equal(
    instance.t("subsystems.storage", { ns: "actions" }),
    "ಸಂಗ್ರಹಣೆ",
  );
  assert.equal(
    instance.t("healthStatus.healthy", { ns: "actions" }),
    "ಆರೋಗ್ಯಕರ",
  );

  const review = instance.t("preview.needsReview", {
    ns: "actions",
    subsystem: "ಸಂಗ್ರಹಣೆ",
  });

  assert.ok(review.includes("ಸಂಗ್ರಹಣೆ"));
  assert.ok(!review.includes("{{subsystem}}"));

  const error = instance.t("errors.workflow", {
    ns: "actions",
    error: "Permission denied",
  });

  assert.ok(error.includes("Permission denied"));
  assert.ok(!error.includes("{{error}}"));
});

test("i18next switches Health Action Workspace translations between English and Kannada", async () => {
  const instance = await createI18n();

  assert.equal(
    instance.t("healthStatus.healthy", { ns: "actions" }),
    "Healthy",
  );

  await instance.changeLanguage("kn");

  assert.equal(
    instance.t("healthStatus.healthy", { ns: "actions" }),
    "ಆರೋಗ್ಯಕರ",
  );

  await instance.changeLanguage("en");

  assert.equal(
    instance.t("healthStatus.healthy", { ns: "actions" }),
    "Healthy",
  );
});

test("i18next falls back to English for missing Kannada Health Action Workspace translations", async () => {
  const fallbackResources = {
    ...resources,
    kn: {
      ...resources.kn,
      actions: {
        workspace: {
          title: "ಆರೋಗ್ಯ ಕಾರ್ಯಕ್ಷೇತ್ರ",
        },
      },
    },
  };

  const instance = await createI18n("kn", fallbackResources);

  assert.equal(
    instance.t("healthStatus.healthy", { ns: "actions" }),
    "Healthy",
  );
});


test("i18next resolves English Health Action labels and statuses", async () => {
  const instance = await createI18n();

  assert.equal(
    instance.t("actionLabels.refresh_health", { ns: "actions" }),
    "Refresh health snapshot",
  );
  assert.equal(
    instance.t("actionLabels.storage_diagnostic", { ns: "actions" }),
    "Run storage diagnostic",
  );
  assert.equal(
    instance.t("actionLabels.process_diagnostic", { ns: "actions" }),
    "Run process diagnostic",
  );
  assert.equal(
    instance.t("actionLabels.network_diagnostic", { ns: "actions" }),
    "Run network diagnostic",
  );
  assert.equal(
    instance.t("actionLabels.service_diagnostic", { ns: "actions" }),
    "Run service diagnostic",
  );
  assert.equal(instance.t("privileges.none", { ns: "actions" }), "None");

  assert.equal(instance.t("statuses.action.completed", { ns: "actions" }), "Completed");
  assert.equal(instance.t("statuses.action.success", { ns: "actions" }), "Successful");
  assert.equal(instance.t("statuses.action.failed", { ns: "actions" }), "Failed");

  assert.equal(instance.t("statuses.verification.verified", { ns: "actions" }), "Verified");
  assert.equal(instance.t("statuses.verification.failed", { ns: "actions" }), "Failed");
  assert.equal(instance.t("statuses.verification.pending", { ns: "actions" }), "Pending");
  assert.equal(instance.t("statuses.verification.legacy", { ns: "actions" }), "Legacy");
});

test("i18next resolves Kannada Health Action labels and statuses", async () => {
  const instance = await createI18n("kn");

  assert.equal(
    instance.t("actionLabels.refresh_health", { ns: "actions" }),
    "ಆರೋಗ್ಯ ಸ್ಥಿತಿಯನ್ನು ನವೀಕರಿಸಿ",
  );
  assert.equal(
    instance.t("actionLabels.storage_diagnostic", { ns: "actions" }),
    "ಸಂಗ್ರಹಣೆ ತಪಾಸಣೆ ನಡೆಸಿ",
  );
  assert.equal(
    instance.t("actionLabels.process_diagnostic", { ns: "actions" }),
    "ಪ್ರಕ್ರಿಯೆ ತಪಾಸಣೆ ನಡೆಸಿ",
  );
  assert.equal(
    instance.t("actionLabels.network_diagnostic", { ns: "actions" }),
    "ನೆಟ್‌ವರ್ಕ್ ತಪಾಸಣೆ ನಡೆಸಿ",
  );
  assert.equal(
    instance.t("actionLabels.service_diagnostic", { ns: "actions" }),
    "ಸೇವೆಗಳ ತಪಾಸಣೆ ನಡೆಸಿ",
  );
  assert.equal(instance.t("privileges.none", { ns: "actions" }), "ಯಾವುದೂ ಇಲ್ಲ");

  assert.equal(instance.t("statuses.action.completed", { ns: "actions" }), "ಪೂರ್ಣಗೊಂಡಿದೆ");
  assert.equal(instance.t("statuses.action.success", { ns: "actions" }), "ಯಶಸ್ವಿಯಾಗಿದೆ");
  assert.equal(instance.t("statuses.action.failed", { ns: "actions" }), "ವಿಫಲವಾಗಿದೆ");

  assert.equal(instance.t("statuses.verification.verified", { ns: "actions" }), "ಪರಿಶೀಲಿಸಲಾಗಿದೆ");
  assert.equal(instance.t("statuses.verification.failed", { ns: "actions" }), "ವಿಫಲವಾಗಿದೆ");
  assert.equal(instance.t("statuses.verification.pending", { ns: "actions" }), "ಬಾಕಿ ಇದೆ");
  assert.equal(instance.t("statuses.verification.legacy", { ns: "actions" }), "ಹಳೆಯ ದಾಖಲೆ");
});


test("i18next resolves English Alert Controls translations and interpolation", async () => {
  const instance = await createI18n();

  assert.equal(
    instance.t("header.title", { ns: "alerts" }),
    "Routine warning controls",
  );
  assert.equal(
    instance.t("preferences.snoozedUntil", {
      ns: "alerts",
      date: "9 Dec 2026",
    }),
    "Snoozed until 9 Dec 2026",
  );
  assert.equal(
    instance.t("actions.snooze", {
      ns: "alerts",
      days: 14,
    }),
    "Snooze for 14 days",
  );
});

test("i18next resolves Kannada Alert Controls translations and interpolation", async () => {
  const instance = await createI18n("kn");

  assert.equal(
    instance.t("header.title", { ns: "alerts" }),
    "ಸಾಮಾನ್ಯ ಎಚ್ಚರಿಕೆ ನಿಯಂತ್ರಣಗಳು",
  );
  assert.equal(
    instance.t("preferences.snoozedUntil", {
      ns: "alerts",
      date: "9 Dec 2026",
    }),
    "9 Dec 2026 ರವರೆಗೆ ಮುಂದೂಡಲಾಗಿದೆ",
  );
  assert.equal(
    instance.t("actions.snooze", {
      ns: "alerts",
      days: 14,
    }),
    "14 ದಿನಗಳವರೆಗೆ ಮುಂದೂಡಿ",
  );
});

test("i18next switches Alert Controls translations between English and Kannada", async () => {
  const instance = await createI18n();

  assert.equal(
    instance.t("preferences.active", { ns: "alerts" }),
    "Active",
  );

  await instance.changeLanguage("kn");

  assert.equal(
    instance.t("preferences.active", { ns: "alerts" }),
    "ಸಕ್ರಿಯ",
  );

  await instance.changeLanguage("en");

  assert.equal(
    instance.t("preferences.active", { ns: "alerts" }),
    "Active",
  );
});

test("i18next falls back to English for missing Kannada Alert Controls translations", async () => {
  const fallbackResources = {
    ...resources,
    kn: {
      ...resources.kn,
      alerts: {
        header: {
          title: "ಸಾಮಾನ್ಯ ಎಚ್ಚರಿಕೆ ನಿಯಂತ್ರಣಗಳು",
        },
      },
    },
  };

  const instance = await createI18n("kn", fallbackResources);

  assert.equal(
    instance.t("actions.restore", { ns: "alerts" }),
    "Restore",
  );
});
