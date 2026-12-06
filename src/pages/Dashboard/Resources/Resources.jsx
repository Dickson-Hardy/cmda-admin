import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import ItemCard from "~/components/Dashboard/ItemCard/ItemCard";
import Button from "~/components/Global/Button/Button";
import Select from "~/components/Global/FormElements/Select/Select";
import TextInput from "~/components/Global/FormElements/TextInput/TextInput";
import MiniPagination from "~/components/Global/MiniPagination/MiniPagination";
import Modal from "~/components/Global/Modal/Modal";
import Loading from "~/components/Global/Loading/Loading";
import PageHeader from "~/components/Global/PageHeader/PageHeader";
import { useCreateResourceMutation, useGetAllResourcesQuery, useGetResourceStatsQuery } from "~/redux/api/resourcesApi";
import convertToCapitalizedWords from "~/utilities/convertToCapitalizedWords";
import formatDate from "~/utilities/fomartDate";

const Resources = () => {
  const [perPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const {
    data: allResources,
    isLoading,
    isError,
    refetch,
  } = useGetAllResourcesQuery({ limit: perPage, page: currentPage });
  const [createResource, { isLoading: isCreating }] = useCreateResourceMutation();
  const { data: stats } = useGetResourceStatsQuery();

  const resourceStats = useMemo(
    () => ({
      total: stats?.totalResources,
      newsletters: stats?.totalNewsletters,
      articles: stats?.totalArticles,
      webinars: stats?.totalWebinars,
      others: stats?.totalOthers,
    }),
    [stats]
  );

  const [openCreate, setOpenCreate] = useState(false);
  const {
    register,
    control,
    reset,
    formState: { errors },
    handleSubmit,
  } = useForm({ mode: "all" });

  const onSubmit = (payload) => {
    createResource(payload)
      .unwrap()
      .then(() => {
        reset();
        setOpenCreate(false);
        toast.success("Resource created successfully");
      })
      .catch((error) => {
        toast.error(error?.data?.message || "Failed to create resource");
      });
  };

  return (
    <div>
      <PageHeader
        title="Resources"
        subtitle="Manage all resources created from wordpress and youtube links"
        action={() => setOpenCreate(true)}
        actionLabel="Create Resource"
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mt-6">
        {Object.entries(resourceStats).map(([key, value]) => (
          <div key={key} className="p-4 bg-white rounded-xl shadow-sm">
            <h4 className="uppercase text-xs font-medium text-gray mb-3">{convertToCapitalizedWords(key)}</h4>
            <p className="font-bold text-lg">{value || 0}</p>
          </div>
        ))}
      </div>

      <section className="my-8">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loading height={48} width={48} className="text-primary" />
          </div>
        ) : isError ? (
          <div className="text-center py-10 bg-white rounded-xl border border-gray-200 p-6">
            <p className="text-error font-medium mb-3">Failed to load resources.</p>
            <Button label="Retry" variant="outlined" onClick={() => refetch()} />
          </div>
        ) : !allResources?.items?.length ? (
          <p className="text-center py-10 text-gray-500">No resources found.</p>
        ) : null}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {allResources?.items?.map((res) => (
            <Link key={res.slug} to={`/resources/${encodeURIComponent(res.slug)}`}>
              <ItemCard
                image={res?.featuredImage}
                title={res.title}
                category={res?.category}
                dateTime={formatDate(res.createdAt).date}
              />
            </Link>
          ))}
        </div>
        {allResources?.meta?.totalItems > 0 && (
          <MiniPagination
            itemsPerPage={perPage}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            totalItems={allResources?.meta?.totalItems}
            totalPages={allResources?.meta?.totalPages}
          />
        )}
      </section>

      {/*  */}
      <Modal isOpen={openCreate} maxWidth={400} onClose={() => setOpenCreate(false)} title="Add New Resource">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Select
            options={["Article", "Newsletter", "Webinar", "Others"].map((x) => ({ label: x, value: x }))}
            label="category"
            control={control}
            errors={errors}
            required="Please select a category"
          />
          <TextInput
            label="sourceUrl"
            register={register}
            errors={errors}
            required
            rules={{
              pattern: {
                value: /^https?:\/\/.+/i,
                message: "Please enter a valid URL starting with http:// or https://",
              },
            }}
          />
          <Button label="Create New Resource" loading={isCreating} large type="submit" className="w-full" />
        </form>
      </Modal>
    </div>
  );
};

export default Resources;
