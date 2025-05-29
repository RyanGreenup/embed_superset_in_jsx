# Implementing Superset iFrame with Preset.io

## Introduction

This Document shows how to embed the preset Superset API into a Solid-JS
Application

There is an example in:

/home/ryan/work/gforce/Projects/dashboard/superset-embed-example

## Overview

1.  Create a Read Only DB user and dataseet in superset

2.  Create a Dashboard in Superset

3.  Get an API Access Token, e.g.

    ``` example
    # Your configuration
    EMBEDDED_DASHBOARD_ID='09928922-f850-4d55-a1cf-574b3f28b7d1'
    TEAM_ID='0e350ce5'  # Updated based on the API response
    WORKSPACE_ID='77faae26'

    # API credentials - replace with your actual credentials
    API_TOKEN = "7e59b24a-6329-4673-a68b-c0147b129a9d"
    API_SECRET = "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
    ```

4.  Create an Embed for that Dashboard from the Hamburger Menu

    -   Requires the embedding add-on when using Preset.

    -   This will return

5.  Write a server side function to generate a Guest Account Token

6.  Use Row Level Secuity in the payload as needed

    ``` tsx
    "rls": [{"clause": """supplier_id = 'DAT036'"""}]
    ```

    ``` tsx
    embedded_payload = {
        "user": {
            "username": "guest_user",
            "first_name": "Guest",
            "last_name": "User"
        },
        "resources": [{
            "type": "dashboard",
            "id": EMBEDDED_DASHBOARD_ID
        }],
        # JSX Must track username and bunnings connect login to apply RLS dynamically
        "rls": [{"clause": """supplier_id = 'DAT036'"""}]
    }

    ```

## Walkthrough

## Generating Guest Tokens

1.  Introduction

    This section shows how to create generate guest tokens using the
    API.

