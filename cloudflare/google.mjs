// Subset of the Google API client used by our existing Next handlers.
// Keep the Worker small and avoid Node HTTP transports at the edge.
class OAuth2 {
  constructor(client_id, client_secret) {
    this.credentials = { client_id, client_secret, grant_type: "refresh_token" };
  }
  setCredentials({ refresh_token }) {
    this.credentials.refresh_token = refresh_token;
  }
  async token() {
    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST", body: new URLSearchParams(this.credentials)
    });
    if (!response.ok) throw Error("Calendar authentication failed.");
    const {access_token} = await response.json();
    if (!access_token) throw Error("Calendar authorization unavailable.");
    return access_token;
  }
}

async function post(auth, url, body) {
  const response = await fetch(url, {
    method: "POST",
    headers: {Authorization: "Bearer " + await auth.token(), "Content-Type":"application/json"},
    body: JSON.stringify(body)
  });
  if (!response.ok) throw Error("Google request failed (" + response.status + ").");
  return {data: await response.json()};
}

const base = "https://www.googleapis.com/calendar/v3/";
export const google = {
  auth: { OAuth2 },
  calendar: ({auth}) => ({
    freebusy: {
      async query({requestBody}) {
        const result = await post(auth, base + "freeBusy", requestBody);
        for (const {id} of requestBody.items) {
          const entry = result.data.calendars?.[id];
          if (!Array.isArray(entry?.busy) || entry.errors?.length) throw Error("Calendar unavailable.");
        }
        return result;
      }
    },
    events: {
      insert({calendarId, conferenceDataVersion, sendUpdates, requestBody}) {
        const query = new URLSearchParams({conferenceDataVersion,sendUpdates});
        return post(auth, base + "calendars/" + encodeURIComponent(calendarId) + "/events?" + query, requestBody);
      }
    }
  }),
  gmail: ({auth}) => ({
    users: {messages: {
      async send({requestBody}) {
        await post(auth, "https://gmail.googleapis.com/gmail/v1/users/me/messages/send", requestBody);
        // The send-only grant cannot modify labels. Skip optional starring.
        return {data: {}};
      }
    }}
  })
};
