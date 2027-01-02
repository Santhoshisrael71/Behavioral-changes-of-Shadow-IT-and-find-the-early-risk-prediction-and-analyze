# Contributing

Thank you for your interest in contributing to the **Shadow IT Behavioral Drift & Early Risk Prediction Engine**.

## Development Setup

1. Fork this repository and clone your fork locally.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` if you want to enable optional server-side narrative enrichment. Never commit `.env` or secret keys.
4. Start the local development server on port 3000:
   ```bash
   npm run dev
   ```

## Pull Request Guidelines

- Create a focused feature branch (`feat/your-feature` or `fix/your-fix`).
- Keep TypeScript types strict and verify both checks pass before opening a PR:
  ```bash
  npm run lint
  npm run build
  ```
- Do not include real enterprise logs, credentials, or personal secrets in commits or test fixtures.
- Update `README.md` or `docs/` if your change affects architecture, formulas, or deployment steps.

## Reporting Bugs & Ideas

Open a GitHub Issue with clear reproduction steps, expected vs. actual behavior, and environment details (browser, Node.js version, or Android Studio version).
