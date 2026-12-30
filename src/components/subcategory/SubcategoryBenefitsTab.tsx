"use client";

import React from "react";
import BenefitsTab from "@/app/(dashboard)/admin/courses/[id]/components/BenefitsTab";

export default function SubcategoryBenefitsTab({
  formData,
  setFormData,
}: {
  formData: any;
  setFormData: any;
}) {
  return <BenefitsTab formData={formData} setFormData={setFormData} />;
}
