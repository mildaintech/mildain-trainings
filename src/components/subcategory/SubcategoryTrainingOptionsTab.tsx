"use client";

import React from "react";
import TrainingOptionsTab from "@/app/(dashboard)/admin/courses/[id]/components/TrainingOptionsTab";

export default function SubcategoryTrainingOptionsTab({
  formData,
  setFormData,
}: {
  formData: any;
  setFormData: any;
}) {
  return <TrainingOptionsTab formData={formData} setFormData={setFormData} />;
}
