# Security Policy

## Supported Scope

Security reports apply to the latest `main` branch of the Shadow IT Behavioral Drift & Early Risk Prediction Engine (web dashboard, Express API server, PWA configuration, Desktop Electron wrapper, and Android Studio shell).

## Reporting a Vulnerability

Please **do not** disclose potential vulnerabilities in public issues. Instead, report them privately to the project maintainers:

- **Santhosh P:** `santhoshisrael71@gmail.com`
- **Meganathan R:** `meganathanr17102006@gmail.com`
- **Nijanth K:** `nijanth75@gmail.com`

Include a concise description, affected component/file, reproduction steps, and suggested remediation if available.

## Security Practices

- API keys and secrets must remain strictly in server-side environment variables (`.env`) and never be exposed in client bundles.
- Flow telemetry analysis operates strictly on privacy-preserving metadata (entropy, byte ratios, ports, timing, reputation) without decrypting user payloads.
