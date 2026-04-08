# MeetingMind

MeetingMind is a Node.js/TypeScript orchestration stack that processes meeting transcripts into structured job outputs and agent workstreams.

## Launch

Production deployment uses the GitHub Actions workflow at `.github/workflows/deploy.yml`.

### Required GitHub Secrets

- `GCP_PROJECT_ID`
- `WIF_PROVIDER`
- `WIF_SERVICE_ACCOUNT`

### Deploy Trigger

- Push to `main` to trigger deploy automatically.
- If workflow dispatch is enabled in your repo settings, it can be triggered manually from Actions.

### Post-deploy Health Validation

From workflow logs, copy the emitted Cloud Run service URL and run:

```bash
curl -sSf "${SERVICE_URL}/health"
```

Expected response includes a JSON `status` key (for example: `{ "status": "ok" }`).

See [docs/launch-runbook.md](docs/launch-runbook.md) for full deploy verification, rollback, and troubleshooting procedures.
