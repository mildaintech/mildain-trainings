"use client";

import React from "react";
import ExamDetailsTab from "@/app/(dashboard)/admin/courses/[id]/components/ExamDetailsTab";

export default function SubcategoryExamDetailsTab({
  formData,
  setFormData,
}: {
  formData: any;
  setFormData: any;
}) {
  return <ExamDetailsTab formData={formData} setFormData={setFormData} />;
}
