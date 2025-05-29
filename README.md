# Embed Superset (Preset.io) in Solid-JS

This project was created with the [Solid CLI](https://github.com/solidjs-community/solid-cli)

## Environment Setup

This project uses environment variables for Superset API configuration. Follow these steps to set up your environment:

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Update the `.env` file with your Superset credentials:
   ```
   EMBEDDED_DASHBOARD_ID=your-dashboard-id
   TEAM_ID=your-team-id
   WORKSPACE_ID=your-workspace-id
   API_TOKEN=your-api-token
   API_SECRET=your-api-secret
   ```

These environment variables will be used to authenticate with the Superset API and generate guest tokens for dashboard embedding.

## Notes

The `TEAM_ID` was a different value than the `team_id` reported by the Preset.io UI. The API error message should report the correct value. I didn't figure out why this is the case.
