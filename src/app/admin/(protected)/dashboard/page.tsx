import Link from "next/link";
import {
  Users,
  ShoppingBag,
  Truck,
  CheckCircle2,
  Wallet,
  IndianRupee,
  UserPlus,
  PlusSquare,
  Search,
  MessageSquare,
} from "lucide-react";
import { getDashboardOverview } from "@/features/dashboard/service";
import { formatDisplayDate, formatINR } from "@/lib/utils";
import { OrderStatusBadge } from "@/components/admin/OrderStatusBadge";
import { EmptyState } from "@/components/ui/States";

export default async function DashboardOverviewPage() {
  const data = await getDashboardOverview();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="font-label-sm text-label-sm text-secondary uppercase tracking-wider">
            Studio Operations
          </p>
          <h1 className="font-headline-md text-headline-md text-deep-brown mt-0.5">
            Dashboard Overview
          </h1>
        </div>
        {data.newEnquiriesCount > 0 && (
          <Link
            href="/admin/history"
            className="inline-flex items-center gap-2 px-3 py-1.5 bg-tertiary-fixed border border-light-sand rounded-lg font-label-sm text-label-sm text-deep-brown hover:border-secondary transition-colors"
          >
            <MessageSquare className="h-4 w-4 text-secondary" aria-hidden="true" />
            <span>{data.newEnquiriesCount} New Website Enquiries</span>
          </Link>
        )}
      </div>

      {/* Quick Actions Bar */}
      <section
        aria-label="Quick Actions"
        className="bg-cream-surface border border-light-sand rounded-xl p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-label-sm text-label-sm text-warm-grey">
            Quick Actions
          </span>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/admin/customers/new"
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary-container text-cream-surface rounded-lg font-label-lg text-label-lg hover:bg-primary transition-colors"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>+ Add Customer</span>
            </Link>
            <Link
              href="/admin/orders?new=1"
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary-container text-cream-surface rounded-lg font-label-lg text-label-lg hover:bg-primary transition-colors"
            >
              <PlusSquare className="h-4 w-4" aria-hidden="true" />
              <span>+ Create Order</span>
            </Link>
            <Link
              href="/admin/search"
              className="inline-flex items-center gap-2 px-4 py-2 bg-cream-surface border border-light-sand text-deep-brown rounded-lg font-label-lg text-label-lg hover:bg-soft-beige transition-colors"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Search Customer</span>
            </Link>
            <Link
              href="/admin/payments"
              className="inline-flex items-center gap-2 px-4 py-2 bg-cream-surface border border-light-sand text-deep-brown rounded-lg font-label-lg text-label-lg hover:bg-soft-beige transition-colors"
            >
              <IndianRupee className="h-4 w-4" aria-hidden="true" />
              <span>Record Payment</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 6 KPI Summary Cards */}
      <section
        aria-label="Key Performance Indicators"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4"
      >
        <div className="bg-cream-surface border border-light-sand rounded-xl p-4 flex items-start justify-between">
          <div>
            <p className="font-label-sm text-label-sm text-warm-grey">
              Total Customers
            </p>
            <p className="font-headline-md text-headline-md text-deep-brown tabular-nums mt-1">
              {data.totalCustomers}
            </p>
            <p className="font-caption text-caption text-warm-grey mt-1.5">
              Active non-archived profiles
            </p>
          </div>
          <div className="p-2.5 bg-soft-beige rounded-lg text-primary">
            <Users className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>

        <div className="bg-cream-surface border border-light-sand rounded-xl p-4 flex items-start justify-between">
          <div>
            <p className="font-label-sm text-label-sm text-warm-grey">
              Active Orders
            </p>
            <p className="font-headline-md text-headline-md text-deep-brown tabular-nums mt-1">
              {data.activeOrdersCount}
            </p>
            <p className="font-caption text-caption text-warm-grey mt-1.5">
              Draft, confirmed, in progress &amp; ready
            </p>
          </div>
          <div className="p-2.5 bg-soft-beige rounded-lg text-primary">
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>

        <div className="bg-cream-surface border border-light-sand rounded-xl p-4 flex items-start justify-between">
          <div>
            <p className="font-label-sm text-label-sm text-warm-grey">
              Upcoming Deliveries
            </p>
            <p className="font-headline-md text-headline-md text-deep-brown tabular-nums mt-1">
              {data.upcomingDeliveriesCount}
            </p>
            <p className="font-caption text-caption text-secondary mt-1.5">
              Due within next 7 days
            </p>
          </div>
          <div className="p-2.5 bg-tertiary-fixed rounded-lg text-on-tertiary-fixed">
            <Truck className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>

        <div className="bg-cream-surface border border-light-sand rounded-xl p-4 flex items-start justify-between">
          <div>
            <p className="font-label-sm text-label-sm text-warm-grey">
              Completed Orders
            </p>
            <p className="font-headline-md text-headline-md text-deep-brown tabular-nums mt-1">
              {data.completedOrdersCount}
            </p>
            <p className="font-caption text-caption text-warm-grey mt-1.5">
              Delivered bespoke orders
            </p>
          </div>
          <div className="p-2.5 bg-soft-beige rounded-lg text-primary">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>

        <div className="bg-cream-surface border border-light-sand rounded-xl p-4 flex items-start justify-between">
          <div>
            <p className="font-label-sm text-label-sm text-warm-grey">
              Outstanding Balances
            </p>
            <p className="font-headline-md text-headline-md text-deep-brown tabular-nums mt-1">
              {formatINR(data.outstandingBalanceRupees)}
            </p>
            <p className="font-caption text-caption text-warm-grey mt-1.5">
              Net unpaid across active &amp; delivered orders
            </p>
          </div>
          <div className="p-2.5 bg-error-container/60 rounded-lg text-error">
            <Wallet className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>

        <div className="bg-cream-surface border border-light-sand rounded-xl p-4 flex items-start justify-between">
          <div>
            <p className="font-label-sm text-label-sm text-warm-grey">
              Payments Received
            </p>
            <p className="font-headline-md text-headline-md text-deep-brown tabular-nums mt-1">
              {formatINR(data.paymentsReceivedThisMonthRupees)}
            </p>
            <p className="font-caption text-caption text-warm-grey mt-1.5">
              {data.monthRangeLabel}
            </p>
          </div>
          <div className="p-2.5 bg-soft-beige rounded-lg text-primary">
            <IndianRupee className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* Two-Column Main Area */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        <div className="xl:col-span-2 bg-cream-surface border border-light-sand rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-light-sand flex items-center justify-between">
            <div>
              <h2 className="font-title-md text-title-md text-deep-brown">
                Recent Orders
              </h2>
              <p className="font-caption text-caption text-warm-grey">
                Latest bespoke &amp; bridal tailoring commissions
              </p>
            </div>
            <Link
              href="/admin/orders"
              className="font-label-sm text-label-sm text-secondary hover:text-primary transition-colors"
            >
              View All Orders →
            </Link>
          </div>

          {data.recentOrders.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No orders recorded yet"
                description="Create your first customer profile and bespoke order to begin tracking deliveries and payments."
                action={
                  <Link
                    href="/admin/customers/new"
                    className="px-4 py-2 rounded-lg bg-primary-container text-cream-surface font-label-lg text-label-lg hover:bg-primary transition-colors"
                  >
                    + Add First Customer
                  </Link>
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low border-b border-light-sand">
                    <th className="py-3 px-4 font-label-sm text-label-sm text-warm-grey">
                      Order ID
                    </th>
                    <th className="py-3 px-4 font-label-sm text-label-sm text-warm-grey">
                      Customer
                    </th>
                    <th className="py-3 px-4 font-label-sm text-label-sm text-warm-grey">
                      Garment
                    </th>
                    <th className="py-3 px-4 font-label-sm text-label-sm text-warm-grey">
                      Delivery Date
                    </th>
                    <th className="py-3 px-4 font-label-sm text-label-sm text-warm-grey">
                      Status
                    </th>
                    <th className="py-3 px-4 font-label-sm text-label-sm text-warm-grey text-right">
                      Balance
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-sand">
                  {data.recentOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="hover:bg-soft-beige/50 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-label-lg text-label-lg text-primary tabular-nums whitespace-nowrap">
                        <Link href={`/admin/orders/${order.id}`} className="hover:underline">
                          {order.order_code}
                        </Link>
                      </td>
                      <td className="py-3.5 px-4 font-body-md text-body-md text-deep-brown">
                        <Link
                          href={`/admin/customers/${order.customer_id}`}
                          className="hover:underline"
                        >
                          {order.customerName}
                        </Link>
                      </td>
                      <td className="py-3.5 px-4 font-body-md text-body-md text-on-surface-variant">
                        {order.garment_type}
                      </td>
                      <td className="py-3.5 px-4 font-body-md text-body-md text-on-surface-variant tabular-nums whitespace-nowrap">
                        {formatDisplayDate(order.delivery_date)}
                      </td>
                      <td className="py-3.5 px-4">
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="py-3.5 px-4 font-body-md text-body-md text-deep-brown tabular-nums text-right whitespace-nowrap">
                        {order.isOverpaid
                          ? `Credit ${formatINR(Math.abs(order.balanceRupees))}`
                          : formatINR(order.balanceRupees)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-cream-surface border border-light-sand rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-light-sand flex items-center justify-between">
            <div>
              <h2 className="font-title-md text-title-md text-deep-brown">
                Upcoming Deliveries
              </h2>
              <p className="font-caption text-caption text-warm-grey">
                Next 7 days schedule
              </p>
            </div>
            <span className="px-2 py-0.5 bg-tertiary-fixed text-on-tertiary-fixed rounded font-label-sm text-label-sm tabular-nums">
              {data.upcomingDeliveriesCount} Due
            </span>
          </div>

          {data.upcomingDeliveries.length === 0 ? (
            <div className="p-6 text-center">
              <p className="font-body-md text-body-md text-warm-grey">
                No deliveries scheduled in the next 7 days.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-light-sand">
              {data.upcomingDeliveries.map((order) => (
                <li
                  key={order.id}
                  className="p-4 hover:bg-soft-beige/40 transition-colors"
                >
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="font-label-lg text-label-lg text-deep-brown">
                        {order.customerName}
                      </p>
                      <p className="font-body-md text-body-md text-on-surface-variant mt-0.5">
                        {order.garment_type}
                      </p>
                      <p className="font-caption text-caption text-warm-grey mt-1 tabular-nums">
                        {order.order_code} • Balance: {formatINR(Math.max(0, order.balanceRupees))}
                      </p>
                    </div>
                    <span className="shrink-0 px-2.5 py-1 bg-soft-beige text-deep-brown rounded font-label-sm text-label-sm tabular-nums">
                      {formatDisplayDate(order.delivery_date)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
