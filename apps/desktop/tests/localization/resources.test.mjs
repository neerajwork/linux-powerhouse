import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const resourcePath = (path) =>
  fileURLToPath(
    new URL(`../../src/localization/resources/${path}`, import.meta.url),
  );

async function loadResource(path) {
  return JSON.parse(await readFile(resourcePath(path), "utf8"));
}

test("English application resources provide application name and tagline", async () => {
  const app = await loadResource("en/app.json");

  assert.equal(app.name, "Linux Powerhouse");
  assert.equal(app.tagline, "Powerful Linux. Simplified.");
});

test("Kannada application resources provide application name and tagline", async () => {
  const app = await loadResource("kn/app.json");

  assert.equal(app.name, "Linux Powerhouse");
  assert.equal(app.tagline, "ಶಕ್ತಿಯುತ ಲಿನಕ್ಸ್. ಸರಳೀಕೃತ.");
});

test("English common resources contain shared actions and statuses", async () => {
  const common = await loadResource("en/common.json");

  assert.equal(common.actions.cancel, "Cancel");
  assert.equal(common.actions.close, "Close");
  assert.equal(common.actions.save, "Save");
  assert.equal(common.status.loading, "Loading");
  assert.equal(common.status.unknown, "Unknown");
});

test("Kannada common resources contain shared actions and statuses", async () => {
  const common = await loadResource("kn/common.json");

  assert.equal(common.actions.cancel, "ರದ್ದುಮಾಡಿ");
  assert.equal(common.actions.close, "ಮುಚ್ಚಿ");
  assert.equal(common.actions.save, "ಉಳಿಸಿ");
  assert.equal(common.status.loading, "ಲೋಡ್ ಆಗುತ್ತಿದೆ");
  assert.equal(common.status.unknown, "ತಿಳಿದಿಲ್ಲ");
});

test("English application resources provide complete shell translations", async () => {
  const app = await loadResource("en/app.json");

  assert.equal(app.navigation.dashboard, "Dashboard");
  assert.equal(app.navigation.systemHealth, "System Health");
  assert.equal(app.navigation.healthWorkspace, "Health Workspace");
  assert.equal(app.navigation.actionAudit, "Action Audit");
  assert.equal(app.navigation.services, "Services");
  assert.equal(app.navigation.security, "Security");
  assert.equal(app.navigation.aiAssistant, "AI Assistant");

  assert.equal(app.sections.dashboard.title, "Your Linux system, at a glance.");
  assert.equal(app.sections.monitoring.title, "Monitoring");
  assert.equal(app.sections.alertHistory.title, "Alert History");

  assert.equal(app.actions.refresh, "Refresh");
  assert.equal(app.actions.refreshing, "Refreshing…");
  assert.equal(
    app.errors.readSystemData,
    "Unable to read system data: {{error}}",
  );
});

test("Kannada application resources provide complete shell translations", async () => {
  const app = await loadResource("kn/app.json");

  assert.equal(app.navigation.dashboard, "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್");
  assert.equal(app.navigation.systemHealth, "ಸಿಸ್ಟಮ್ ಆರೋಗ್ಯ");
  assert.equal(app.navigation.healthWorkspace, "ಆರೋಗ್ಯ ಕಾರ್ಯಕ್ಷೇತ್ರ");
  assert.equal(app.navigation.actionAudit, "ಕ್ರಿಯಾ ಲೆಕ್ಕಪರಿಶೋಧನೆ");
  assert.equal(app.navigation.services, "ಸೇವೆಗಳು");
  assert.equal(app.navigation.security, "ಭದ್ರತೆ");
  assert.equal(app.navigation.aiAssistant, "AI ಸಹಾಯಕ");

  assert.equal(app.sections.dashboard.title, "ನಿಮ್ಮ Linux ವ್ಯವಸ್ಥೆ — ಒಂದು ನೋಟದಲ್ಲಿ.");
  assert.equal(app.sections.monitoring.title, "ಮೇಲ್ವಿಚಾರಣೆ");
  assert.equal(app.sections.alertHistory.title, "ಎಚ್ಚರಿಕೆ ಇತಿಹಾಸ");

  assert.equal(app.actions.refresh, "ನವೀಕರಿಸಿ");
  assert.equal(app.actions.refreshing, "ನವೀಕರಿಸಲಾಗುತ್ತಿದೆ…");
  assert.ok(app.errors.readSystemData.includes("{{error}}"));
});

test("English dashboard resources provide all dashboard translations", async () => {
  const dashboard = await loadResource("en/dashboard.json");

  assert.equal(dashboard.operatingSystem, "Operating System");
  assert.equal(dashboard.versionUnavailable, "Version unavailable");
  assert.equal(dashboard.kernel, "Kernel");
  assert.equal(dashboard.memory, "Memory");
  assert.ok(!dashboard.availableOf.includes("{{available}}"));
  assert.ok(dashboard.availableOf.includes("{{total}}"));
  assert.equal(dashboard.uptime, "Uptime");
  assert.ok(dashboard.logicalCpuCores_one);
  assert.ok(dashboard.logicalCpuCores_other);
  assert.equal(dashboard.storage, "Storage");
  assert.ok(dashboard.filesystems_one);
  assert.ok(dashboard.filesystems_other);
  assert.ok(dashboard.criticallyFull.includes("{{count}}"));
  assert.ok(dashboard.aboveThreshold.includes("{{count}}"));
  assert.equal(dashboard.network, "Network");
  assert.ok(dashboard.active.includes("{{count}}"));
  assert.ok(dashboard.interfacesDetected.includes("{{count}}"));
  assert.equal(dashboard.processes, "Processes");
  assert.ok(dashboard.topProcesses_one);
  assert.ok(dashboard.topProcesses_other);
  assert.ok(dashboard.processesDescription);
});

