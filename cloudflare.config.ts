import { defineConfig } from "cf/config";

export default defineConfig({
    worker: {
        name: "arabic-dev",
        compatibilityDate: "2026-07-21",
        assets: {
            notFoundHandling: "404-page",
        },
        observability: {
            enabled: false,
            logs: {
                enabled: false,
                invocationLogs: false,
                persist: false,
            },
            traces: {
                enabled: false,
                persist: false,
            },
        },
        domains: [
            "arabic.dev",
            // Preview traffic only: Worker Previews are served at <preview-name>.contribution.arabic.dev.
            {
                hostname: "contribution.arabic.dev",
                production: false,
                previews: true,
            },
        ],
        previewUrls: true,
    },
});
