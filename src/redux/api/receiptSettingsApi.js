import api from "./api";

const receiptSettingsApi = api.injectEndpoints({
  endpoints: (build) => ({
    getReceiptSettings: build.query({
      query: () => ({ url: "/admin/receipt-settings" }),
      transformResponse: (response) => response.data,
      providesTags: ["RECEIPT_SETTINGS"],
    }),
    updateReceiptSettings: build.mutation({
      query: ({ profile, body }) => ({
        url: "/admin/receipt-settings",
        params: { profile },
        method: "PATCH",
        body,
      }),
      transformResponse: (response) => response.data,
      invalidatesTags: ["RECEIPT_SETTINGS"],
    }),
    uploadReceiptAsset: build.mutation({
      query: ({ profile, assetType, file }) => {
        const formData = new FormData();
        formData.append("file", file);
        return {
          url: `/admin/receipt-settings/upload/${assetType}`,
          params: { profile },
          method: "POST",
          body: formData,
        };
      },
      transformResponse: (response) => response.data,
      invalidatesTags: ["RECEIPT_SETTINGS"],
    }),
    removeReceiptAsset: build.mutation({
      query: ({ profile, assetType }) => ({
        url: `/admin/receipt-settings/asset/${assetType}`,
        params: { profile },
        method: "DELETE",
      }),
      transformResponse: (response) => response.data,
      invalidatesTags: ["RECEIPT_SETTINGS"],
    }),
    copyReceiptDesign: build.mutation({
      query: (body) => ({
        url: "/admin/receipt-settings/copy-design",
        method: "POST",
        body,
      }),
      transformResponse: (response) => response.data,
      invalidatesTags: ["RECEIPT_SETTINGS"],
    }),
    resetReceiptSettings: build.mutation({
      query: (profile) => ({
        url: "/admin/receipt-settings/reset",
        params: { profile },
        method: "POST",
      }),
      transformResponse: (response) => response.data,
      invalidatesTags: ["RECEIPT_SETTINGS"],
    }),
  }),
});

export const {
  useGetReceiptSettingsQuery,
  useUpdateReceiptSettingsMutation,
  useUploadReceiptAssetMutation,
  useRemoveReceiptAssetMutation,
  useCopyReceiptDesignMutation,
  useResetReceiptSettingsMutation,
} = receiptSettingsApi;

export default receiptSettingsApi;
