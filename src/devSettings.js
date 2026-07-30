const params = new URLSearchParams(globalThis.location?.search ?? "");

/** Auto-open Inspector on load when `?inspector=1` is present. */
export const enableInspector = params.get("inspector") === "1";
