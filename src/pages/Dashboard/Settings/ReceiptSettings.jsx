import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import Button from "~/components/Global/Button/Button";
import ConfirmationModal from "~/components/Global/ConfirmationModal/ConfirmationModal";
import Loading from "~/components/Global/Loading/Loading";
import Modal from "~/components/Global/Modal/Modal";
import PageHeader from "~/components/Global/PageHeader/PageHeader";
import ReceiptPreviewCard from "~/components/Dashboard/Settings/ReceiptPreviewCard";
import SignaturePad from "~/components/Dashboard/Settings/SignaturePad";
import icons from "~/assets/js/icons";
import {
  useCopyReceiptDesignMutation,
  useGetReceiptSettingsQuery,
  useRemoveReceiptAssetMutation,
  useResetReceiptSettingsMutation,
  useUpdateReceiptSettingsMutation,
  useUploadReceiptAssetMutation,
} from "~/redux/api/receiptSettingsApi";
import { downloadAuthenticatedFile } from "~/utilities/downloadAuthenticatedFile";
import { classNames } from "~/utilities/classNames";

const PROFILE_LIST = [
  {
    key: "nigeria_subscription",
    region: "nigeria",
    purpose: "subscription",
    label: "Nigeria — Subscription",
    shortBadge: "NGN · Membership",
  },
  {
    key: "nigeria_donation",
    region: "nigeria",
    purpose: "donation",
    label: "Nigeria — Donation",
    shortBadge: "NGN · Giving",
  },
  {
    key: "global_subscription",
    region: "global",
    purpose: "subscription",
    label: "Global Network — Subscription",
    shortBadge: "USD · Membership",
  },
  {
    key: "global_donation",
    region: "global",
    purpose: "donation",
    label: "Global Network — Donation",
    shortBadge: "USD · Giving",
  },
];

const LAYOUT_OPTIONS = [
  {
    id: "classic",
    label: "Classic CMDA",
    description: "Traditional CMDA header and footer bars with structured table.",
  },
  {
    id: "modern",
    label: "Modern Banner",
    description: "Full-width colored header banner with high-contrast title and logo.",
  },
  {
    id: "minimal",
    label: "Minimal Clean",
    description: "Crisp white header, thin accent stripes, and subtle neutral table header.",
  },
];

const COLOR_PRESETS = [
  { name: "CMDA Brand", primary: "#6f1d46", accent: "#009246" },
  { name: "CMDA Purple", primary: "#994279", accent: "#117E45" },
  { name: "Global Navy", primary: "#0E05A1", accent: "#117E45" },
  { name: "Executive Slate", primary: "#1F2937", accent: "#6E2F50" },
];

