import { Fragment, useState } from "react";
import {
  useLazyGetPaystackWebhookEventsQuery,
  useLazySearchPaystackTransactionsQuery,
  useResendPaystackWebhookEventsMutation,
} from "~/redux/api/emailsApi";
import { toast } from "react-toastify";
import Button from "~/components/Global/Button/Button";
import PageHeader from "~/components/Global/PageHeader/PageHeader";
import StatusChip from "~/components/Global/StatusChip/StatusChip";
import { classNames } from "~/utilities/classNames";

const INTERNAL_DESCRIPTIONS = ["DONATION", "SUBSCRIPTION", "EVENT", "ORDER"];

const getMetadata = (transaction) => {
  const raw = transaction?.metadata;
  if (!raw) return {};
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return { raw };
    }
  }
  return typeof raw === "object" ? raw : { raw };
};

const getSource = (transaction) => {
  const metadata = getMetadata(transaction);
  const desc = typeof metadata.desc === "string" ? metadata.desc.trim().toUpperCase() : "";
  const isInternal = INTERNAL_DESCRIPTIONS.includes(desc) || Boolean(metadata.memId || metadata.intentId);
  return { label: desc || "EXTERNAL / UNKNOWN", isInternal };
};

const getIdentity = (transaction) => {
  const metadata = getMetadata(transaction);
  return metadata.memId || metadata.intentId || "—";
};

const getCustomerEmail = (transaction) =>
  transaction?.customer?.email || transaction?.email || getMetadata(transaction).email || "—";

const formatCurrency = (amount, currency = "NGN") =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: currency || "NGN" }).format((Number(amount) || 0) / 100);

