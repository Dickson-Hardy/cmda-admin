const ReceiptPreviewCard = ({ settings }) => {
  const isGlobal = settings?.region === "global";
  const isDonation = settings?.purpose === "donation";
  const layout = settings?.layoutTemplate || "classic";
  const primary = settings?.primaryColor || (isGlobal ? "#0E05A1" : "#6f1d46");
  const accent = settings?.accentColor || "#009246";
  const titleText = settings?.receiptTitle || (isDonation ? "DONATION RECEIPT" : "SUBSCRIPTION RECEIPT");

  const org = {
    name:
      settings?.orgName ||
      (isGlobal
        ? "CHRISTIAN MEDICAL\nAND DENTAL ASSOCIATION\nOF NIGERIA GLOBAL NETWORK"
        : "CHRISTIAN MEDICAL\nAND DENTAL ASSOCIATION\nOF NIGERIA"),
    short: settings?.orgShort || (isGlobal ? "(CMDA NIGERIA-GLOBAL NETWORK)" : "(CMDA NIGERIA)"),
    street: settings?.street || (isGlobal ? "1928 Woodlawn Drive," : "Wholeness House Gwagwalada,"),
    city: settings?.city || (isGlobal ? "Woodlawn, Maryland, 21207." : "FCT, Nigeria."),
    phone: settings?.phone || (isGlobal ? "+1 (443) 557 4199" : "+234 803 304 3290"),
    email: settings?.email || (isGlobal ? "give@cmdanigeriaglobal.org," : "office@cmdanigeria.org,"),
    email2: settings?.email2 || (isGlobal ? "info@cmdanigeriaglobal.org" : "info@cmdanigeria.org"),
  };

  const currency = isGlobal ? "$" : "NGN";
  const today = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" });
  const shortDate = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "2-digit" });

  const items = isDonation
    ? [
        { date: shortDate, description: "Medical Missions & Outreach", amount: `${currency} ${isGlobal ? "150" : "30,000"}` },
        { date: shortDate, description: "Student Fellowship Support", amount: `${currency} ${isGlobal ? "100" : "20,000"}` },
      ]
    : [
        {
          date: shortDate,
          description: isGlobal ? "Global Network Annual Subscription" : "Annual Membership Subscription",
          amount: `${currency} ${isGlobal ? "120" : "25,000"}`,
        },
        { date: "Expiry:", description: `31/12/${new Date().getFullYear()}`, amount: "Annual", isMeta: true },
      ];

  const totalText = isDonation
    ? `${currency} ${isGlobal ? "250" : "50,000"}`
    : `${currency} ${isGlobal ? "120" : "25,000"}`;

  return (
    <div className="relative bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden text-ink select-none">
      {settings?.backgroundTemplateUrl && (
        <img
          src={settings.backgroundTemplateUrl}
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none"
        />
      )}

      <div className="relative z-10 flex flex-col min-h-[620px]">
        {layout === "modern" ? (
          <div>
            <div style={{ backgroundColor: primary }} className="px-6 py-5 text-white flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                {settings?.showLogo && settings?.logoUrl && (
                  <img
                    src={settings.logoUrl}
                    alt="Receipt logo"
                    className="h-12 w-12 object-contain bg-white/95 rounded-md p-1 shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <h4 className="font-extrabold text-lg leading-tight tracking-tight">{titleText}</h4>
                  <p className="text-[10px] opacity-90 mt-0.5">{org.short}</p>
                </div>
              </div>
              <div className="text-right text-[9px] font-bold leading-tight whitespace-pre-line max-w-[160px] shrink-0">
                {org.name}
              </div>
            </div>
            <div style={{ backgroundColor: accent }} className="h-1.5 w-full" />
          </div>
        ) : layout === "minimal" ? (
          <div>
            <div style={{ backgroundColor: primary }} className="h-1.5 w-full" />
            <div className="px-6 pt-5 pb-4 border-b border-gray-200 flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                {settings?.showLogo && settings?.logoUrl && (
                  <img src={settings.logoUrl} alt="Receipt logo" className="h-11 w-11 object-contain shrink-0" />
                )}
                <h4 style={{ color: primary }} className="font-extrabold text-lg leading-tight">
                  {titleText}
                </h4>
              </div>
              <div className="text-right text-[8.5px] font-semibold text-gray-700 leading-tight max-w-[160px]">
                <p className="whitespace-pre-line">{org.name}</p>
                <p className="text-[7.5px] text-gray-500 mt-0.5">{org.short}</p>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ backgroundColor: primary }} className="h-3.5 w-full" />
            <div className="px-6 pt-5 pb-2 flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                {settings?.showLogo && settings?.logoUrl && (
                  <img src={settings.logoUrl} alt="Receipt logo" className="h-11 w-11 object-contain shrink-0" />
                )}
                <h4 className="font-extrabold text-xl leading-tight text-black">{titleText}</h4>
              </div>
              <div className="text-right text-[8.5px] font-bold text-black leading-tight max-w-[160px]">
                <p className="whitespace-pre-line">{org.name}</p>
                <p className="text-[7.5px] mt-1">{org.short}</p>
              </div>
            </div>
          </div>
        )}

        <div className="px-6 py-4 flex-1 flex flex-col">
          <div className="space-y-1.5 text-xs mb-5">
            <div className="flex items-center gap-2">
              <span className="font-bold">Date:</span>
              <span className="border-b border-black/70 min-w-[90px] pb-0.5">{today}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold">No. Invoice:</span>
              <span className="border-b border-black/70 min-w-[140px] pb-0.5">
                {isGlobal
                  ? isDonation
                    ? "CMDA-GLB-DON-001"
                    : "CMDA-GLB-SUB-001"
                  : isDonation
                    ? "CMDA-NG-DON-001"
                    : "CMDA-NG-SUB-001"}
              </span>
            </div>
          </div>

          <div className="flex items-start justify-between gap-3 mb-5">
            <div>
              <h5
                style={{ color: layout === "minimal" ? primary : "#000000" }}
                className="font-extrabold text-xs uppercase tracking-wide"
              >
                {isDonation ? "PAYEE DETAILS" : "MEMBER DETAILS"}
              </h5>
              <p className="font-bold text-sm mt-1">Dr. Samuel Adeyemi</p>
              <p className="text-xs text-gray-700">samuel.adeyemi@example.org</p>
              {!isDonation && (
                <p className="text-[10px] text-gray-500 mt-0.5">
                  Member ID: CMDA-DOC-2026 | {isGlobal ? "GlobalNetwork | UK/Europe" : "Doctor | Lagos Chapter"}
                </p>
              )}
            </div>
            <span
              style={{ backgroundColor: accent }}
              className="px-4 py-1 rounded text-white text-[10px] font-bold uppercase tracking-wider shrink-0"
            >
              PAID
            </span>
          </div>

          <div className="border border-gray-300 rounded-sm overflow-hidden mb-6 text-xs">
            <div
              style={{
                backgroundColor: layout === "minimal" ? "#F3F4F6" : accent,
                color: layout === "minimal" ? "#111827" : "#FFFFFF",
              }}
              className="grid grid-cols-12 px-3 py-2 font-bold text-[11px]"
            >
              <span className="col-span-3">Date</span>
              <span className="col-span-6 text-center">Item Description</span>
              <span className="col-span-3 text-right">Amount</span>
            </div>
            {items.map((item, idx) => (
              <div
                key={idx}
                className={`grid grid-cols-12 px-3 py-2 border-t border-gray-300 ${
                  item.isMeta ? "font-normal text-[10.5px] text-gray-700" : "font-semibold text-[11px]"
                }`}
              >
                <span className="col-span-3">{item.date}</span>
                <span className="col-span-6 text-center">{item.description}</span>
                <span className="col-span-3 text-right">{item.amount}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4 items-start mt-auto">
            <div>
              <h5
                style={{ color: layout === "minimal" ? primary : "#000000" }}
                className="font-black text-xl tracking-tight"
              >
                {settings?.thankYouHeading || "THANK YOU!"}
              </h5>
              <div className="text-[9.5px] font-semibold text-gray-800 space-y-0.5 mt-3 leading-snug">
                <p>Address - {org.street}</p>
                <p>{org.city}</p>
                <p>Phone - {org.phone}</p>
                <p>Email - {org.email}</p>
                <p>{org.email2}</p>
              </div>
            </div>

            <div className="flex flex-col items-end">
              <div className="bg-[#efebe7] border border-[#2c2c2c] px-3 py-2 w-full max-w-[165px]">
                <p className="text-[11px] font-bold">Total:</p>
                <p className="text-base font-extrabold mt-0.5">{totalText}</p>
              </div>

              <div className="mt-6 w-full max-w-[175px] text-center">
                <div className="h-12 flex items-end justify-center mb-1">
                  {settings?.showSignatureImage && settings?.signatureUrl && (
                    <img
                      src={settings.signatureUrl}
                      alt="Authorized signature"
                      className="max-h-12 max-w-[150px] object-contain"
                    />
                  )}
                </div>
                <div className="border-t border-[#2c2c2c] pt-1">
                  <p className="text-xs italic font-medium text-black">
                    {settings?.signatoryName || "Dr. Jane Uche-Ejekwu"}
                  </p>
                  {settings?.signatoryTitle && (
                    <p className="text-[9.5px] text-gray-600">{settings.signatoryTitle}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {settings?.footerNote && (
            <p className="text-[9px] text-gray-500 text-center mt-5">{settings.footerNote}</p>
          )}
        </div>

        {layout === "minimal" ? (
          <div style={{ backgroundColor: primary }} className="h-2 w-full" />
        ) : (
          <div>
            <div style={{ backgroundColor: accent }} className="h-3 w-full" />
            <div style={{ backgroundColor: primary }} className="h-3 w-full" />
          </div>
        )}
      </div>
    </div>
  );
};

export default ReceiptPreviewCard;
