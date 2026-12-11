
import axios from "../config/axiosconfig";

export interface OverviewStats {
  platformBalance: number;
  volume30d: number;
  volumeChangePct: number;
  escrowHeld: number;
  escrowWallets: number;
  pendingVerification: number;
}

export interface VolumeTrend {
  date: string;
  amount: number;
}

export interface RecentTransaction {
  id: number | string;
  ref: string;
  job: string;
  date: string;
  amount: number;
  status: string;
}

export interface AdminOverviewData {
  stats: OverviewStats;
  volumeTrend: VolumeTrend[];
  recentTransactions: RecentTransaction[];
  verification: {
    pendingPayments: number;
    pendingIdentity: number;
  };
}

interface OverviewResponse {
  success: boolean;
  message: string;
  data: AdminOverviewData;
}

export const getAdminOverview = async (): Promise<AdminOverviewData> => {
  const token =
    sessionStorage.getItem("adminToken") ??
    localStorage.getItem("adminToken");

  const response = await axios.get<OverviewResponse>(
    "/admin/overview",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data.data;
};