const formatDate = (dateString) =>
  dateString
    ? new Date(dateString).toLocaleString("en-NG", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

const PaystackSearch = () => {
  const [activeTab, setActiveTab] = useState("transactions");

  // Transaction search state
  const [email, setEmail] = useState("");
  const [expanded, setExpanded] = useState({});
  const [searchPaystack, { data, isLoading, isFetching }] = useLazySearchPaystackTransactionsQuery();

  // Webhook events inspector state
  const [webhookStatus, setWebhookStatus] = useState("");
  const [webhookEventType, setWebhookEventType] = useState("");
  const [selectedEventIds, setSelectedEventIds] = useState([]);
  const [expandedEvent, setExpandedEvent] = useState({});
  const [fetchWebhooks, { data: webhookData, isLoading: isLoadingWebhooks, isFetching: isFetchingWebhooks }] =
    useLazyGetPaystackWebhookEventsQuery();
  const [resendWebhookEvents, { isLoading: isResending }] = useResendPaystackWebhookEventsMutation();

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter an email address");
      return;
    }
    setExpanded({});
    try {
      await searchPaystack({ email, page: 1, perPage: 50 }).unwrap();
    } catch (error) {
      toast.error(error?.data?.message || "Failed to search transactions");
    }
  };

  const handleLoadWebhooks = async (overrides = {}) => {
    const nextStatus = overrides.status !== undefined ? overrides.status : webhookStatus;
    const nextEvent = overrides.event !== undefined ? overrides.event : webhookEventType;
    setSelectedEventIds([]);
    try {
      await fetchWebhooks({
        page: 1,
        perPage: 25,
        status: nextStatus || undefined,
        event: nextEvent || undefined,
      }).unwrap();
    } catch (error) {
      toast.error(error?.data?.message || "Failed to load Paystack webhook events");
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === "webhooks" && !webhookData) {
      handleLoadWebhooks();
    }
  };

  const handleResend = async (ids) => {
    const targetIds = ids.filter(Boolean);
    if (!targetIds.length) {
      toast.warning("Select at least one webhook event to resend");
      return;
    }
    try {
      await resendWebhookEvents(targetIds).unwrap();
      toast.success(`Resent ${targetIds.length} webhook event(s) to CMDA backend`);
      setSelectedEventIds([]);
      handleLoadWebhooks();
    } catch (error) {
      toast.error(error?.data?.message || "Failed to resend webhook event(s)");
    }
  };

  const toggleExpanded = (id) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleEventExpanded = (id) => {
    setExpandedEvent((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const webhookEvents = Array.isArray(webhookData?.data) ? webhookData.data : [];

  return (
    <div className="p-2 sm:p-6 flex flex-col gap-6">
      <PageHeader
        title="Paystack Payment Probe & Webhooks"
        subtitle="Look up Paystack transactions by customer email or inspect and replay missed Paystack webhook events"
      />

      {/* Mode Switcher */}
      <div role="tablist" className="flex gap-2 border-b border-gray-200">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "transactions"}
          onClick={() => handleTabChange("transactions")}
          className={classNames(
            "px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors",
            activeTab === "transactions"
              ? "border-primary text-primary"
              : "border-transparent text-gray-600 hover:text-ink"
          )}
        >
          Transaction Lookup
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "webhooks"}
          onClick={() => handleTabChange("webhooks")}
          className={classNames(
            "px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors",
            activeTab === "webhooks"
              ? "border-primary text-primary"
              : "border-transparent text-gray-600 hover:text-ink"
          )}
        >
          Webhook Events &amp; Replay
        </button>
      </div>

      {activeTab === "transactions" && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <form onSubmit={handleSearch} className="flex flex-wrap gap-2 mb-6">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter customer email"
              className="flex-1 min-w-0 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-transparent"
            />
            <Button
              type="submit"
              label="Search"
              loading={isLoading || isFetching}
              disabled={isLoading || isFetching}
            />
          </form>

          {data?.status && Array.isArray(data?.data) && (
            <>
              {data.data.length > 0 ? (
                <>
                  <p className="text-sm text-gray-600 mb-3">Found {data.data.length} transaction(s)</p>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Reference
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Amount
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Gateway Response
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Date
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Channel
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Customer
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Source
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Member / Intent
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Details
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {data.data.map((transaction) => {
                          const source = getSource(transaction);
                          const isOpen = Boolean(expanded[transaction.id]);
                          const gatewayCode = transaction.gateway_response_code || transaction.response_code;
                          return (
                            <Fragment key={transaction.id || transaction.reference}>
                              <tr className="hover:bg-gray-50">
                                <td className="px-4 py-4 text-sm font-mono text-gray-900 whitespace-nowrap">
                                  {transaction.reference}
                                </td>
                                <td className="px-4 py-4 text-sm text-gray-900 whitespace-nowrap">
                                  {formatCurrency(transaction.amount, transaction.currency)}
                                </td>
                                <td className="px-4 py-4 text-sm whitespace-nowrap">
                                  <StatusChip status={transaction.status} />
                                </td>
                                <td className="px-4 py-4 text-xs text-gray-600 max-w-[200px] truncate">
                                  {transaction.gateway_response || "—"}
                                  {gatewayCode ? ` (${gatewayCode})` : ""}
                                </td>
                                <td className="px-4 py-4 text-sm text-gray-500 whitespace-nowrap">
                                  {formatDate(transaction.created_at)}
                                </td>
                                <td className="px-4 py-4 text-sm text-gray-500 whitespace-nowrap">
                                  {transaction.channel || "—"}
                                </td>
                                <td className="px-4 py-4 text-sm text-gray-500 whitespace-nowrap">
                                  {getCustomerEmail(transaction)}
                                </td>
                                <td className="px-4 py-4 text-sm whitespace-nowrap">
                                  <span
                                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                                      source.isInternal
                                        ? "bg-onPrimaryContainer text-primary"
                                        : "bg-gray-100 text-gray-700"
                                    }`}
                                  >
                                    {source.label}
                                  </span>
                                </td>
                                <td className="px-4 py-4 text-sm text-gray-500 whitespace-nowrap">
                                  {getIdentity(transaction)}
                                </td>
                                <td className="px-4 py-4 text-sm whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={() => toggleExpanded(transaction.id)}
                                    className="text-primary hover:underline"
                                  >
                                    {isOpen ? "Hide" : "Metadata"}
                                  </button>
                                </td>
                              </tr>
                              {isOpen && (
                                <tr>
                                  <td colSpan="10" className="px-4 py-4 bg-gray-50">
                                    <pre className="text-xs text-gray-700 whitespace-pre-wrap break-all">
                                      {JSON.stringify(getMetadata(transaction), null, 2)}
                                    </pre>
                                  </td>
                                </tr>
                              )}
                            </Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <p className="text-center py-10 text-gray-500">No transactions found</p>
              )}
            </>
          )}

          {data && !data.status && (
            <div className="text-center py-10 text-gray-500">No transactions found or an error occurred</div>
          )}
        </div>
      )}

      {activeTab === "webhooks" && (
        <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter by webhook status"
                value={webhookStatus}
                onChange={(e) => {
                  setWebhookStatus(e.target.value);
                  handleLoadWebhooks({ status: e.target.value });
                }}
                className="h-10 px-3 text-sm border border-gray-300 rounded-lg bg-white"
              >
                <option value="">All Statuses</option>
                <option value="failed">Failed</option>
                <option value="success">Success</option>
              </select>
              <select
                aria-label="Filter by event type"
                value={webhookEventType}
                onChange={(e) => {
                  setWebhookEventType(e.target.value);
                  handleLoadWebhooks({ event: e.target.value });
                }}
                className="h-10 px-3 text-sm border border-gray-300 rounded-lg bg-white"
              >
                <option value="">All Events</option>
                <option value="charge.success">charge.success</option>
                <option value="charge.failed">charge.failed</option>
                <option value="bank.transfer.rejected">bank.transfer.rejected</option>
              </select>
              <Button
                type="button"
                small
                variant="outlined"
                label="Refresh"
                loading={isLoadingWebhooks || isFetchingWebhooks}
                onClick={() => handleLoadWebhooks()}
              />
            </div>

            {selectedEventIds.length > 0 && (
              <Button
                type="button"
                small
                label={`Resend Selected (${selectedEventIds.length})`}
                loading={isResending}
                onClick={() => handleResend(selectedEventIds)}
              />
            )}
          </div>

          {isLoadingWebhooks || isFetchingWebhooks ? (
            <p className="text-center py-10 text-gray-500">Loading Paystack webhook events...</p>
          ) : webhookEvents.length === 0 ? (
            <p className="text-center py-10 text-gray-500">No webhook events found for the selected filters.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">Select</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Event</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">HTTP</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Timestamp</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {webhookEvents.map((evt) => {
                    const eventId = evt._id || evt.id;
                    const isChecked = selectedEventIds.includes(eventId);
                    const isOpen = Boolean(expandedEvent[eventId]);
                    return (
                      <Fragment key={eventId}>
                        <tr className="hover:bg-gray-50">
                          <td className="px-3 py-3">
                            <input
                              type="checkbox"
                              aria-label={`Select event ${eventId}`}
                              checked={isChecked}
                              onChange={(e) =>
                                setSelectedEventIds((prev) =>
                                  e.target.checked ? [...prev, eventId] : prev.filter((id) => id !== eventId)
                                )
                              }
                            />
                          </td>
                          <td className="px-4 py-3 text-sm font-mono text-gray-900 whitespace-nowrap">
                            {evt.event || evt.type || "—"}
                          </td>
                          <td className="px-4 py-3 text-sm whitespace-nowrap">
                            <StatusChip status={evt.status || (evt.response_code >= 200 && evt.response_code < 300 ? "success" : "failed")} />
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
                            {evt.response_code || evt.httpStatus || "—"}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500 whitespace-nowrap">
                            {formatDate(evt.createdAt || evt.created_at)}
                          </td>
                          <td className="px-4 py-3 text-sm whitespace-nowrap space-x-3">
                            <button
                              type="button"
                              onClick={() => toggleEventExpanded(eventId)}
                              className="text-primary hover:underline"
                            >
                              {isOpen ? "Hide" : "Payload"}
                            </button>
                            <button
                              type="button"
                              disabled={isResending}
                              onClick={() => handleResend([eventId])}
                              className="text-secondary font-semibold hover:underline disabled:opacity-50"
                            >
                              Resend
                            </button>
                          </td>
                        </tr>
                        {isOpen && (
                          <tr>
                            <td colSpan="6" className="px-4 py-4 bg-gray-50">
                              <pre className="text-xs text-gray-700 whitespace-pre-wrap break-all">
                                {JSON.stringify(evt, null, 2)}
                              </pre>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PaystackSearch;
