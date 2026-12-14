import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { CustomerFormClient } from "@/components/admin/CustomerFormClient";

export default function NewCustomerPage() {
  return (
    <div className="max-w-3xl space-y-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-label-sm text-label-sm text-warm-grey">
        <Link href="/admin/customers" className="hover:text-primary transition-colors">
          Customers
        </Link>
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
        <span className="text-deep-brown font-medium">Add New Customer</span>
      </nav>

      <div>
        <h1 className="font-headline-md text-headline-md text-deep-brown">
          Add New Customer
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant mt-1">
          A permanent, unique Customer ID will be generated automatically. Duplicate phone numbers and similar names are flagged before saving.
        </p>
      </div>

      <div className="bg-cream-surface border border-light-sand rounded-xl p-6">
        <CustomerFormClient mode="create" />
      </div>
    </div>
  );
}
