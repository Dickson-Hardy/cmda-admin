import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { setTokens, clearTokens } from "~/redux/features/auth/tokenSlice";
import { logout } from "~/redux/features/auth/authSlice";
import { refreshSession } from "~/utilities/refreshSession";
import { API_BASE_URL } from "~/utilities/apiBaseUrl";

const baseUrl = API_BASE_URL;

if (import.meta.env.DEV) {
  console.log("API Base URL:", baseUrl);
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl,
  credentials: "include",
  prepareHeaders: (headers, { getState }) => {
    const token = getState().token.accessToken;
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return headers;
  },
});

const baseQueryWithRefresh = async (args, apiContext, extraOptions) => {
  let result = await rawBaseQuery(args, apiContext, extraOptions);
  const requestUrl = typeof args === "string" ? args : args?.url;
  if (result.error?.status === 401 && requestUrl !== "/auth/refresh-token" && requestUrl !== "/admin/login") {
    const refreshedTokens = await refreshSession(baseUrl);
    if (refreshedTokens) {
      apiContext.dispatch(setTokens(refreshedTokens));
      result = await rawBaseQuery(args, apiContext, extraOptions);
    } else {
      apiContext.dispatch(clearTokens());
      apiContext.dispatch(logout());
    }
  }
  return { ...result, meta: { ...result.meta, handlesError: Boolean(extraOptions?.handlesError) } };
};

export const api = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithRefresh,
  refetchOnMountOrArgChange: 60,
  keepUnusedDataFor: 60,
  endpoints: () => ({}),
  tagTypes: [
    "ADM_PROFILE",
    "ADMIN_NOTIFICATIONS",
    "ADMINS",
    "ALL_NOTIFICATIONS",
    "CHAPTERS",
    "CONFERENCES",
    "CONTACTS",
    "DEVOTIONALS",
    "DONATION_STATS",
    "DONATIONS",
    "EMAIL_LOGS",
    "EVENTS",
    "EVT_STATS",
    "FAITH",
    "JOB_STATS",
    "JOBS",
    "MEMBER_ANALYTICS",
    "MEMBERS",
    "MEMBERS_STATS",
    "NOTIFICATIONS_STATS",
    "ORDER_STATS",
    "ORDERS",
    "PENDING_DONATIONS",
    "PENDING_EVENTS",
    "PENDING_PAYMENTS",
    "PENDING_STATS",
    "PENDING_SUBSCRIPTIONS",
    "PRD_STATS",
    "PRODUCTS",
    "PROJECT_DELIVERABLES",
    "RECEIPT_SETTINGS",
    "RESOURCES",
    "RSC_STATS",
    "SERVICE_SUBSCRIPTIONS",
    "SINGLE_MEM",
    "SUB_STATS",
    "SUBS",
    "SUPPORT",
    "TRAINING",
    "TRAINING_STATS",
    "TRAININGS",
    "TRANSITIONS",
    "UK_SUB_STATUS",
  ],
});

export default api;
