import { get } from "idb-keyval";

declare const self: ServiceWorkerGlobalScope;

function rewriteUrl(url: string, hostname: string): string {
    if (/^https?:\/\//.test(url)) {
        return url.replace(/^https?:\/\/[^/?#{}]+/, hostname);
    }
    return hostname + url;
}

async function handleExperienceEditorConfig(
    request: Request,
): Promise<Response> {
    const enabled = await get("headlessUrlOverrideEnabled");
    const hostname = await get("headlessUrlHostname");

    if (!enabled || !hostname) {
        console.log("[SF Next Local Dev] URL override disabled or no hostname configured, passing through");
        return fetch(request);
    }

    console.log("[SF Next Local Dev] Intercepting experience_editor_configuration request");

    const response = await fetch(request);
    const data = await response.json();

    if (data.headless_url) {
        console.log("[SF Next Local Dev] Original URLs:", JSON.stringify(data.headless_url, null, 2));
        data.headless_url.preview_url = rewriteUrl(data.headless_url.preview_url, hostname);
        data.headless_url.edit_url = rewriteUrl(data.headless_url.edit_url, hostname);
        data.headless_url.info_url = rewriteUrl(data.headless_url.info_url, hostname);
        console.log("[SF Next Local Dev] Rewritten URLs:", JSON.stringify(data.headless_url, null, 2));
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
