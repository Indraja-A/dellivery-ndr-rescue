
import { useCallback, useEffect, useMemo, useState } from "react";

import "./App.css";

import DashboardLayout from "./layouts/DashboardLayout";

import OverviewPage from "./pages/OverviewPage";
import ConversationsPage from "./pages/ConversationsPage";
import PerformancePage from "./pages/PerformancePage";
import TeamPage from "./pages/TeamPage";
import CompliancePage from "./pages/CompliancePage";
import SettingsPage from "./pages/SettingsPage";

import {
  getOpsMetrics,
  getConversations,
  getConversationDetail,
  takeOverConversation as requestTakeover,
  reopenConversation as requestReopen,
  sendHumanReply as requestHumanReply,
} from "./services/opsService";

import {
  getConversationId,
  normalizeConversationList,
  normalizeConversationDetail,
} from "./utils/conversationHelpers";

import { formatRescueRate } from "./utils/formatters";

function App() {
  const [activePage, setActivePage] = useState("Overview");

  const [metrics, setMetrics] = useState({});
  const [conversations, setConversations] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);

  const [mobileMenu, setMobileMenu] = useState(false);
  const [takingOver, setTakingOver] = useState(false);
  const [reopening, setReopening] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);

  // Load dashboard metrics and conversations.
  const loadDashboard = useCallback(async () => {
    try {
      setError("");

      const [metricsResponse, conversationsResponse] =
        await Promise.all([
          getOpsMetrics(),
          getConversations(),
        ]);

      const metricsData =
        metricsResponse?.metrics ||
        metricsResponse?.data?.metrics ||
        metricsResponse?.data ||
        metricsResponse ||
        {};

      const conversationList =
        normalizeConversationList(conversationsResponse);

      setMetrics(metricsData);
      setConversations(conversationList);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to connect to the Operations API."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Refresh dashboard.
  async function handleRefresh() {
    setRefreshing(true);
    await loadDashboard();
  }

  // Navigate between pages.
  function handleNavigate(page) {
    setActivePage(page);
    setError("");
    setSuccess("");
    setMobileMenu(false);
  }

  // Open conversation details.
  async function handleOpenConversation(conversation) {
    const id = getConversationId(conversation);

    if (!id) {
      setError("Conversation ID is missing.");
      return;
    }

    setSelected(conversation);
    setDetail(null);
    setError("");
    setSuccess("");

    try {
      const response = await getConversationDetail(id);
      const conversationDetail =
        normalizeConversationDetail(response);

      setDetail(conversationDetail);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Could not load conversation details."
      );
    }
  }

  // Close conversation drawer.
  function handleCloseConversation() {
    setSelected(null);
    setDetail(null);
    setSuccess("");
  }

  // Human takeover.
  async function handleTakeOver() {
    if (!selected || takingOver) return;

    const id = getConversationId(selected);

    if (!id) {
      setError("Conversation ID is missing.");
      return;
    }

    try {
      setTakingOver(true);
      setError("");
      setSuccess("");

      const response = await requestTakeover(id);

      if (response?.success === false) {
        throw new Error(
          response.message || "Human takeover failed."
        );
      }

      setSelected((previous) => ({
        ...previous,
        humanTakeover: true,
      }));

      const updatedResponse = await getConversationDetail(id);

      const updatedDetail =
        normalizeConversationDetail(updatedResponse);

      setDetail(updatedDetail);

      setSuccess("Human takeover activated successfully.");

      await loadDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to activate human takeover."
      );
    } finally {
      setTakingOver(false);
    }
  }

  async function handleReopenConversation() {
    if (!selected || reopening) return;
    const id = getConversationId(selected);
    if (!id) return;

    try {
      setReopening(true);
      setError("");
      setSuccess("");

      const response = await requestReopen(id);
      if (response?.success === false) {
        throw new Error(response.message || "Unable to reopen conversation.");
      }

      const updatedResponse = await getConversationDetail(id);
      setDetail(normalizeConversationDetail(updatedResponse));
      setSuccess("Conversation reopened successfully.");
      await loadDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to reopen conversation."
      );
    } finally {
      setReopening(false);
    }
  }

  async function handleSendHumanReply(text) {
    if (!selected || sendingReply || !text?.trim()) return;
    const id = getConversationId(selected);
    if (!id) return;

    try {
      setSendingReply(true);
      setError("");
      setSuccess("");

      const response = await requestHumanReply(id, text.trim());
      if (response?.success === false) {
        throw new Error(response.message || "Unable to send reply.");
      }

      const updatedResponse = await getConversationDetail(id);
      setDetail(normalizeConversationDetail(updatedResponse));
      setSuccess("Human reply sent.");
      await loadDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to send human reply."
      );
    } finally {
      setSendingReply(false);
    }
  }

  // Search and filter conversations.
  const filteredConversations = useMemo(() => {
    return conversations.filter((item) => {
      const term = search.trim().toLowerCase();

      const matchesSearch = [
        item.conversationId,
        item.awb,
        item.brand,
        item.status,
        item.customerName,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(term)
        );

      const status = String(item.status || "").toLowerCase();

      const matchesFilter =
        filter === "all" ||
        (filter === "active" &&
          ["active", "open", "in_progress"].includes(status)) ||
        (filter === "resolved" && status === "resolved") ||
        (filter === "escalated" && status === "escalated");

      return matchesSearch && matchesFilter;
    });
  }, [conversations, search, filter]);

  const humanTakeoverActive =
    Boolean(detail?.humanTakeover) ||
    Boolean(selected?.humanTakeover);

  const rescueRate = formatRescueRate(metrics?.rescueRate);

  // Render the selected page.
  function renderPage() {
    switch (activePage) {
      case "Overview":
        return (
          <>
            <section className="welcome-row">
              <div>
                <p className="eyebrow">DELIVERY INTELLIGENCE</p>
                <h1>Operations Overview</h1>
                <p className="page-subtitle">
                  Monitor your non-delivery exceptions and rescue performance.
                </p>
              </div>

              <button
                className="refresh-button"
                onClick={handleRefresh}
                disabled={refreshing}
              >
                {refreshing ? "Refreshing..." : "Refresh data"}
              </button>
            </section>

            <OverviewPage
              metrics={metrics}
              loading={loading}
              rescueRate={rescueRate}
            />
          </>
        );

      case "Conversations":
        return (
          <ConversationsPage
            conversations={conversations}
            filteredConversations={filteredConversations}
            loading={loading}
            search={search}
            setSearch={setSearch}
            filter={filter}
            setFilter={setFilter}
            onOpenConversation={handleOpenConversation}
            selected={selected}
            detail={detail}
            onClose={handleCloseConversation}
            onTakeOver={handleTakeOver}
            takingOver={takingOver}
            humanTakeoverActive={humanTakeoverActive}
            onReopen={handleReopenConversation}
            reopening={reopening}
            onSendReply={handleSendHumanReply}
            sendingReply={sendingReply}
          />
        );

      case "Performance":
        return <PerformancePage metrics={metrics} />;

      case "Team":
        return (
          <TeamPage
            conversations={conversations}
            onOpenConversation={handleOpenConversation}
          />
        );

      case "Compliance":
        return <CompliancePage metrics={metrics} />;

      case "Settings":
        return <SettingsPage />;

      default:
        return (
          <OverviewPage
            metrics={metrics}
            loading={loading}
            rescueRate={rescueRate}
          />
        );
    }
  }

  return (
    <DashboardLayout
      activePage={activePage}
      onNavigate={handleNavigate}
      conversationCount={conversations.length}
      mobileMenu={mobileMenu}
      setMobileMenu={setMobileMenu}
    >
      {error && (
        <div className="error-banner">
          {error}
        </div>
      )}

      {success && (
        <div className="success-banner">
          {success}
        </div>
      )}

      {renderPage()}
    </DashboardLayout>
  );
}

export default App;
