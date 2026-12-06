import { useState } from "react";
import { useGetPwaInstallsQuery } from "~/redux/api/adminNotificationsApi";
import Button from "~/components/Global/Button/Button";
import Loading from "~/components/Global/Loading/Loading";
import SearchBar from "~/components/Global/SearchBar/SearchBar";
import formatDate from "~/utilities/fomartDate";
import { classNames } from "~/utilities/classNames";

const PLATFORM_FILTERS = [
  { id: "", label: "All Platforms" },
  { id: "android", label: "Android" },
  { id: "ios", label: "iOS" },
  { id: "desktop", label: "Desktop" },
];

const PLATFORM_LABELS = {
  android: "Android",
  ios: "iOS",
  desktop: "Desktop",
  unknown: "Other",
};

const SOURCE_LABELS = {
  appinstalled: "Install Prompt",
  ios_standalone: "iOS Home Screen",
  standalone_launch: "Standalone Launch",
};

const PwaInstallsAnalytics = () => {
  const [page, setPage] = useState(1);
  const [platform, setPlatform] = useState("");
  const [search, setSearch] = useState("");
  const [pushOnly, setPushOnly] = useState(false);

  const { data, isLoading, isFetching, isError, refetch } = useGetPwaInstallsQuery({
    page,
    limit: 15,
    platform: platform || undefined,
    search: search.trim() || undefined,
    pushOnly,
  });

  const summary = data?.summary || {
    totalInstalls: 0,
    authenticatedMembers: 0,
    activeLast7Days: 0,
    activeLast30Days: 0,
    pushEnabledInstalls: 0,
    totalWebPushSubscriptions: 0,
    byPlatform: { android: 0, ios: 0, desktop: 0, unknown: 0 },
  };
  const items = data?.items || [];
  const meta = data?.meta || { totalItems: 0, currentPage: 1, totalPages: 1 };

  const totalPlatformCount = Math.max(1, summary.totalInstalls);
  const pushRate = summary.totalInstalls
    ? Math.round((summary.pushEnabledInstalls / summary.totalInstalls) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Installed PWA Devices</p>
          <p className="text-2xl font-bold text-ink mt-1">{summary.totalInstalls}</p>
          <p className="text-xs text-muted mt-1">{summary.authenticatedMembers} linked members</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Active (Last 7 Days)</p>
          <p className="text-2xl font-bold text-primary mt-1">{summary.activeLast7Days}</p>
          <p className="text-xs text-muted mt-1">{summary.activeLast30Days} active in last 30 days</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Push Drawer Enabled</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">{summary.pushEnabledInstalls}</p>
          <p className="text-xs text-muted mt-1">
            {pushRate}% of installed PWAs ({summary.totalWebPushSubscriptions} total web push subs)
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Platform Breakdown</p>
          <div className="mt-2 space-y-1.5 text-xs">
            {["android", "ios", "desktop"].map((key) => {
              const count = summary.byPlatform?.[key] || 0;
              const pct = Math.round((count / totalPlatformCount) * 100);
              return (
                <div key={key} className="flex items-center justify-between gap-2">
                  <span className="font-medium text-ink">{PLATFORM_LABELS[key]}</span>
                  <div className="flex-1 h-1.5 bg-surface rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-muted w-10 text-right">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filters & Controls */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {PLATFORM_FILTERS.map((f) => (
              <button
                key={f.id || "all"}
                type="button"
                onClick={() => {
                  setPlatform(f.id);
                  setPage(1);
                }}
                className={classNames(
                  "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors",
                  platform === f.id
                    ? "bg-primary text-white"
                    : "bg-surface text-muted hover:bg-primaryTint hover:text-primary"
                )}
              >
                {f.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                setPushOnly((prev) => !prev);
                setPage(1);
              }}
              className={classNames(
                "px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors",
                pushOnly
                  ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                  : "bg-white border-gray-200 text-muted hover:bg-surface"
              )}
            >
              {pushOnly ? "Push Enabled Only ✓" : "Filter: Push Enabled"}
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <SearchBar
              placeholder="Search member name, email, browser..."
              onSearch={(val) => {
                setSearch(val);
                setPage(1);
              }}
            />
            <Button
              label={isFetching ? "Refreshing..." : "Refresh"}
              variant="outlined"
              onClick={refetch}
              disabled={isFetching}
            />
          </div>
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="py-12 flex justify-center">
            <Loading />
          </div>
        ) : isError ? (
          <div className="py-10 text-center">
            <p className="text-sm font-medium text-error">
              Unable to load PWA install analytics right now.
            </p>
            <p className="text-xs text-muted mt-1">
              Make sure the latest backend has been deployed and try refreshing.
            </p>
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-semibold text-ink">No installed PWA sessions recorded yet</p>
            <p className="text-xs text-muted mt-1 max-w-md mx-auto">
              Devices are recorded automatically whenever a member installs CMDA on Android, iOS, or
              Desktop or opens the installed app in standalone mode.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 text-xs font-semibold uppercase tracking-wide text-muted bg-surface/60">
                  <th className="py-3 px-3">Member / Device</th>
                  <th className="py-3 px-3">Platform</th>
                  <th className="py-3 px-3">Installed</th>
                  <th className="py-3 px-3">Last Opened</th>
                  <th className="py-3 px-3 text-center">Launches</th>
                  <th className="py-3 px-3">Push Drawer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {items.map((item) => (
                  <tr key={item._id} className="hover:bg-surface/40">
                    <td className="py-3 px-3">
                      {item.user ? (
                        <div>
                          <p className="font-semibold text-ink">{item.user.fullName}</p>
                          <p className="text-xs text-muted">
                            {item.user.email}
                            {item.user.role ? ` • ${item.user.role}` : ""}
                          </p>
                        </div>
                      ) : (
                        <div>
                          <p className="font-medium text-muted">Guest / Pre-Login Device</p>
                          <p className="text-xs text-muted font-mono">
                            {String(item.deviceId || "").slice(0, 14)}…
                          </p>
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-primaryTint text-primary">
                        {PLATFORM_LABELS[item.platform] || "Other"}
                      </span>
                      <p className="text-xs text-muted mt-0.5">
                        {item.browser || "Other"} • {SOURCE_LABELS[item.source] || item.displayMode}
                      </p>
                    </td>
                    <td className="py-3 px-3 text-xs text-ink whitespace-nowrap">
                      {item.installedAt ? formatDate(item.installedAt).dateTime : "—"}
                    </td>
                    <td className="py-3 px-3 text-xs text-ink whitespace-nowrap">
                      {item.lastSeenAt ? formatDate(item.lastSeenAt).dateTime : "—"}
                    </td>
                    <td className="py-3 px-3 text-center font-semibold text-ink">
                      {item.launchCount || 1}
                    </td>
                    <td className="py-3 px-3">
                      {item.pushEnabled ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                          Enabled
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-600">
                          Not Enabled
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {meta.totalPages > 1 && (
          <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs text-muted">
            <span>
              Showing page {meta.currentPage} of {meta.totalPages} ({meta.totalItems} devices)
            </span>
            <div className="flex gap-2">
              <Button
                label="Previous"
                variant="outlined"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              />
              <Button
                label="Next"
                variant="outlined"
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PwaInstallsAnalytics;
