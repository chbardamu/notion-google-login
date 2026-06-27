# notion-google-login

To install dependencies (also installs Playwright's Chromium browser):

```bash
bun install
```

This project was created using `bun init` in bun v1.3.11. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.

## Automations

### Notion — Google login

Logs into Notion via Google SSO using browser automation.

**1. Set up credentials**

Copy `.env.local.example` to `.env.local` (or create it) and fill in your Google account credentials:

```
GOOGLE_EMAIL=you@example.com
GOOGLE_EMAIL_PASSWORD=your-password
```

> `.env.local` is gitignored and never committed.

**2. Run**

```bash
bun run notion:login
```

