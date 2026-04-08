# Launch Runbook

This runbook defines production deploy, validation, rollback, and triage steps for MeetingMind on Cloud Run.

## Deploy

1. Confirm required GitHub secrets are set: `GCP_PROJECT_ID`, `WIF_PROVIDER`, `WIF_SERVICE_ACCOUNT`.
2. Merge or push the release commit to `main`.
3. Open GitHub Actions and monitor `Deploy to Cloud Run` workflow.
4. Confirm these deployment flags are present in the job:
   - `--memory=256Mi`
   - `--cpu=1`
   - `--min-instances=0`
   - `--max-instances=1`
   - `--timeout=60`
   - `--port=8080`
5. Capture the `Service deployed to:` URL from workflow logs.

## Smoke Test

1. Call health endpoint:

   ```bash
   curl -sS "${SERVICE_URL}/health"
   ```

2. Verify HTTP 200 and response JSON includes `status`.
3. Exercise a lightweight API request in non-production data context if available.
4. Wait for an idle period, then call `/health` again. Cold start is acceptable, but endpoint must recover and return 200.

## Rollback

1. List recent revisions:

   ```bash
   gcloud run revisions list --service=meetingmind-api --region=us-central1
   ```

2. Route traffic back to last known-good revision:

   ```bash
   gcloud run services update-traffic meetingmind-api \
     --region=us-central1 \
     --to-revisions <REVISION_NAME>=100
   ```

3. Re-run smoke test against service URL.

## Troubleshooting

### Firestore authentication errors

- Symptoms: startup logs indicate credential errors or Firestore permission failures.
- Checks:
  - Verify Workload Identity Federation setup (`WIF_PROVIDER`, `WIF_SERVICE_ACCOUNT`).
  - Confirm service account has Firestore access roles in `GCP_PROJECT_ID`.
  - Validate Cloud Run runtime service account permissions.

### Failed deployment step in GitHub Actions

- Symptoms: workflow fails in auth, docker push, or deploy action.
- Checks:
  - Validate all required secrets are present and not expired.
  - Confirm Artifact Registry permissions for push.
  - Ensure target Cloud Run service name/region are correct.

### `/health` endpoint non-200

- Symptoms: smoke test returns non-200 or timeout.
- Checks:
  - Inspect Cloud Run logs for boot-time exceptions.
  - Confirm container starts with `PORT=8080` and app binds correctly.
  - Validate no blocking startup behavior in supervisor/worker initialization.
