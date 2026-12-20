"use client";

import DataTable from "@/components/shared/table/DataTable";
import { Button } from "@/components/ui/button";
import { getMyReviews } from "@/services/review.service";
import type { IReview } from "@/types/review.types";
import { Dialog } from "@base-ui/react/dialog";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  CalendarDays,
  MessageSquareText,
  RefreshCw,
  Star,
  UserRound,
} from "lucide-react";
import { useMemo, useState } from "react";
import { doctorReviewColumns } from "./doctorReviewColumns";

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

const getDate = (value?: string | Date, pattern = "MMM d, yyyy") => {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : format(date, pattern);
};

function ReviewDetailsDialog({
  open,
  review,
  onOpenChange,
}: {
  open: boolean;
  review: IReview | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-sm" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 w-[min(36rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-2xl border bg-background p-6 shadow-2xl">
          <Dialog.Title className="text-xl font-semibold">
            Review details
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            Patient feedback for your appointment.
          </Dialog.Description>

          {review && (
            <div className="mt-6 space-y-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border bg-muted/20 p-4">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <UserRound
                      aria-hidden="true"
                      className="size-4 text-primary"
                    />
                    Patient
                  </div>
                  <p className="mt-3 font-medium">
                    {review.patient?.name || "Unknown patient"}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {review.patient?.email || "No email"}
                  </p>
                </div>
                <div className="rounded-xl border bg-muted/20 p-4">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <CalendarDays
                      aria-hidden="true"
                      className="size-4 text-primary"
                    />
                    Appointment
                  </div>
                  <p className="mt-3 font-medium">
                    {getDate(
                      review.appointment?.schedule?.startDateTime,
                      "EEEE, MMM d, yyyy",
                    )}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {getDate(
                      review.appointment?.schedule?.startDateTime,
                      "h:mm a",
                    )}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium">Rating</p>
                  <div className="flex items-center gap-1.5">
                    <Star
                      aria-hidden="true"
                      className="size-5 fill-amber-400 text-amber-400"
                    />
                    <span className="text-lg font-bold">
                      {review.rating.toFixed(1)}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      / 5
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border p-4">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <MessageSquareText
                    aria-hidden="true"
                    className="size-4 text-primary"
                  />
                  Patient comment
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                  {review.comment || "No comment was provided."}
                </p>
              </div>

              <div className="flex justify-between gap-3 text-xs text-muted-foreground">
                <span>Review ID: {review.id}</span>
                <span>Submitted {getDate(review.createdAt)}</span>
              </div>
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <Button
              type="button"
              variant="outline"
              className=""
              onClick={() => onOpenChange(false)}
            >
              Close
            </Button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default function DoctorReviewManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedReview, setSelectedReview] = useState<IReview | null>(null);
  const [viewOpen, setViewOpen] = useState(false);

  const reviewsQuery = useQuery({
    queryKey: ["reviews", "mine"],
    queryFn: getMyReviews,
  });

  const reviews = reviewsQuery.data?.data ?? [];
  const filteredReviews = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) {
      return reviews;
    }
    return reviews.filter((review) =>
      [
        review.patient?.name,
        review.patient?.email,
        review.comment,
        review.rating.toString(),
      ].some((value) => value?.toLowerCase().includes(term)),
    );
  }, [reviews, searchTerm]);

  const averageRating = useMemo(() => {
    if (!reviews.length) {
      return 0;
    }
    return (
      reviews.reduce((total, review) => total + review.rating, 0) /
      reviews.length
    );
  }, [reviews]);

  const fiveStarCount = reviews.filter(
    (review) => review.rating === 5,
  ).length;

  const actions = useMemo(
    () => ({
      onView: (review: IReview) => {
        setSelectedReview(review);
        setViewOpen(true);
      },
    }),
    [],
  );

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Doctor dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            My reviews
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            View patient feedback from your completed appointments.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className=""
          disabled={reviewsQuery.isFetching}
          onClick={() => void reviewsQuery.refetch()}
        >
          <RefreshCw aria-hidden="true" className="size-4" />
          Refresh
        </Button>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <MessageSquareText
                aria-hidden="true"
                className="size-5 text-primary"
              />
            </span>
            <div>
              <p className="text-sm text-muted-foreground">Total reviews</p>
              <p className="text-2xl font-bold">{reviews.length}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <Star
              aria-hidden="true"
              className="size-5 fill-amber-400 text-amber-400"
            />
            <div>
              <p className="text-sm text-muted-foreground">Average rating</p>
              <p className="text-2xl font-bold">
                {averageRating.toFixed(1)}
              </p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-sm text-muted-foreground">5-star reviews</p>
          <p className="mt-1 text-2xl font-bold">{fiveStarCount}</p>
        </div>
      </div>

      {reviewsQuery.isError && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          Could not load reviews: {getErrorMessage(reviewsQuery.error)}
        </p>
      )}

      <DataTable
        data={filteredReviews}
        columns={doctorReviewColumns}
        actions={actions}
        isLoading={reviewsQuery.isLoading || reviewsQuery.isFetching}
        emptyMessage="No reviews found."
        search={{
          label: "Find a review",
          initialValue: searchTerm,
          placeholder: "Search patient, comment, or rating...",
          debounceMs: 400,
          onDebouncedChange: setSearchTerm,
        }}
      />

      <ReviewDetailsDialog
        open={viewOpen}
        review={selectedReview}
        onOpenChange={(open) => {
          setViewOpen(open);
          if (!open) {
            setSelectedReview(null);
          }
        }}
      />
    </section>
  );
}
