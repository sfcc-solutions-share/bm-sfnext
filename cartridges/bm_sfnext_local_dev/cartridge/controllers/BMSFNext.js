const ISML = require("dw/template/ISML");

/**
 * Renders the SF Next Local Dev SPA page
 */
function Start() {
    // should only be accessible in BM context
    if (!session.userAuthenticated) {
        response.setStatus(403);
        return;
    }

    ISML.renderTemplate("sfnext/index", {});
}

Start.public = true;
module.exports.Start = Start;

/**
 * Serves the service worker JavaScript with proper headers
 */
function ServiceWorker() {
    var URLUtils = require("dw/web/URLUtils");
    const serviceWorkerUrl = URLUtils.staticURL("/js/sfnext/service-worker.js");

    response.addHttpHeader(response.SERVICE_WORKER_ALLOWED, "/");
    response.setContentType("application/javascript");
    response.writer.print(`
const CONFIG = {};
importScripts('${serviceWorkerUrl}');
    `);
}

ServiceWorker.public = true;
module.exports.ServiceWorker = ServiceWorker;
