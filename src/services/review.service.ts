"use server";

import { httpClient } from "@/lib/axios/httpClient";
import type { IReview } from "@/types/review.types";

export const getMyReviews = async () =>
  httpClient.get<IReview[]>("/review/my-reviews");
