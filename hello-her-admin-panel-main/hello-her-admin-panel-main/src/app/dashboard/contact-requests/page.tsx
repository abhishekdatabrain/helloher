"use client";

import useFetch from "@/hooks/useFetch";
import { endpoints } from "@/data/endpoints";
import AuthGuard from "@/components/AuthGuard";
import Loader from "@/components/common/Loader";
import Wrapper from "@/components/common/Wrapper";
import TableComponent from "@/components/common/Table";

const columns = [
  { key: "_id", label: "Inquiry ID" },
  { key: "senderName", label: "Full Name", sortable: true },
  { key: "senderEmail", label: "Email Address", sortable: true },
  { key: "senderMobile", label: "Contact No", sortable: true },
  { key: "query", label: "Message" },
  {
    key: "status",
    label: "Status",
    isMultiPurpose: true,
    multiPurposeProps: { type: "label" },
    sortable: true,
  },
  { key: "createdAt", label: "Received On", isDateTime: true, sortable: true },
];

const filterOptions = [
  { label: "Name", value: "senderName" },
  { label: "Email", value: "senderEmail" },
  { label: "Contact No", value: "senderMobile" },
  { label: "Message", value: "query" },
  { label: "Status", value: "status" },
];

const Page: React.FC = () => {
  const formType = "Contact Inquiries";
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
