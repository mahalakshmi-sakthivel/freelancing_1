"use client";

import * as React from "react";
import { Dialog } from "@/components/ui/Dialog";
import { EnquiryForm } from "./EnquiryForm";

export function EnquiryModal({
  open,
  garmentName,
  onClose,
}: {
  open: boolean;
  garmentName: string;
  onClose: () => void;
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={garmentName ? `Enquire — ${garmentName}` : "Bespoke Consultation"}
      description="Share your preferred contact method and garment notes."
      maxWidthClass="max-w-xl"
    >
      <EnquiryForm defaultService={garmentName} />
    </Dialog>
  );
}
