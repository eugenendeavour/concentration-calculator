# Liquid Concentration Calculator

A compact, dependency-free Progressive Web App for iPhone, Android and desktop. Version 0.3.0. English UI, automatic dark/light mode, local settings, offline support.

## Model

The tank is assumed to be full after topping up. If capacity is V and added volume is A, the inferred initial volume is V − A. The actual initial volume is not measured. For volume percentages with additive volumes and a homogeneous mixture:

- Final concentration = Ci + (A / V) × (Ca − Ci).
- Minimum/maximum: added concentration of 0% / 100%.
- Target mode computes the necessary added concentration, without changing the controls until Apply is pressed.
- If the target T is below the minimum, drain D = V − A − V × T / Ci before adding water; total water = A + D. This replaces the originally planned top-up with pure water. If the target is zero, a full drain is required.
- If the target is above the maximum, increase the top-up volume or change the plan; adding water cannot raise concentration.

The added volume must be strictly below nominal capacity because existing liquid is assumed present. Verify the real liquid level and measured concentration before performing any operation. No liquid-specific chemical compatibility is assumed.

## Local development

```sh
python -m http.server 8080 --bind 127.0.0.1
node test-calculator.cjs
```

Open http://localhost:8080. No npm dependencies. HTML, CSS and JavaScript are separate; formulas live in calculator.js.

## Deployment and iPhone installation

Serve the repository root over HTTPS, e.g. GitHub Pages (Settings → Pages → Deploy from a branch → main / root). GitHub Pages availability for private repositories depends on the account plan. Open the HTTPS URL in Safari, Share → Add to Home Screen → Open as Web App if offered. Open online once and confirm Ready for offline use, then test in airplane mode.

The service worker uses network-first for app assets, with a four-second network timeout and offline fallback. No manual cache version bump is required for ordinary edits. Reopen online after publication. This is not an atomic release cache: an interrupted deployment or partial network failure can temporarily mix asset versions. A fully offline client cannot receive an update until it reconnects.

No analytics, accounts or third-party requests. Settings are stored on the device.

## Tests

`node test-calculator.cjs` exercises the forward model, target calculation, drain/refill, limits, zero cases and invalid input. Real-device installation and offline testing are recommended after deployment.
