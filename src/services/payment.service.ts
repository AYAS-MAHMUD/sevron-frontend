"use server";

import { httpClient } from "@/lib/axios/httpClient";
import type { IPayment } from "@/types/payment.types";

export const getAllPayments = async () =>
  httpClient.get<IPayment[]>("/payment/all-payments");
