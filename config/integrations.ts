const PROFILE_GORILLA_APP = "https://app.profilegorilla.com";

/** A profile's page in the ProfileGorilla app. */
export const profileGorillaUrl = (profileId: string) =>
  `${PROFILE_GORILLA_APP}/#/profile/${encodeURIComponent(profileId)}/?tab=information`;
