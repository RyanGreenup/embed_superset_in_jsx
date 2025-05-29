import { APIEvent } from "@solidjs/start/server";
import "dotenv/config";

// Your configuration from environment variables
const EMBEDDED_DASHBOARD_ID = process.env.EMBEDDED_DASHBOARD_ID || "";
const TEAM_ID = process.env.TEAM_ID || "";
const WORKSPACE_ID = process.env.WORKSPACE_ID || "";

// API credentials from environment variables
const API_TOKEN = process.env.API_TOKEN || "";
const API_SECRET = process.env.API_SECRET || "";

// Validate that all required environment variables are present
function validateEnvironmentVariables() {
  const requiredVars = [
    { name: "EMBEDDED_DASHBOARD_ID", value: EMBEDDED_DASHBOARD_ID },
    { name: "TEAM_ID", value: TEAM_ID },
    { name: "WORKSPACE_ID", value: WORKSPACE_ID },
    { name: "API_TOKEN", value: API_TOKEN },
    { name: "API_SECRET", value: API_SECRET },
  ];

  const missingVars = requiredVars
    .filter(({ value }) => !value)
    .map(({ name }) => name);

  if (missingVars.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingVars.join(", ")}`
    );
  }
}

export async function GET() {
  try {
    // Validate environment variables first
    validateEnvironmentVariables();
    // Step 1: Get the JWT token from Preset API
    const authResponse = await fetch("https://api.app.preset.io/v1/auth/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: API_TOKEN,
        secret: API_SECRET,
      }),
    });

    const authData = await authResponse.json();
    const presetJwtToken = authData.payload?.access_token;

    if (!presetJwtToken) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Authentication failed",
        }),
        { status: 500, headers: { "Content-Type": "application/json" } },
      );
    }

    // Step 2: Generate a guest token using the JWT token
    const embeddedResponse = await fetch(
      `https://api.app.preset.io/v1/teams/${TEAM_ID}/workspaces/${WORKSPACE_ID}/guest-token/`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${presetJwtToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user: {
            username: "guest_user",
            first_name: "Guest",
            last_name: "User",
          },
          resources: [
            {
              type: "dashboard",
              id: EMBEDDED_DASHBOARD_ID,
            },
          ],
          rls: [],
        }),
      },
    );

    const embeddedData = await embeddedResponse.json();
    const guestToken = embeddedData.payload?.token;

    if (!guestToken) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Failed to generate guest token",
        }),
        { status: 500, headers: { "Content-Type": "application/json" } },
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        token: guestToken,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : String(error),
      }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
}
