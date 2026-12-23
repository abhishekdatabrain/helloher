"use client";

import { toast } from "react-toastify";
import { useEffect, useState } from "react";
import { endpoints } from "@/data/endpoints";
import { faqFormFields } from "../formtype/general";
import { Fetch, Post, Put } from "@/hooks/apiUtils";
import DynamicForm from "@/components/common/DynamicForm";
import {
  evaluateBooleanInput,
  populateFormData,
  populateFormFields,
  getSelectFormattedData,
  flattenOneLevelPreserveKeys,
} from "@/hooks/general";

interface FaqFormProps {
  data?: any;
  onClose?: any;
  formType: any;
  setPaginate?: any;
  setFilteredData?: any;
}

const FaqForm: React.FC<FaqFormProps> = (props: any) => {
  const data = props.data;
  const formType = props.formType;
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formField, setFormField] = useState(
    data._id ? populateFormFields(faqFormFields, data) : faqFormFields
  );

  const [formData, setFormData] = useState<any>(() => {
    if (!data?._id) return { isActive: "Active" };
    const populated: Record<string, any> = populateFormData(
      faqFormFields,
      flattenOneLevelPreserveKeys(data)
    );
    return {
      ...populated,
      category: data?.category?._id || data?.category || populated?.category || "",
      isActive: evaluateBooleanInput(data?.isActive) ? "Active" : "Inactive",
    };
  });

  useEffect(() => {
    const fetchCategrory = async () => {
      try {
        const url = endpoints["FAQ Category"]?.url || "api/faq/category";
        const params = { limit: 5000, page: 1 };
        const response: any = await Fetch(url, params, 5000, true, false);
        if (response.success && response?.data?.result.length > 0) {
          const selectData = getSelectFormattedData(response?.data?.result);
          setFormField((prev: any[]) =>
            prev.map((obj: any) =>
              obj.name === "category" ? { ...obj, options: selectData } : obj
            )
          );
        }
      } catch (error) {
        console.log("Error: ", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCategrory();
    // eslint-disable-next-line
  }, []);

  const makeApiCall = async (updatedData: any) => {
    try {
      const url = `${endpoints[formType].url}${!data._id ? "" : "/" + data._id
        }`;

      setSubmitting(true);
      const payload = {
        ...updatedData,
        isActive: evaluateBooleanInput(updatedData?.isActive),
      };
      const response: any = data._id
        ? await Put(url, payload)
        : await Post(url, payload);

      if (response.success) {
        const fetchUrl = `${endpoints[formType].url}`;
        const resp: any = await Fetch(fetchUrl, {}, 5000, true, false);
        if (resp?.success) props?.setFilteredData(resp?.data?.result);
        if (resp?.success && resp?.data?.pagination)
          props?.setPaginate(resp?.data?.pagination);
        props.onClose?.();
      } else return toast.error("Something went wrong!");
    } catch (error) {
      console.log("Error: ", error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h2 className="text-xl pb-4 font-semibold text-gray-800">
        {data?._id ? "Edit FAQs Details" : "Add New FAQs"}
      </h2>
      {!loading && (
        <DynamicForm
          id={data._id}
          returnAs="object"
          fields={formField}
          formData={formData}
          submitting={submitting}
          onClose={props?.onClose}
          setFormData={setFormData}
          makeApiCall={makeApiCall}
        />
      )}
    </div>
  );
};

export default FaqForm;
