import { get } from "idb-keyval";

declare const self: ServiceWorkerGlobalScope;

async function handleExperienceEditorConfig(
    request: Request,
): Promise<Response> {
    const enabled = await get("headlessUrlOverrideEnabled");
    const hostname = await get("headlessUrlHostname");

    // Only intercept if feature is enabled and hostname is configured
    if (!enabled || !hostname) {
        return fetch(request);
    }

    const response = await fetch(request);
    const data = await response.json();

    if (data.headless_url) {
        // Simply prepend the configured hostname to existing values
        // This preserves placeholders like {page_route}, query params, etc.
        data.headless_url.preview_url =
            hostname + data.headless_url.preview_url;
        data.headless_url.edit_url = hostname + data.headless_url.edit_url;
        data.headless_url.info_url = hostname + data.headless_url.info_url;
    }

    return new Response(JSON.stringify(data), {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
    });
}

self.addEventListener("fetch", (event) => {
    const url = new URL(event.request.url);

    // Check for experience_editor_configuration endpoint
    if (url.pathname.includes("dw/bm/v1/experience_editor_configuration")) {
        event.respondWith(handleExperienceEditorConfig(event.request));
        return;
    }
});

self.addEventListener("install", (event: ExtendableEvent) => {
    console.log("[SF Next Local Dev] Service Worker installed");
    event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event: ExtendableEvent) => {
    console.log("[SF Next Local Dev] Service Worker activated");
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    event.waitUntil(clients.claim());
});
