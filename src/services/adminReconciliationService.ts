
import axios from "../config/axiosconfig";

export interface ReconciliationItem {
  id: string;
  type: "deposit" | "withdrawal";
  reference: string;
  amount: number;
  recordStatus: string;
  transactionStatus: string | null;
  transactionId: string | null;
  createdAt: string;
  issues: string[];
  reconciled: boolean;
}

export interface ReconciliationResponse {
  success: boolean;
  summary: {
    total: number;
    matched: number;
    mismatched: number;
  };
  items: ReconciliationItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const getReconciliation = async (params: {
  page?: number;
  limit?: number;
  type?: string;
  status?: string;
  from?: string;
  to?: string;
} = {}) => {
  const response = await axios.get<ReconciliationResponse>(
    "/admin/reconciliation",
    { params }
  );

  return response.data;
};

export const getReconciliationById = async (id: string) => {
  const response = await axios.get(
    `/admin/reconciliation/${id}`
  );

  return response.data;
};
