"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { endpoints } from "@/data/endpoints";
import { Fetch, Post, Put } from "@/hooks/apiUtils";
import DynamicForm from "@/components/common/DynamicForm";
import { privacyPolicyFormType } from "../formtype/general";
import {
  flattenOneLevelPreserveKeys,
  populateFormData,
  populateFormFields,
} from "@/hooks/general";

interface PrivacyPolicyFormProps {
  data?: any;
  onClose?: any;
  formType: any;
  setPaginate?: any;
  setFilteredData?: any;
}

const PrivacyPolicyForm: React.FC<PrivacyPolicyFormProps> = (props: any) => {
  const data = props.data || {};
  const formType = props.formType;
  const [submitting, setSubmitting] = useState(false);

  const formField = data?._id
    ? populateFormFields(privacyPolicyFormType, flattenOneLevelPreserveKeys(data))
    : privacyPolicyFormType;

  const [formData, setFormData] = useState<any>(
    data?._id
      ? populateFormData(
          privacyPolicyFormType,
          flattenOneLevelPreserveKeys(data)
        )
      : { title: "Privacy Policy", status: "ACTIVE" }
  );

  const makeApiCall = async (updatedData: any) => {
    try {
      const title = String(updatedData?.title ?? "").trim();
      const content = String(updatedData?.content ?? "").trim();

      if (!title || !content) {
        return toast.warn("Title and content are required");
      }

      const metaTitle = String(updatedData?.["seo.metaTitle"] ?? updatedData?.seo?.metaTitle ?? "").trim();
      const metaDescription = String(
        updatedData?.["seo.metaDescription"] ?? updatedData?.seo?.metaDescription ?? ""
      ).trim();

      const payload: Record<string, any> = {
        title,
        content,
        status: updatedData?.status === "INACTIVE" ? "INACTIVE" : "ACTIVE",
        image: String(updatedData?.image ?? "").trim() || undefined,
      };

      if (metaTitle || metaDescription) {
        payload.seo = {
          ...(metaTitle ? { metaTitle } : {}),
          ...(metaDescription ? { metaDescription } : {}),
        };
      }

      const url = `${endpoints[formType].url}${
        !data?._id ? "" : "/" + data._id
      }`;

      setSubmitting(true);
      const response: any = data?._id
        ? await Put(url, payload)
        : await Post(url, payload);

      if (response?.success) {
        const fetchUrl = `${endpoints[formType].url}`;
        const resp: any = await Fetch(fetchUrl, {}, 5000, true, false);
        if (resp?.success) props?.setFilteredData?.(resp?.data?.result);
        if (resp?.success && resp?.data?.pagination) {
          props?.setPaginate?.(resp?.data?.pagination);
        }
        props.onClose?.();
      } else {
        toast.error(response?.message || "Something went wrong!");
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to save privacy policy");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h2 className="text-xl pb-4 font-semibold text-gray-800">
        {data?._id ? "Edit Privacy Policy (API)" : "Create Privacy Policy (API)"}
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

export default PrivacyPolicyForm;