2.  Examples of Working with API

    1.  Overview

        These examples show how to request a guest token from the preset
        API for Superset.

    2.  Python

        ``` python
        import json
        import requests

        # Your configuration
        EMBEDDED_DASHBOARD_ID='09928922-f850-4d55-a1cf-574b3f28b7d1'
        TEAM_ID='0e350ce5'  # Updated based on the API response
        WORKSPACE_ID='77faae26'

        # API credentials - replace with your actual credentials
        API_TOKEN = "7e59b24a-6329-4673-a68b-c0147b129a9d"
        API_SECRET = "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"

        """
        Preset Manager API authentication
        Retrieves a jwt token using your API credentials
        """
        auth_payload = {
            "name": API_TOKEN,
            "secret": API_SECRET
        }

        # Make the auth request with proper content-type header
        auth_response = requests.post(
            "https://api.app.preset.io/v1/auth/",
            json=auth_payload  # Use json parameter instead of data
        ).json()

        print("Auth Response:", auth_response)

        # Check if there are any errors in the response
        if "errors" in auth_response:
            print("Error in authentication:", auth_response["errors"])
            exit(1)

        # Access the token (adjust based on actual response structure)
        preset_jwt_token = auth_response.get("payload", {}).get("access_token")

        if not preset_jwt_token:
            print("No access token found in response. Check the response format and your credentials.")
            exit(1)

        print(f"JWT Token obtained successfully: {preset_jwt_token[:10]}...")

        """
        Embedded Guest Token generation
        Generates a guest token to be used by the Embedded SDK
        """
        embedded_payload = {
            "user": {
                "username": "example_username",
                "first_name": "First",
                "last_name": "Last"
            },
            "resources": [{
                "type": "dashboard",
                "id": EMBEDDED_DASHBOARD_ID
            }],
            "rls": []
        }

        # Make the guest token request with proper headers and JSON content
        try:
            # Try various endpoint formats to find the right one
            # The issue might be API versioning or workspace identification

            # Get information about the team to see if we're using the right ID format
            team_info_url = f"https://api.app.preset.io/v1/teams/"
            print(f"Getting team info from: {team_info_url}")

            team_response = requests.get(
                team_info_url,
                headers={"Authorization": f"Bearer {preset_jwt_token}", "Content-Type": "application/json"}
            ).json()

            print("Teams Response:", team_response)

            # Try a different endpoint format (with team_name rather than ID)
            url = f"https://api.app.preset.io/v1/teams/{TEAM_ID}/workspaces/{WORKSPACE_ID}/guest-token/"
            print(f"Trying URL: {url}")

            embedded_response = requests.post(
                url,
                json=embedded_payload,  # Use json parameter instead of data
                headers={"Authorization": f"Bearer {preset_jwt_token}", "Content-Type": "application/json"}
            ).json()

            print("Guest Token Response:", embedded_response)

            # Check for errors
            if "errors" in embedded_response:
                print("Error generating guest token:", embedded_response["errors"])
                exit(1)

            # Get the guest token from the correct response structure
            guest_token = embedded_response.get("payload", {}).get("token")

            if guest_token:
                print(f"Guest token obtained successfully: {guest_token[:10]}...")
                print("\nUse this token in your embedding code.")
                print(f"\nFull token: {guest_token}")

                # Display token expiration info
                print("\nNOTE: This token will expire in 5 minutes. In a production app,")
                print("the Preset SDK will automatically refresh the token by calling your fetchGuestToken function.")
            else:
                print("No guest token found in response. Check the response structure.")

        except Exception as e:
            print(f"Error making guest token request: {e}")
            exit(1)
        ```

    3.  TypeScript

        ``` typescript
        // Server-side TypeScript implementation for getting a Superset guest token

        // Your configuration
        const EMBEDDED_DASHBOARD_ID = '09928922-f850-4d55-a1cf-574b3f28b7d1';
        const TEAM_ID = '0e350ce5';
        const WORKSPACE_ID = '77faae26';

        // API credentials - replace with your actual credentials
        const API_TOKEN = "7e59b24a-6329-4673-a68b-c0147b129a9d";
        const API_SECRET = "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx";

        interface AuthResponse {
          payload?: {
            access_token: string;
          };
          errors?: any[];
        }

        interface GuestTokenResponse {
          payload?: {
            token: string;
          };
          errors?: any[];
        }

        interface TokenResult {
          token?: string;
          error?: string;
          details?: any;
        }

        /**
         * Generate a guest token for Preset dashboard embedding
         */
        export async function getGuestToken(): Promise<TokenResult> {
          try {
            // Step 1: Get the JWT token from Preset API
            const authPayload = {
              name: API_TOKEN,
              secret: API_SECRET
            };

            const authResponse = await fetch("https://api.app.preset.io/v1/auth/", {
              method: "POST",
              headers: {
                "Content-Type": "application/json"
              },
              body: JSON.stringify(authPayload)
            });

            const authData: AuthResponse = await authResponse.json();

            if (authData.errors) {
              return { error: "Authentication failed", details: authData.errors };
            }

            const presetJwtToken = authData.payload?.access_token;

            if (!presetJwtToken) {
              return { error: "No access token found in response" };
            }

            // Step 2: Generate a guest token using the JWT token
            const embeddedPayload = {
              user: {
                username: "guest_user",
                first_name: "Guest",
                last_name: "User"
              },
              resources: [{
                type: "dashboard",
                id: EMBEDDED_DASHBOARD_ID
              }],
              rls: []
            };

            const url = `https://api.app.preset.io/v1/teams/${TEAM_ID}/workspaces/${WORKSPACE_ID}/guest-token/`;

            const embeddedResponse = await fetch(url, {
              method: "POST",
              headers: {
                "Authorization": `Bearer ${presetJwtToken}`,
                "Content-Type": "application/json"
              },
              body: JSON.stringify(embeddedPayload)
            });

            const embeddedData: GuestTokenResponse = await embeddedResponse.json();

            if (embeddedData.errors) {
              return { error: "Failed to generate guest token", details: embeddedData.errors };
            }

            const guestToken = embeddedData.payload?.token;

            if (!guestToken) {
              return { error: "No guest token found in response" };
            }

            return { token: guestToken };

          } catch (e) {
            return { error: e instanceof Error ? e.message : String(e) };
          }
        }

        const token = await getGuestToken();
        console.log(token);
        ```

3.  Implementation with SolidJS

    1.  Introduction

        This section shows how to implement a solid-js project that
        embeds Superset as an iFrame.

    2.  Overview

        1.  Create an API Endpoint to request a Guest Token
            1.  This cannot use a [server-side
                function](https://docs.solidjs.com/solid-start/reference/server/use-server)
                because the function must be passed as a lambda to the
                vanilla JS `@preset-sdk/embedded`{.verbatim} package.
                That lambda must use only JS, i.e.
                [fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch).
                1.  i.e. there\'s no need for
                    [createResource](https://docs.solidjs.com/reference/basic-reactivity/create-resource)
                    and
                    [Suspense](https://docs.solidjs.com/reference/components/suspense).
        2.  Create a component that uses the
            `@preset-sdk/embedded`{.verbatim} package to embed the
            iframe.
            1.  This must use
                [onMount](https://docs.solidjs.com/reference/lifecycle/on-mount)
                to ensure the code runs on client side
            2.  This should use
                [ref](https://docs.solidjs.com/concepts/refs) instead of
                [id](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/id)
                (see also
                [w3schools](https://www.w3schools.com/html/html_id.asp#:~:text=The%20value%20of%20the%20id,followed%20by%20an%20id%20name.))
        3.  Put it together with tailwind
            `class="w-full h-screen flex flex-col"` to fill the space.

    3.  Initialize a Project

        ``` {.bash org-language="sh"}
        npm init solid@latest
        cd $project
        pnpm add '@preset-sdk/embedded'
        ```

    4.  API

        1.  Overview

            Create an API endpoint at
            `src/routes/api/superset.ts`{.verbatim}:

            Test that endpoint with:

            ``` {.bash org-language="sh"}
            curl curl http://localhost:3000/api/superset
            ```

        2.  Code

            ``` typescript
            import { APIEvent } from "@solidjs/start/server";

            // Your configuration
            const EMBEDDED_DASHBOARD_ID = "09928922-f850-4d55-a1cf-574b3f28b7d1";
            const TEAM_ID = "0e350ce5";
            const WORKSPACE_ID = "77faae26";

            // API credentials - replace with your actual credentials
            const API_TOKEN = "7e59b24a-6329-4673-a68b-c0147b129a9d";
            const API_SECRET =
              "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx";

            export async function GET() {
              try {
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

            ```

    5.  Component

        This shows how to create a component to include the iframe.
        First a simple `iframe`{.verbatim} example is shown, using
        PowerBI, then the more in depth Superset example is shown.

        1.  PowerBI

            1.  Route

                Create a route at `src/routes/powerBi.tsx`{.verbatim},
                this can be accessed at <http://localhost:3000/powerbi>:

                ``` tsx
                import PowerBI from "~/components/PowerBI";

                export default function PowerBIPage(props: { src: string }) {
                  return (
                    <div class="w-full h-screen flex flex-col">
                      <div
                        id="power-bi-iframe"
                        class="w-full flex-1 bg-base-100 shadow-lg rounded-xl overflow-hidden"
                      >
                        <PowerBI src="https://app.powerbi.com/reportEmbed?reportId=1f0a47ee-b375-4ff2-8830-d6ea40f1c59f&autoAuth=true&ctid=958396ab-ad68-4597-a191-355dfbbf2144" />
                      </div>
                    </div>
                  );
                }

                ```

            2.  Iframe

                Create the component at
                `src/components/PowerBI.tsx`{.verbatim} that is called
                in the PowerBI Component. In this case this simply
                includes an iframe and the Auth is managed by Microsoft.

                ``` tsx
                export default function PowerBI(props: { src: string }) {
                  return (
                    <iframe
                      title="Qep Reporting (V1.0)"
                      src={props.src}
                      class="w-full h-full"
                    />
                  );
                }
                ```

        2.  SuperSet

            1.  Route

                Create a route at `src/routes/superset.tsx`{.verbatim}
                that calles the Superset component:

                ``` tsx
                import Supersetfrom "~/components/Superset";

                export default function SupersetPage() {
                  return (
                    <div class="h-full flex flex-col">
                      <div class="mb-4">
                        <h1 class="text-3xl font-bold">Superset Dashboard</h1>
                        <p>Interactive data visualizations powered by Apache Superset</p>
                      </div>
                      <div class="flex-grow">
                        <Superset
                          title="Superset Dashboard"
                          dashboardId="09928922-f850-4d55-a1cf-574b3f28b7d1"
                          supersetDomain="https://77faae26.us1a.app.preset.io"
                        />
                      </div>
                    </div>
                  );
                }

                ```

            2.  Iframe

                1.  MWE

                    Write the component for Superset. Use
                    `onMount`{.verbatim} to ensure the package is loaded
                    on the client side. Make sure to install the
                    dependency first with:

                    ``` {.bash org-language="sh"}
                    npm add '@preset-sdk/embedded'
                    ```

                    The following code serves as a MWE
                    (`src/components/Superset.tsx`{.verbatim}):

                    ``` tsx
                    import { onCleanup, onMount } from "solid-js";

                    const fetchGuestToken = async () => {
                      try {
                        const response = await fetch("/api/superset");
                        if (!response.ok) {
                          throw new Error(`API request failed with status ${response.status}`);
                        }

                        const data = await response.json();
                        console.log({ message: "Guest Token Retrieved", data: data });

                        if (!data.success) {
                          throw new Error(data.error || "Failed to retrieve token");
                        }

                        return data.token;
                      } catch (err) {
                        console.error("Error fetching token:", err);
                        throw err;
                      }
                    };

                    export default function Superset(props: {
                      dashboardId: string;
                      title: string;
                      supersetDomain: string;
                    }) {
                      let containerRef!: HTMLDivElement;

                      onMount(async () => {
                        const embedDashboardModule = await import("@preset-sdk/embedded");

                        // Embed the dashboard with custom options to prevent removal
                        const { embedDashboard } = embedDashboardModule;
                        const { unmount } = await embedDashboard({
                          id: props.dashboardId,
                          supersetDomain: props.supersetDomain,
                          mountPoint: containerRef,
                          fetchGuestToken: fetchGuestToken,
                          dashboardUiConfig: {
                            hideTitle: false,
                            hideChartControls: false,
                            filters: { expanded: false },
                          },
                          referrerPolicy: "strict-origin-when-cross-origin",
                          iframeTitle: props.title,
                        });

                        onCleanup(() => {
                          unmount();
                        });
                      });

                      return (
                        <div class="w-full h-screen flex flex-col">
                          <div
                            ref={containerRef}
                            class="w-full flex-1 bg-base-100 shadow-lg rounded-xl overflow-hidden"
                          >
                            <p>Hello From SS</p>
                          </div>
                        </div>
                      );
                    }

                    ```

                2.  Add RLS

                    Row Level Security allows restricing which clients
                    can see what data. The `rls`{.verbatim} field should
                    contain:

                    ``` {.javascript org-language="js"}
                    // JS
                    rls: [{clause: "supplier_id = 'DAT036'"}]
                    ```

                    So, all together the payload would be:

                    ``` {.javascript org-language="js"}
                    embedded_payload = {
                            user: {
                            username: "guest_user",
                            first_name: "Guest",
                            last_name: "User"
                            },
                            resources: [{
                            type: "dashboard",
                            id: EMBEDDED_DASHBOARD_ID
                            }],
                            // JSX Must track username and bunnings connect login to apply RLS dynamically
                            rls: [{"clause": "supplier_id = 'DAT036'"}]
                    }
                    ```
