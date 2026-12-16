"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { endpoints } from "@/data/endpoints";
import { Fetch, Post, Put } from "@/hooks/apiUtils";
import { websiteHeroFormFields } from "../formtype/general";
import DynamicForm from "@/components/common/DynamicForm";
import {
  evaluateBooleanInput,
  flattenOneLevelPreserveKeys,
  populateFormData,
  populateFormFields,
} from "@/hooks/general";

interface WebsiteHeroFormProps {
  data?: any;
  onClose?: any;
  formType: any;
  setPaginate?: any;
  setFilteredData?: any;
}

const WebsiteHeroForm: React.FC<WebsiteHeroFormProps> = (props: any) => {
  const data = props.data || {};
  const formType = props.formType;
  const [submitting, setSubmitting] = useState(false);

  const formField = data?._id
    ? populateFormFields(websiteHeroFormFields, data)
    : websiteHeroFormFields;

  const [formData, setFormData] = useState<any>(
    data?._id
      ? populateFormData(websiteHeroFormFields, flattenOneLevelPreserveKeys(data))
      : {
          primaryButtonText: "Start Talking",
          primaryButtonUrl: "contact.html",
          secondaryButtonText: "Join as a Listener",
          secondaryButtonUrl: "join_a_listener.html",
          isActive: "active",
        }
  );

  const makeApiCall = async (updatedData: any) => {
    try {
      const payload =
        updatedData instanceof FormData ? updatedData : { ...updatedData };

      if (payload instanceof FormData) {
        const activeVal = payload.get("isActive");
        const normalizedActive =
          typeof activeVal === "string" ? activeVal : undefined;
        payload.set(
          "isActive",
          evaluateBooleanInput(normalizedActive) ? "active" : "inactive"
        );
      } else {
        payload.isActive = evaluateBooleanInput(payload.isActive)
          ? "active"
          : "inactive";
      }

      const url = `${endpoints[formType].url}${
        !data?._id ? "" : "/" + data._id
      }`;

      setSubmitting(true);
      const response: any = data?._id
        ? await Put(url, payload, 20000)
        : await Post(url, payload, 20000);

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
      toast.error(error?.message || "Failed to save website hero");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h2 className="text-xl pb-4 font-semibold text-gray-800">
        {data?._id ? "Edit Website Hero Section" : "Add Website Hero Section"}
      </h2>
      <DynamicForm
        id={data?._id}
        fields={formField}
        returnAs="formData"
        formData={formData}
        submitting={submitting}
        onClose={props?.onClose}
        setFormData={setFormData}
        makeApiCall={makeApiCall}
      />
    </div>
  );
};

export default WebsiteHeroForm;
