"use client";

import { useState, useEffect } from "react";
import { getAllUsers } from "@/api/admin";
import API from "@/api/axios";
import { useRouter } from "next/navigation";

export default function CreateLoanPage() {
  const router = useRouter();

  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [userId, setUserId] = useState("");
  const [principal, setPrincipal] = useState("");
  const [rate, setRate] = useState("");
  const [termDays, setTermDays] = useState("");
  const [startDate, setStartDate] = useState("");
  const [frequency, setFrequency] = useState("MONTHLY");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [selectedUserDetails, setSelectedUserDetails] = useState<any>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [eligibility, setEligibility] = useState<any>(null);
  const [eligibilityLoading, setEligibilityLoading] = useState(false);

  // Load user list
  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    if (!userId) {
      setSelectedUserDetails(null);
      return;
    }

    loadSelectedUserDetails(userId);
  }, [userId]);

  useEffect(() => {
    if (!userId || !principal) {
      setEligibility(null);
      return;
    }

    checkEligibility();
  }, [userId, principal]);

  async function loadUsers() {
    try {
      const res = await getAllUsers();
      setUsers(res.data);
    } catch (err) {
      console.log("User load error:", err);
    }
    setLoading(false);
  }

  async function loadSelectedUserDetails(id: string) {
    try {
      setDetailsLoading(true);
      setSelectedUserDetails(null);

      const token = localStorage.getItem("token");

      const res = await API.get(`/auth/user/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setSelectedUserDetails(res.data);
    } catch (err) {
      console.log("Selected user details error:", err);
    } finally {
      setDetailsLoading(false);
    }
  }

  async function checkEligibility() {
    try {
      setEligibilityLoading(true);

      const token = localStorage.getItem("token");

      const res = await API.get(
        `/loan/eligibility/${userId}?amount=${principal}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setEligibility(res.data);
    } catch (err) {
      console.log("Eligibility error:", err);
      setEligibility(null);
    } finally {
      setEligibilityLoading(false);
    }
  }

  // Create Loan
  async function handleCreateLoan() {
    if (!userId || !principal || !rate || !termDays) {
      setError("Please fill all required fields");
      return;
    }

    try {
      setError("");
      setSuccess("");

      const token = localStorage.getItem("token");

      const res = await API.post(
        `/loan/create/${userId}`,
        {
          principal: Number(principal),
          annualRate: Number(rate),
          termDays: Number(termDays),
          startDate,
          paymentFrequency: frequency,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setSuccess("Loan created successfully!");

      setTimeout(() => router.push("/dashboard/admin/loans"), 1500);
    } catch (err: any) {
      console.log(err);
      setError(err.response?.data?.message || "Loan creation failed");
    }
  }

  if (loading) return <p>Loading...</p>;

  const eligibleUsers = users.filter(
    (u) =>
      u.role === "CLIENT" &&
      u.status === "ACTIVE" &&
      u.panVerified === true &&
      u.aadhaarVerified === true
  );

  const selectedUser = eligibleUsers.find((u) => u.id === userId);

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-4">Create Loan</h1>

      {error && (
        <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-300 text-green-700 px-4 py-3 rounded mb-4">
          {success}
        </div>
      )}

      {/* USER SELECT */}
      <label className="block font-semibold mb-1">Select User</label>
      <select
        className="border px-3 py-2 rounded w-full mb-4"
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
      >
        <option value="">-- Select User --</option>
        {eligibleUsers.map((u) => (
          <option key={u.id} value={u.id}>
            {u.fullname} ({u.email})
          </option>
        ))}
      </select>

      {eligibleUsers.length === 0 && (
        <p className="text-sm text-red-500 mb-4">
          No eligible users found. Only ACTIVE users with verified PAN and Aadhaar can receive loans.
        </p>
      )}

      {selectedUser && (
        <div className="bg-white border rounded-xl p-4 mb-4 shadow-sm">
          <h3 className="font-semibold mb-3">Selected User Summary</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
            <div>
              <p className="text-gray-500">KYC Status</p>
              <p className="font-semibold text-green-600">
                Verified
              </p>
            </div>

            <div>
              <p className="text-gray-500">Account Status</p>
              <p className="font-semibold text-green-600">
                {selectedUser.status}
              </p>
            </div>

            <div>
              <p className="text-gray-500">PAN</p>
              <p className="text-green-600 font-semibold">
                Verified
              </p>
            </div>

            <div>
              <p className="text-gray-500">Aadhaar</p>
              <p className="text-green-600 font-semibold">
                Verified
              </p>
            </div>

            <div>
              <p className="text-gray-500">Risk Score</p>
              <p className="font-semibold text-blue-600">
                {detailsLoading
                  ? "Loading..."
                  : selectedUserDetails?.riskScore !== undefined
                    ? `${selectedUserDetails.riskScore}/100`
                    : "-"}
              </p>
            </div>

            <div>
              <p className="text-gray-500">Risk Level</p>
              <p
                className={`font-semibold ${selectedUserDetails?.riskLevel === "LOW"
                  ? "text-green-600"
                  : selectedUserDetails?.riskLevel === "MEDIUM"
                    ? "text-yellow-600"
                    : selectedUserDetails?.riskLevel === "HIGH"
                      ? "text-red-600"
                      : "text-gray-700"
                  }`}
              >
                {detailsLoading
                  ? "Loading..."
                  : selectedUserDetails?.riskLevel || "-"}
              </p>
            </div>

            <div>
              <p className="text-gray-500">Recommendation</p>
              <p className="font-semibold text-gray-800">
                {detailsLoading
                  ? "Loading..."
                  : selectedUserDetails?.recommendation || "-"}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* PRINCIPAL */}
      <label className="block font-semibold mb-1">Principal Amount (₹)</label>
      <input
        type="number"
        className="border px-3 py-2 rounded w-full mb-4"
        value={principal}
        onChange={(e) => setPrincipal(e.target.value)}
        placeholder="50000"
      />

      {eligibilityLoading && (
        <p className="text-sm text-gray-500 mb-4">Checking eligibility...</p>
      )}

      {eligibility && (
        <div className="border rounded-xl p-4 mb-4 bg-white shadow-sm">
          <h3 className="font-semibold mb-3">Loan Eligibility</h3>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-sm">
            <div>
              <p className="text-gray-500">Eligible Limit</p>
              <p className="font-semibold text-green-600">
                ₹ {Number(eligibility.eligibleLimit).toLocaleString("en-IN")}
              </p>
            </div>

            <div>
              <p className="text-gray-500">Requested Amount</p>
              <p className="font-semibold">
                ₹ {Number(eligibility.requestedAmount).toLocaleString("en-IN")}
              </p>
            </div>

            <div>
              <p className="text-gray-500">Decision</p>
              <p
                className={`font-semibold ${eligibility.decision === "APPROVED"
                    ? "text-green-600"
                    : eligibility.decision === "NOT_RECOMMENDED"
                      ? "text-yellow-600"
                      : "text-red-600"
                  }`}
              >
                {eligibility.decision}
              </p>
            </div>

            <div>
              <p className="text-gray-500">Outstanding</p>
              <p className="font-semibold">
                ₹ {Number(eligibility.totalOutstanding).toLocaleString("en-IN")}
              </p>
            </div>
          </div>

          {eligibility.reasons?.length > 0 && (
            <div className="mt-3 text-sm text-red-600">
              {eligibility.reasons.map((r: string, i: number) => (
                <p key={i}>⚠️ {r}</p>
              ))}
            </div>
          )}
        </div>
      )}

      {/* INTEREST RATE */}
      <label className="block font-semibold mb-1">Annual Interest Rate (%)</label>
      <input
        type="number"
        className="border px-3 py-2 rounded w-full mb-4"
        value={rate}
        onChange={(e) => setRate(e.target.value)}
        placeholder="10"
      />

      {/* DURATION */}
      <label className="block font-semibold mb-1">Term (days)</label>
      <input
        type="number"
        className="border px-3 py-2 rounded w-full mb-4"
        value={termDays}
        onChange={(e) => setTermDays(e.target.value)}
        placeholder="For example: 90"
      />

      {/* START DATE */}
      <label className="block font-semibold mb-1">Start Date</label>
      <input
        type="date"
        className="border px-3 py-2 rounded w-full mb-4"
        value={startDate}
        onChange={(e) => setStartDate(e.target.value)}
      />

      {/* PAYMENT FREQUENCY */}
      <label className="block font-semibold mb-1">Payment Frequency</label>
      <select
        className="border px-3 py-2 rounded w-full mb-6"
        value={frequency}
        onChange={(e) => setFrequency(e.target.value)}
      >
        <option value="DAILY">Daily</option>
        <option value="WEEKLY">Weekly</option>
        <option value="MONTHLY">Monthly</option>
      </select>

      <button
        onClick={handleCreateLoan}
        className="bg-blue-600 text-white px-5 py-2 rounded"
      >
        Create Loan
      </button>
    </div>
  );
}
