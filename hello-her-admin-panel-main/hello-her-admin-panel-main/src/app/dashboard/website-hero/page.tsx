"use client";

import useFetch from "@/hooks/useFetch";
import { endpoints } from "@/data/endpoints";
import AuthGuard from "@/components/AuthGuard";
import Loader from "@/components/common/Loader";
import Wrapper from "@/components/common/Wrapper";
import TableComponent from "@/components/common/Table";

const columns = [
  { key: "_id", label: "Hero ID" },
  {
    key: "title",
    label: "Hero & Image",
    image: true,
    imageWithKey: "image",
    sortable: true,
  },
  { key: "tagline", label: "Tagline" },
  { key: "primaryButtonText", label: "Primary CTA" },
  {
    key: "isActive",
    label: "Is Active",
    isMultiPurpose: true,
    multiPurposeProps: { type: "label" },
  },
  { key: "createdAt", label: "Created On", sortable: true, isDateTime: true },
  { key: "updatedAt", label: "Updated On", sortable: true, isDateTime: true },
];

const filterOptions = [
  { label: "Headline", value: "title" },
  { label: "Tagline", value: "tagline" },
  { label: "Is Active", value: "isActive" },
];

const Page: React.FC = () => {
  const formType = "Website Hero";
  const { data, loading, error } = useFetch(endpoints[formType]?.url);
  const updatedData = data?.data?.result;
  const paginationData = data?.data?.pagination;
  const operationsAllowed = endpoints[formType]?.operations;

  if (loading && !updatedData && !error) return <Loader />;

  return (
    <AuthGuard>
      <Wrapper>
        <TableComponent
          type={formType}
          columns={columns}
          data={updatedData}
          filterOptions={filterOptions}
          pagination_data={paginationData}
          operationsAllowed={operationsAllowed}
        />
      </Wrapper>
    </AuthGuard>
  );
};

export default Page;
