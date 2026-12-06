import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DOMPurify from "dompurify";
import { toast } from "react-toastify";
import BackButton from "~/components/Global/BackButton/BackButton";
import Button from "~/components/Global/Button/Button";
import ConfirmationModal from "~/components/Global/ConfirmationModal/ConfirmationModal";
import {
  useDeleteResourceBySlugMutation,
  useGetResourceBySlugQuery,
  useUpdateResourceBySlugMutation,
} from "~/redux/api/resourcesApi";
import formatDate from "~/utilities/fomartDate";
import { extractYouTubeVideoId, getYouTubeEmbedUrl, getYouTubeWatchUrl, isYouTubeUrl } from "~/utilities/youtube";

const SingleResource = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { data: singleRes } = useGetResourceBySlugQuery(slug, { skip: !slug });
  const [updateResource, { isLoading }] = useUpdateResourceBySlugMutation();
  const [deleteResource, { isLoading: isDeleting }] = useDeleteResourceBySlugMutation();
  const [openDelete, setOpenDelete] = useState(false);

  const handleUpdate = () => {
    updateResource(slug)
      .unwrap()
      .then(() => {
        toast.success("Resource has been updated from " + singleRes?.sourceUrl);
      });
  };

  const handleDelete = () => {
    deleteResource(slug)
      .unwrap()
      .then(() => {
        navigate("/resources");
        toast.success("Resource has been DELETED successfully");
      });
  };

  const youtubeVideoId = extractYouTubeVideoId(singleRes?.sourceUrl, singleRes?.slug || slug);
  const showYouTubePlayer =
    Boolean(youtubeVideoId) &&
    (["webinar", "others", "video"].includes(singleRes?.category?.toLowerCase()) ||
      isYouTubeUrl(singleRes?.sourceUrl));
  const youtubeEmbedUrl = getYouTubeEmbedUrl(youtubeVideoId);
  const youtubeWatchUrl = getYouTubeWatchUrl(youtubeVideoId, singleRes?.sourceUrl);

  return (
    <div>
      <BackButton label="Back to Resources" to="/resources" />

      <section className="bg-white rounded-xl shadow-sm p-6 mt-8">
        <span className="capitalize bg-onTertiary text-tertiary px-4 py-2 rounded-lg text-xs font-semibold mb-4 inline-block">
          {singleRes?.category}
        </span>

        {["Article", "Newsletter"].includes(singleRes?.category) && singleRes?.featuredImage && (
          <img
            src={singleRes.featuredImage}
            alt={singleRes?.title || "Resource image"}
            className="w-full max-h-[400px] object-cover rounded-lg mb-4"
          />
        )}
        <h2 className="font-bold mb-3 text-lg">{singleRes?.title}</h2>
        <div
          id="resource-body"
          className="text-gray-dark mb-6"
          dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(singleRes?.description || "") }}
        />

        {showYouTubePlayer && (
          <div className="mb-8 space-y-2">
            <div className="relative pb-[56.25%] h-0 overflow-hidden rounded-xl bg-black">
              <iframe
                className="absolute top-0 left-0 w-full h-full border-0"
                width="560"
                height="315"
                src={youtubeEmbedUrl}
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                title={singleRes?.title || "CMDA YouTube Resource"}
              />
            </div>
            {youtubeWatchUrl && (
              <div className="flex justify-end">
                <a
                  href={youtubeWatchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Watch on YouTube &rarr;
                </a>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-4 mb-6">
          {singleRes?.tags?.map((tag) => (
            <span key={tag} className="capitalize bg-gray-light px-4 py-2 rounded text-xs font-medium">
              {tag}
            </span>
          ))}
        </div>

        <p className="text-gray text-sm mb-4">
          Posted: <span className="text-ink font-medium">{formatDate(singleRes?.createdAt).dateTime}</span>{" "}
        </p>
        <div className="inline-flex items-center gap-4">
          <img src={singleRes?.author?.avatarUrl} className="size-10 rounded-full bg-onPrimary" />
          <p className="text-base font-semibold">{singleRes?.author?.name}</p>
        </div>

        <div className="flex justify-end gap-6">
          <Button variant="outlined" label="Delete Resource" onClick={() => setOpenDelete(true)} />
          <Button label="Update Resource" onClick={handleUpdate} loading={isLoading} />
        </div>
      </section>

      {/*  */}
      <ConfirmationModal
        isOpen={openDelete}
        onClose={() => setOpenDelete(false)}
        subAction={() => setOpenDelete(false)}
        mainAction={handleDelete}
        mainActionLoading={isDeleting}
        title="Delete Resource"
        subtitle="Are you sure you want to delete this resource?"
      />
    </div>
  );
};

export default SingleResource;