test("Kannada dashboard resources provide all dashboard translations", async () => {
  const dashboard = await loadResource("kn/dashboard.json");

  assert.equal(dashboard.operatingSystem, "ಆಪರೇಟಿಂಗ್ ಸಿಸ್ಟಮ್");
  assert.equal(dashboard.versionUnavailable, "ಆವೃತ್ತಿ ಲಭ್ಯವಿಲ್ಲ");
  assert.equal(dashboard.kernel, "ಕರ್ನಲ್");
  assert.equal(dashboard.memory, "ಮೆಮೊರಿ");
  assert.ok(!dashboard.availableOf.includes("{{available}}"));
  assert.ok(dashboard.availableOf.includes("{{total}}"));
  assert.equal(dashboard.uptime, "ಕಾರ್ಯನಿರ್ವಹಿಸಿದ ಅವಧಿ");
  assert.ok(dashboard.logicalCpuCores_one);
  assert.ok(dashboard.logicalCpuCores_other);
  assert.equal(dashboard.storage, "ಸಂಗ್ರಹಣೆ");
  assert.ok(dashboard.filesystems_one);
  assert.ok(dashboard.filesystems_other);
  assert.ok(dashboard.criticallyFull.includes("{{count}}"));
  assert.ok(dashboard.aboveThreshold.includes("{{count}}"));
  assert.equal(dashboard.network, "ನೆಟ್‌ವರ್ಕ್");
  assert.ok(dashboard.active.includes("{{count}}"));
  assert.ok(dashboard.interfacesDetected.includes("{{count}}"));
  assert.equal(dashboard.processes, "ಪ್ರಕ್ರಿಯೆಗಳು");
  assert.ok(dashboard.topProcesses_one);
  assert.ok(dashboard.topProcesses_other);
  assert.ok(dashboard.processesDescription);
});

function collectResourceEntries(value, prefix = "") {
  return Object.entries(value).flatMap(([key, child]) => {
    const path = prefix ? `${prefix}.${key}` : key;

    if (typeof child === "string") {
      const placeholders = [...child.matchAll(/\{\{([^}]+)\}\}/g)]
        .map((match) => match[1])
        .sort();

      return [[path, placeholders]];
    }

    return collectResourceEntries(child, path);
  });
}

test("English and Kannada System Health resources have matching keys and placeholders", async () => {
  const english = await loadResource("en/systemHealth.json");
  const kannada = await loadResource("kn/systemHealth.json");

  assert.deepEqual(
    collectResourceEntries(kannada).map(([key]) => key),
    collectResourceEntries(english).map(([key]) => key),
  );

  assert.deepEqual(
    collectResourceEntries(kannada),
    collectResourceEntries(english),
  );
});

test("English System Health resources provide the core overview translations", async () => {
  const systemHealth = await loadResource("en/systemHealth.json");

  assert.equal(systemHealth.title, "System Health");
  assert.equal(systemHealth.status.healthy, "Healthy");
  assert.equal(systemHealth.status.attention, "Attention");
  assert.equal(systemHealth.status.degraded, "Degraded");
  assert.equal(systemHealth.subsystems.storage, "Storage");
  assert.equal(systemHealth.subsystems.processes, "Processes");
  assert.equal(systemHealth.subsystems.network, "Network");
  assert.equal(systemHealth.subsystems.services, "Services");
  assert.ok(systemHealth.summary.signalsRequiringAttention.includes("{{count}}"));
  assert.ok(systemHealth.feedback.loadError.includes("{{error}}"));
});

test("Kannada System Health resources provide the core overview translations", async () => {
  const systemHealth = await loadResource("kn/systemHealth.json");

  assert.equal(systemHealth.title, "ಸಿಸ್ಟಮ್ ಆರೋಗ್ಯ");
  assert.equal(systemHealth.status.healthy, "ಆರೋಗ್ಯಕರ");
  assert.equal(systemHealth.status.attention, "ಗಮನ ಅಗತ್ಯ");
  assert.equal(systemHealth.subsystems.storage, "ಸಂಗ್ರಹಣೆ");
  assert.equal(systemHealth.subsystems.processes, "ಪ್ರಕ್ರಿಯೆಗಳು");
  assert.equal(systemHealth.subsystems.network, "ನೆಟ್‌ವರ್ಕ್");
  assert.equal(systemHealth.subsystems.services, "ಸೇವೆಗಳು");
  assert.ok(systemHealth.summary.signalsRequiringAttention.includes("{{count}}"));
  assert.ok(systemHealth.feedback.loadError.includes("{{error}}"));
});
