"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { endpoints } from "@/data/endpoints";
import { Fetch, Put } from "@/hooks/apiUtils";
import DynamicForm from "@/components/common/DynamicForm";
import { contactInquiryFormFields } from "../formtype/general";
import { populateFormData, populateFormFields } from "@/hooks/general";

interface ContactInquiryFormProps {
  data?: any;
  onClose?: any;
  formType: any;
  setPaginate?: any;
  setFilteredData?: any;
}

const ContactInquiryForm: React.FC<ContactInquiryFormProps> = (props: any) => {
  const data = props.data || {};
  const formType = props.formType;
  const [submitting, setSubmitting] = useState(false);

  const formField = data?._id
    ? populateFormFields(contactInquiryFormFields, data)
    : contactInquiryFormFields;

  const [formData, setFormData] = useState<any>(
    data?._id
      ? populateFormData(contactInquiryFormFields, data)
      : { status: "pending" }
  );

  const makeApiCall = async (updatedData: any) => {
    try {
      if (!data?._id) return;

      const status = String(updatedData?.status ?? "pending").toLowerCase();
      const url = `${endpoints[formType].url}/${data._id}`;

      setSubmitting(true);
      const response: any = await Put(url, { status });

      if (response?.success) {
        const resp: any = await Fetch(
          endpoints[formType].url,
          {},
          5000,
          true,
          false
        );
        if (resp?.success) props?.setFilteredData?.(resp?.data?.result);
        if (resp?.success && resp?.data?.pagination) {
          props?.setPaginate?.(resp?.data?.pagination);
        }
        props.onClose?.();
      } else {
        toast.error(response?.message || "Something went wrong!");
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to update inquiry status");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h2 className="text-xl pb-4 font-semibold text-gray-800">
        Update Contact Inquiry Status
      </h2>
      <DynamicForm
        id={data?._id}
        fields={formField}
        formData={formData}
        submitting={submitting}
        onClose={props?.onClose}
        setFormData={setFormData}
        makeApiCall={makeApiCall}
      />
    </div>
  );
};

export default ContactInquiryForm;