const ReceiptSettings = () => {
  const dispatch = useDispatch();
  const accessToken = useSelector((state) => state.token?.accessToken);
  const { data: settingsResponse, isLoading, isError, refetch } = useGetReceiptSettingsQuery();
  const [updateSettings, { isLoading: isSaving }] = useUpdateReceiptSettingsMutation();
  const [uploadAsset] = useUploadReceiptAssetMutation();
  const [removeAsset] = useRemoveReceiptAssetMutation();
  const [copyDesign, { isLoading: isCopying }] = useCopyReceiptDesignMutation();
  const [resetSettings, { isLoading: isResetting }] = useResetReceiptSettingsMutation();

  const [activeProfileKey, setActiveProfileKey] = useState("nigeria_subscription");
  const [form, setForm] = useState(null);
  const [activeTab, setActiveTab] = useState("design");
  const [signatureMode, setSignatureMode] = useState("upload");
  const [uploadingAsset, setUploadingAsset] = useState(null);
  const [removingAsset, setRemovingAsset] = useState(null);
  const [downloadingPreview, setDownloadingPreview] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // Copy Design modal state
  const [copyModalOpen, setCopyModalOpen] = useState(false);
  const [copyTargets, setCopyTargets] = useState([]);
  const [copyIncludeSignature, setCopyIncludeSignature] = useState(false);

  const allProfiles = settingsResponse?.profiles || {};
  const activeProfileMeta = PROFILE_LIST.find((p) => p.key === activeProfileKey) || PROFILE_LIST[0];

  useEffect(() => {
    const profileData = allProfiles[activeProfileKey];
    if (profileData) {
      setForm({ ...profileData });
    }
  }, [allProfiles, activeProfileKey]);

  const handleField = (key, value) => {
    setForm((prev) => ({ ...(prev || {}), [key]: value }));
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    if (!form) return;
    try {
      const payload = {
        layoutTemplate: form.layoutTemplate,
        primaryColor: form.primaryColor,
        accentColor: form.accentColor,
        receiptTitle: form.receiptTitle,
        thankYouHeading: form.thankYouHeading,
        footerNote: form.footerNote,
        showLogo: Boolean(form.showLogo),
        showSignatureImage: Boolean(form.showSignatureImage),
        signatoryName: form.signatoryName,
        signatoryTitle: form.signatoryTitle,
        orgName: form.orgName,
        orgShort: form.orgShort,
        street: form.street,
        city: form.city,
        phone: form.phone,
        email: form.email,
        email2: form.email2,
      };
      await updateSettings({ profile: activeProfileKey, body: payload }).unwrap();
      toast.success(`Saved settings for ${activeProfileMeta.label}`);
    } catch (error) {
      toast.error(error?.data?.message || "Failed to save receipt settings");
    }
  };

  const handleAssetUpload = async (assetType, file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be 5MB or smaller");
      return;
    }
    try {
      setUploadingAsset(assetType);
      const updated = await uploadAsset({ profile: activeProfileKey, assetType, file }).unwrap();
      if (updated) {
        setForm((prev) => ({ ...(prev || {}), ...updated }));
      }
      toast.success(`Uploaded ${assetType} for ${activeProfileMeta.label}`);
    } catch (error) {
      toast.error(error?.data?.message || `Failed to upload ${assetType}`);
    } finally {
      setUploadingAsset(null);
    }
  };

  const handleAssetRemove = async (assetType) => {
    try {
      setRemovingAsset(assetType);
      const updated = await removeAsset({ profile: activeProfileKey, assetType }).unwrap();
      if (updated) {
        setForm((prev) => ({ ...(prev || {}), ...updated }));
      }
      toast.success(`Removed ${assetType} from ${activeProfileMeta.label}`);
    } catch (error) {
      toast.error(error?.data?.message || `Failed to remove ${assetType}`);
    } finally {
      setRemovingAsset(null);
    }
  };

  const handleReset = async () => {
    try {
      const updated = await resetSettings(activeProfileKey).unwrap();
      if (updated) {
        setForm({ ...updated });
      }
      setConfirmReset(false);
      toast.success(`Reset ${activeProfileMeta.label} to defaults`);
    } catch (error) {
      toast.error(error?.data?.message || "Failed to reset receipt settings");
    }
  };

  const handleOpenCopyModal = () => {
    setCopyTargets(PROFILE_LIST.filter((p) => p.key !== activeProfileKey).map((p) => p.key));
    setCopyIncludeSignature(false);
    setCopyModalOpen(true);
  };

  const handleConfirmCopy = async () => {
    if (!copyTargets.length) {
      toast.warning("Select at least one target profile");
      return;
    }
    try {
      await copyDesign({
        sourceProfile: activeProfileKey,
        targetProfiles: copyTargets,
        includeSignature: copyIncludeSignature,
      }).unwrap();
      setCopyModalOpen(false);
      toast.success("Design copied to selected receipt profiles");
    } catch (error) {
      toast.error(error?.data?.message || "Failed to copy design");
    }
  };

  const handleDownloadSamplePdf = async () => {
    try {
      setDownloadingPreview(true);
      await downloadAuthenticatedFile({
        path: `/admin/receipt-settings/preview-pdf?profile=${activeProfileKey}`,
        filename: `CMDA-Receipt-Preview-${activeProfileKey}.pdf`,
        accessToken,
        dispatch,
      });
      toast.success("Sample PDF downloaded (uses your last saved settings)");
    } catch (error) {
      toast.error(error?.message || "Failed to download sample PDF");
    } finally {
      setDownloadingPreview(false);
    }
  };

  if (isLoading || !form) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loading height={56} width={56} className="text-primary" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-8 text-center">
        <p className="text-error font-semibold mb-3">Could not load receipt settings.</p>
        <Button label="Retry" variant="outlined" onClick={() => refetch()} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Receipt Designer & Signature"
          subtitle="Configure separate receipt designs, logos, office details, and authorized signatures for Nigerian vs Global members and Subscriptions vs Donations"
        />
        <div className="flex flex-wrap gap-2">
          <Button variant="outlined" label="Copy Design..." onClick={handleOpenCopyModal} disabled={isSaving} />
          <Button
            variant="outlined"
            color="error"
            label="Reset Profile"
            onClick={() => setConfirmReset(true)}
            disabled={isSaving || isResetting}
          />
          <Button label="Save Profile" loading={isSaving} onClick={handleSave} />
        </div>
      </div>

      {/* 4-Profile Switcher (Region × Purpose) */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-600">
            Select Receipt Type &amp; Member Region
          </p>
          <span className="text-xs font-semibold text-primary bg-primaryTint px-3 py-1 rounded-full">
            Editing: {activeProfileMeta.label}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PROFILE_LIST.map((profile) => {
            const profileState = allProfiles[profile.key];
            const isSelected = activeProfileKey === profile.key;
            return (
              <button
                key={profile.key}
                type="button"
                onClick={() => setActiveProfileKey(profile.key)}
                className={classNames(
                  "text-left p-3.5 rounded-xl border-2 transition-all",
                  isSelected
                    ? "border-primary bg-primaryTint shadow-sm"
                    : "border-gray-200 hover:border-gray-300 bg-white"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={classNames(
                      "text-[10px] font-bold uppercase px-2 py-0.5 rounded-full",
                      profile.region === "global"
                        ? "bg-onTertiary text-tertiary"
                        : "bg-onSecondary text-secondary"
                    )}
                  >
                    {profile.shortBadge}
                  </span>
                  {profileState?.signatureUrl ? (
                    <span className="text-[10px] font-semibold text-success">Signed</span>
                  ) : (
                    <span className="text-[10px] text-gray-400">No sig</span>
                  )}
                </div>
                <p className="font-bold text-sm text-ink mt-2">{profile.label}</p>
                <p className="text-[11px] text-gray-600 truncate mt-0.5">
                  Signatory: {profileState?.signatoryName || "Default"}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Controls */}
        <form
          onSubmit={handleSave}
          className="xl:col-span-7 bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6"
        >
          {/* Sub-navigation Tabs */}
          <div role="tablist" className="flex border-b border-gray-200 overflow-x-auto gap-1">
            {[
              { id: "design", label: "Design & Uploads" },
              { id: "signature", label: "Signature & Signatory" },
              { id: "content", label: "Titles & Office Details" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={classNames(
                  "px-4 py-2.5 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors",
                  activeTab === tab.id
                    ? "border-primary text-primary"
                    : "border-transparent text-gray-600 hover:text-ink"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* TAB 1: DESIGN & UPLOADS */}
          {activeTab === "design" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-bold text-ink mb-3">Receipt Layout Template</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {LAYOUT_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => handleField("layoutTemplate", option.id)}
                      className={classNames(
                        "text-left p-4 rounded-xl border-2 transition-all",
                        form.layoutTemplate === option.id
                          ? "border-primary bg-primaryTint"
                          : "border-gray-200 hover:border-gray-300 bg-white"
                      )}
                    >
                      <p className="font-bold text-sm text-ink">{option.label}</p>
                      <p className="text-xs text-gray-600 mt-1">{option.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Colors */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-ink">Brand Colors</h3>
                  <div className="flex flex-wrap gap-2">
                    {COLOR_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => {
                          handleField("primaryColor", preset.primary);
                          handleField("accentColor", preset.accent);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border border-gray-200 hover:bg-gray-50"
                      >
                        <span className="size-3 rounded-full" style={{ backgroundColor: preset.primary }} />
                        <span className="size-3 rounded-full" style={{ backgroundColor: preset.accent }} />
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="border border-gray-200 rounded-lg p-3">
                    <label htmlFor="primaryColor" className="block text-xs font-semibold text-ink mb-2">
                      Primary Color (Header &amp; Footer Bar)
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        id="primaryColor"
                        type="color"
                        value={form.primaryColor || "#6f1d46"}
                        onChange={(e) => handleField("primaryColor", e.target.value)}
                        className="h-10 w-14 rounded cursor-pointer border border-gray-300"
                      />
                      <input
                        type="text"
                        value={form.primaryColor || ""}
                        onChange={(e) => handleField("primaryColor", e.target.value)}
                        className="flex-1 h-10 px-3 text-sm border border-gray-300 rounded-lg font-mono"
                        placeholder="#6f1d46"
                      />
                    </div>
                  </div>

                  <div className="border border-gray-200 rounded-lg p-3">
                    <label htmlFor="accentColor" className="block text-xs font-semibold text-ink mb-2">
                      Accent Color (Table Header &amp; Paid Badge)
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        id="accentColor"
                        type="color"
                        value={form.accentColor || "#009246"}
                        onChange={(e) => handleField("accentColor", e.target.value)}
                        className="h-10 w-14 rounded cursor-pointer border border-gray-300"
                      />
                      <input
                        type="text"
                        value={form.accentColor || ""}
                        onChange={(e) => handleField("accentColor", e.target.value)}
                        className="flex-1 h-10 px-3 text-sm border border-gray-300 rounded-lg font-mono"
                        placeholder="#009246"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Logo Upload */}
              <div className="border border-gray-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-ink">Organization Logo ({activeProfileMeta.label})</h4>
                    <p className="text-xs text-gray-600">
                      Displayed in the top-left of this receipt profile (PNG/JPG, max 5MB).
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(form.showLogo)}
                      onChange={(e) => handleField("showLogo", e.target.checked)}
                      className="rounded text-primary focus:ring-primary"
                    />
                    Show Logo
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="size-16 rounded-lg border border-gray-200 bg-gray-50 flex items-center justify-center overflow-hidden p-1">
                    {form.logoUrl ? (
                      <img src={form.logoUrl} alt="Uploaded receipt logo" className="max-h-full max-w-full object-contain" />
                    ) : (
                      <span className="text-xs text-gray-400 text-center">No Logo</span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <label className="inline-flex items-center px-4 py-2 rounded-lg bg-primary text-white text-xs font-semibold cursor-pointer hover:bg-primaryDark transition-colors">
                      {uploadingAsset === "logo" ? "Uploading..." : "Upload Logo"}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        disabled={uploadingAsset === "logo"}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleAssetUpload("logo", file);
                          e.target.value = "";
                        }}
                      />
                    </label>
                    {form.logoUrl && (
                      <Button
                        type="button"
                        small
                        variant="outlined"
                        color="error"
                        label="Remove"
                        loading={removingAsset === "logo"}
                        onClick={() => handleAssetRemove("logo")}
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Custom Background / Letterhead Template Upload */}
              <div className="border border-gray-200 rounded-xl p-4 space-y-3">
                <div>
                  <h4 className="text-sm font-bold text-ink">
                    Custom Receipt Template / Letterhead ({activeProfileMeta.label})
                  </h4>
                  <p className="text-xs text-gray-600">
                    Upload a custom A4 receipt background or letterhead image (PNG/JPG). Rendered subtly behind receipt content.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="w-16 h-20 rounded-lg border border-gray-200 bg-gray-50 flex items-center justify-center overflow-hidden">
                    {form.backgroundTemplateUrl ? (
                      <img
                        src={form.backgroundTemplateUrl}
                        alt="Uploaded receipt template"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-[10px] text-gray-400 text-center px-1">None</span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <label className="inline-flex items-center px-4 py-2 rounded-lg bg-primary text-white text-xs font-semibold cursor-pointer hover:bg-primaryDark transition-colors">
                      {uploadingAsset === "template" ? "Uploading..." : "Upload Template"}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        disabled={uploadingAsset === "template"}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleAssetUpload("template", file);
                          e.target.value = "";
                        }}
                      />
                    </label>
                    {form.backgroundTemplateUrl && (
                      <Button
                        type="button"
                        small
                        variant="outlined"
                        color="error"
                        label="Remove"
                        loading={removingAsset === "template"}
                        onClick={() => handleAssetRemove("template")}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SIGNATURE & SIGNATORY */}
          {activeTab === "signature" && (
            <div className="space-y-6">
              <div className="bg-primaryTint/70 border border-onPrimaryContainer rounded-lg p-3 text-xs text-ink">
                This signatory name, title, and signature image apply specifically to{" "}
                <strong>{activeProfileMeta.label}</strong> receipts. Switch profiles above to configure a different
                signatory for Nigerian vs Global members or Donations vs Subscriptions.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="signatoryName" className="block text-sm font-semibold text-ink mb-1">
                    Signatory Name
                  </label>
                  <input
                    id="signatoryName"
                    type="text"
                    value={form.signatoryName || ""}
                    onChange={(e) => handleField("signatoryName", e.target.value)}
                    placeholder="e.g. Dr. Jane Uche-Ejekwu"
                    className="w-full h-11 px-3 text-sm border border-gray rounded-lg focus:ring focus:ring-primary/20 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="signatoryTitle" className="block text-sm font-semibold text-ink mb-1">
                    Signatory Role / Title
                  </label>
                  <input
                    id="signatoryTitle"
                    type="text"
                    value={form.signatoryTitle || ""}
                    onChange={(e) => handleField("signatoryTitle", e.target.value)}
                    placeholder={
                      activeProfileMeta.region === "global"
                        ? "e.g. Global Network Treasurer"
                        : "e.g. Executive Secretary"
                    }
                    className="w-full h-11 px-3 text-sm border border-gray rounded-lg focus:ring focus:ring-primary/20 focus:outline-none"
                  />
                </div>
              </div>

              {/* Active Signature Image */}
              <div className="border border-gray-200 rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-ink">Active Signature Image</h4>
                    <p className="text-xs text-gray-600">
                      Appears directly above the signature line on {activeProfileMeta.label} PDF receipts.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(form.showSignatureImage)}
                      onChange={(e) => handleField("showSignatureImage", e.target.checked)}
                      className="rounded text-primary focus:ring-primary"
                    />
                    Show Signature Image
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="h-20 w-52 rounded-lg border border-gray-200 bg-gray-50 flex items-center justify-center p-2">
                    {form.signatureUrl ? (
                      <img src={form.signatureUrl} alt="Saved signature" className="max-h-full max-w-full object-contain" />
                    ) : (
                      <span className="text-xs text-gray-400">No signature image uploaded</span>
                    )}
                  </div>
                  {form.signatureUrl && (
                    <Button
                      type="button"
                      small
                      variant="outlined"
                      color="error"
                      label="Remove Signature"
                      loading={removingAsset === "signature"}
                      onClick={() => handleAssetRemove("signature")}
                    />
                  )}
                </div>
              </div>

              {/* Upload vs Draw Switcher */}
              <div className="space-y-4">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSignatureMode("upload")}
                    className={classNames(
                      "px-4 py-2 rounded-lg text-xs font-semibold border transition-colors",
                      signatureMode === "upload"
                        ? "bg-primary text-white border-primary"
                        : "bg-white text-ink border-gray-200 hover:bg-gray-50"
                    )}
                  >
                    Upload Signature Image
                  </button>
                  <button
                    type="button"
                    onClick={() => setSignatureMode("draw")}
                    className={classNames(
                      "px-4 py-2 rounded-lg text-xs font-semibold border transition-colors",
                      signatureMode === "draw"
                        ? "bg-primary text-white border-primary"
                        : "bg-white text-ink border-gray-200 hover:bg-gray-50"
                    )}
                  >
                    Draw Signature Pad
                  </button>
                </div>

                {signatureMode === "upload" ? (
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center bg-gray-50/50">
                    <p className="text-sm font-semibold text-ink mb-1">Upload a scanned or digital signature</p>
                    <p className="text-xs text-gray-500 mb-4">Transparent PNG recommended (JPG/WebP also supported, max 5MB)</p>
                    <label className="inline-flex items-center px-5 py-2.5 rounded-lg bg-primary text-white text-xs font-semibold cursor-pointer hover:bg-primaryDark transition-colors">
                      {uploadingAsset === "signature" ? "Uploading..." : "Choose Signature File"}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        disabled={uploadingAsset === "signature"}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleAssetUpload("signature", file);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </div>
                ) : (
                  <SignaturePad
                    key={activeProfileKey}
                    isSaving={uploadingAsset === "signature"}
                    onSave={(file) => handleAssetUpload("signature", file)}
                  />
                )}
              </div>
            </div>
          )}

          {/* TAB 3: TITLES & OFFICE DETAILS */}
          {activeTab === "content" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="receiptTitle" className="block text-xs font-semibold text-ink mb-1">
                    Receipt Heading Title
                  </label>
                  <input
                    id="receiptTitle"
                    type="text"
                    value={form.receiptTitle || ""}
                    onChange={(e) => handleField("receiptTitle", e.target.value)}
                    className="w-full h-11 px-3 text-sm border border-gray rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="thankYouHeading" className="block text-xs font-semibold text-ink mb-1">
                    Thank You Heading
                  </label>
                  <input
                    id="thankYouHeading"
                    type="text"
                    value={form.thankYouHeading || ""}
                    onChange={(e) => handleField("thankYouHeading", e.target.value)}
                    className="w-full h-11 px-3 text-sm border border-gray rounded-lg"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="footerNote" className="block text-xs font-semibold text-ink mb-1">
                    Footer Note
                  </label>
                  <input
                    id="footerNote"
                    type="text"
                    value={form.footerNote || ""}
                    onChange={(e) => handleField("footerNote", e.target.value)}
                    className="w-full h-11 px-3 text-sm border border-gray rounded-lg"
                  />
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4 space-y-3">
                <h4 className="text-sm font-bold text-ink">
                  Office Header &amp; Contact Details ({activeProfileMeta.label})
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <label htmlFor="orgName" className="block text-xs font-semibold text-ink mb-1">
                      Organization Full Name (supports line breaks)
                    </label>
                    <textarea
                      id="orgName"
                      rows={2}
                      value={form.orgName || ""}
                      onChange={(e) => handleField("orgName", e.target.value)}
                      className="w-full p-2.5 text-sm border border-gray rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="orgShort" className="block text-xs font-semibold text-ink mb-1">
                      Organization Short Name
                    </label>
                    <input
                      id="orgShort"
                      type="text"
                      value={form.orgShort || ""}
                      onChange={(e) => handleField("orgShort", e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-gray rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="phone" className="block text-xs font-semibold text-ink mb-1">
                      Phone Number
                    </label>
                    <input
                      id="phone"
                      type="text"
                      value={form.phone || ""}
                      onChange={(e) => handleField("phone", e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-gray rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="street" className="block text-xs font-semibold text-ink mb-1">
                      Street Address
                    </label>
                    <input
                      id="street"
                      type="text"
                      value={form.street || ""}
                      onChange={(e) => handleField("street", e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-gray rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="city" className="block text-xs font-semibold text-ink mb-1">
                      City / State / Country
                    </label>
                    <input
                      id="city"
                      type="text"
                      value={form.city || ""}
                      onChange={(e) => handleField("city", e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-gray rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-xs font-semibold text-ink mb-1">
                      Primary Email
                    </label>
                    <input
                      id="email"
                      type="text"
                      value={form.email || ""}
                      onChange={(e) => handleField("email", e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-gray rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="email2" className="block text-xs font-semibold text-ink mb-1">
                      Secondary Email
                    </label>
                    <input
                      id="email2"
                      type="text"
                      value={form.email2 || ""}
                      onChange={(e) => handleField("email2", e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-gray rounded-lg"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-gray-200 flex justify-end">
            <Button type="submit" label={`Save ${activeProfileMeta.label}`} loading={isSaving} />
          </div>
        </form>

        {/* Right Live Preview */}
        <div className="xl:col-span-5 xl:sticky xl:top-24 space-y-4">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-ink">Live Preview</h3>
                <p className="text-[11px] text-gray-500">{activeProfileMeta.label}</p>
              </div>
              <Button
                type="button"
                small
                variant="outlined"
                label="Download Sample PDF"
                loading={downloadingPreview}
                onClick={handleDownloadSamplePdf}
              />
            </div>

            <ReceiptPreviewCard settings={form} />

            <p className="text-[11px] text-gray-500 text-center">
              Save changes first so your latest edits appear in the downloaded sample PDF.
            </p>
          </div>
        </div>
      </div>

      {/* Copy Design Modal */}
      <Modal isOpen={copyModalOpen} onClose={() => setCopyModalOpen(false)} title="Copy Design to Other Profiles" showCloseBtn>
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Copy layout, brand colors, logo, and custom template from <strong>{activeProfileMeta.label}</strong> to:
          </p>
          <div className="space-y-2">
            {PROFILE_LIST.filter((p) => p.key !== activeProfileKey).map((profile) => {
              const checked = copyTargets.includes(profile.key);
              return (
                <label
                  key={profile.key}
                  className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-50"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) =>
                      setCopyTargets((prev) =>
                        e.target.checked ? [...prev, profile.key] : prev.filter((k) => k !== profile.key)
                      )
                    }
                    className="rounded text-primary focus:ring-primary"
                  />
                  <div>
                    <p className="text-sm font-semibold text-ink">{profile.label}</p>
                    <p className="text-xs text-gray-500">{profile.shortBadge}</p>
                  </div>
                </label>
              );
            })}
          </div>
          <label className="flex items-center gap-2.5 text-xs font-semibold text-ink pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={copyIncludeSignature}
              onChange={(e) => setCopyIncludeSignature(e.target.checked)}
              className="rounded text-primary focus:ring-primary"
            />
            Also overwrite signatory name, title &amp; signature image on selected profiles
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outlined" label="Cancel" onClick={() => setCopyModalOpen(false)} />
            <Button label="Copy Design" loading={isCopying} onClick={handleConfirmCopy} />
          </div>
        </div>
      </Modal>

      <ConfirmationModal
        isOpen={confirmReset}
        onClose={() => setConfirmReset(false)}
        icon={icons.refresh}
        title={`Reset ${activeProfileMeta.label}?`}
        subtitle="This will restore this profile's colors, layout, titles, office details, and signatory info back to CMDA defaults."
        mainAction={handleReset}
        mainActionText="Reset"
        mainActionLoading={isResetting}
        subAction={() => setConfirmReset(false)}
        subActionText="Cancel"
      />
    </div>
  );
};

export default ReceiptSettings;
