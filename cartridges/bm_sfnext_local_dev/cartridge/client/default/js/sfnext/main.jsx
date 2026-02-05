import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { get, set } from "idb-keyval";
import "./styles.css";

function ServiceWorkerStatus({ status, onInstall, onUninstall }) {
    return (
        <div className="slds-card slds-m-bottom_medium">
            <div className="slds-card__header slds-grid">
                <header className="slds-media slds-media_center slds-has-flexi-truncate">
                    <div className="slds-media__body">
                        <h2 className="slds-card__header-title">
                            <span>Service Worker Status</span>
                        </h2>
                    </div>
                </header>
            </div>
            <div className="slds-card__body slds-card__body_inner">
                <div className="slds-m-bottom_small">
                    <span
                        className={`slds-badge ${status === "active" ? "slds-badge_success" : "slds-badge_warning"}`}
                    >
                        {status === "active"
                            ? "Active"
                            : status === "installing"
                              ? "Installing..."
                              : "Not Installed"}
                    </span>
                </div>
                <div className="slds-button-group" role="group">
                    {status !== "active" && (
                        <button
                            className="slds-button slds-button_brand"
                            onClick={onInstall}
                            disabled={status === "installing"}
                        >
                            Install Service Worker
                        </button>
                    )}
                    {status === "active" && (
                        <button
                            className="slds-button slds-button_destructive"
                            onClick={onUninstall}
                        >
                            Uninstall Service Worker
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

function HeadlessUrlConfig({ enabled, hostname, onToggle, onHostnameChange }) {
    return (
        <div className="slds-card">
            <div className="slds-card__header slds-grid">
                <header className="slds-media slds-media_center slds-has-flexi-truncate">
                    <div className="slds-media__body">
                        <h2 className="slds-card__header-title">
                            <span>Headless URL Override</span>
                        </h2>
                    </div>
                </header>
            </div>
            <div className="slds-card__body slds-card__body_inner">
                <p className="slds-text-body_regular slds-m-bottom_medium">
                    Override Page Designer headless URLs to point to your local
                    development server. The hostname will be prepended to the
                    existing URL paths.
                </p>

                <div className="slds-form-element slds-m-bottom_medium">
                    <label
                        className="slds-form-element__label"
                        htmlFor="hostname"
                    >
                        Local Dev Hostname
                    </label>
                    <div className="slds-form-element__control">
                        <input
                            type="text"
                            id="hostname"
                            className="slds-input"
                            placeholder="http://localhost:3000"
                            value={hostname}
                            onChange={(e) => onHostnameChange(e.target.value)}
                        />
                    </div>
                    <div className="slds-form-element__help">
                        Example: http://localhost:3000
                    </div>
                </div>

                <div className="slds-form-element">
                    <div className="slds-form-element__control">
                        <div className="slds-checkbox">
                            <input
                                type="checkbox"
                                id="enabled"
                                checked={enabled}
                                onChange={(e) => onToggle(e.target.checked)}
                            />
                            <label
                                className="slds-checkbox__label"
                                htmlFor="enabled"
                            >
                                <span className="slds-checkbox_faux"></span>
                                <span className="slds-form-element__label">
                                    Enable Headless URL Override
                                </span>
                            </label>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function App() {
    const [swStatus, setSwStatus] = useState("checking");
    const [enabled, setEnabled] = useState(false);
    const [hostname, setHostname] = useState("");

    useEffect(() => {
        checkServiceWorkerStatus();
        loadConfig();
    }, []);

    async function checkServiceWorkerStatus() {
        if (!("serviceWorker" in navigator)) {
            setSwStatus("unsupported");
            return;
        }

        const registration = await navigator.serviceWorker.getRegistration("/");
        if (registration && registration.active) {
            setSwStatus("active");
        } else {
            setSwStatus("not_installed");
        }
    }

    async function loadConfig() {
        const savedEnabled = await get("headlessUrlOverrideEnabled");
        const savedHostname = await get("headlessUrlHostname");
        if (savedEnabled !== undefined) setEnabled(savedEnabled);
        if (savedHostname !== undefined) setHostname(savedHostname);
    }

    async function installServiceWorker() {
        setSwStatus("installing");
        try {
            const registration = await navigator.serviceWorker.register(
                "/on/demandware.store/Sites-Site/default/BMSFNext-ServiceWorker",
                { scope: "/" },
            );
            await registration.update();
            // Wait for the service worker to become active
            if (registration.installing) {
                registration.installing.addEventListener(
                    "statechange",
                    (e) => {
                        if (e.target.state === "activated") {
                            setSwStatus("active");
                        }
                    },
                );
            } else if (registration.active) {
                setSwStatus("active");
            }
        } catch (error) {
            console.error("Failed to install service worker:", error);
            setSwStatus("not_installed");
        }
    }

    async function uninstallServiceWorker() {
        const registration = await navigator.serviceWorker.getRegistration("/");
        if (registration) {
            await registration.unregister();
            setSwStatus("not_installed");
        }
    }

    async function handleToggle(value) {
        setEnabled(value);
        await set("headlessUrlOverrideEnabled", value);
    }

    async function handleHostnameChange(value) {
        setHostname(value);
        await set("headlessUrlHostname", value);
    }

    return (
        <div className="slds-p-around_medium">
            <div className="slds-page-header slds-m-bottom_medium">
                <div className="slds-page-header__row">
                    <div className="slds-page-header__col-title">
                        <div className="slds-media">
                            <div className="slds-media__body">
                                <div className="slds-page-header__name">
                                    <div className="slds-page-header__name-title">
                                        <h1>
                                            <span className="slds-page-header__title slds-truncate">
                                                SF Next Local Dev
                                            </span>
                                        </h1>
                                    </div>
                                </div>
                                <p className="slds-page-header__name-meta">
                                    Page Designer headless URL override for
                                    local development
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <ServiceWorkerStatus
                status={swStatus}
                onInstall={installServiceWorker}
                onUninstall={uninstallServiceWorker}
            />

            <HeadlessUrlConfig
                enabled={enabled}
                hostname={hostname}
                onToggle={handleToggle}
                onHostnameChange={handleHostnameChange}
            />
        </div>
    );
}

const container = document.getElementById("sfnext-react-container");
if (container) {
    const root = createRoot(container);
    root.render(<App />);
}
