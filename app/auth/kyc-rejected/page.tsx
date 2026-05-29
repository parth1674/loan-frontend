"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { resubmitKyc } from "../../../src/api/auth";

export default function KycRejectedPage() {
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [aadhaarNumber, setAadhaarNumber] = useState("");
  const [panNumber, setPanNumber] = useState("");
  const [aadhaarFile, setAadhaarFile] = useState<File | null>(null);
  const [panFile, setPanFile] = useState<File | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (!token || !storedUser) {
      router.push("/auth/login");
      return;
    }

    const parsedUser = JSON.parse(storedUser);

    if (parsedUser.status !== "KYC_REJECTED") {
      router.push("/dashboard/client");
      return;
    }

    setUser(parsedUser);
    setAadhaarNumber(parsedUser.aadhaarNumber || "");
    setPanNumber(parsedUser.panNumber || "");
  }, [router]);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("userId");
    router.push("/auth/login");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setMessage("");

      if (!aadhaarFile || !panFile) {
        setError("Please upload both Aadhaar and PAN documents.");
        return;
      }

      const cleanAadhaar = aadhaarNumber.replace(/\D/g, "");
      const cleanPan = panNumber.toUpperCase().trim();

      if (cleanAadhaar.length !== 12) {
        setError("Aadhaar number must be 12 digits.");
        return;
      }

      if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(cleanPan)) {
        setError("Please enter a valid PAN number.");
        return;
      }

      const formData = new FormData();
      formData.append("aadhaarNumber", cleanAadhaar);
      formData.append("panNumber", cleanPan);
      formData.append("aadhaar", aadhaarFile);
      formData.append("pan", panFile);

      const res = await resubmitKyc(user.id, formData);

      localStorage.setItem("user", JSON.stringify(res.data));

      if (res.data.status === "PENDING") {
        setMessage(
          "KYC re-submitted successfully. Please wait for admin approval."
        );

        setTimeout(() => {
          router.push("/auth/login");
        }, 1500);
      } else {
        setUser(res.data);
        setError(res.data.kycRemark || "KYC verification failed again.");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "KYC re-submit failed.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!user) return null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 via-white to-orange-50 p-6">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl border p-8">
        <div className="text-center mb-6">
          <div className="text-5xl mb-3">❌</div>
          <h1 className="text-2xl font-bold text-red-700">
            KYC Verification Rejected
          </h1>
          <p className="text-gray-500 text-sm mt-2">
            Please correct your PAN/Aadhaar details and re-upload documents.
          </p>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-5">
          <p className="text-sm text-gray-600 font-medium mb-1">
            Rejection Reason
          </p>
          <p className="text-red-700 font-semibold">
            {user.kycRemark || "Your KYC documents were rejected by admin."}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          <div className="border rounded-xl p-4">
            <p className="text-xs text-gray-500">PAN Status</p>
            <p
              className={
                user.panVerified
                  ? "text-green-600 font-semibold"
                  : "text-red-600 font-semibold"
              }
            >
              {user.panVerified ? "Verified" : "Not Verified"}
            </p>
          </div>

          <div className="border rounded-xl p-4">
            <p className="text-xs text-gray-500">Aadhaar Status</p>
            <p
              className={
                user.aadhaarVerified
                  ? "text-green-600 font-semibold"
                  : "text-red-600 font-semibold"
              }
            >
              {user.aadhaarVerified ? "Verified" : "Not Verified"}
            </p>
          </div>
        </div>

        {message && (
          <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl p-4 text-sm mb-4">
            {message}
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Aadhaar Number
            </label>
            <input
              value={aadhaarNumber}
              onChange={(e) =>
                setAadhaarNumber(e.target.value.replace(/\D/g, "").slice(0, 12))
              }
              placeholder="Enter 12 digit Aadhaar number"
              className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-red-400"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Upload Aadhaar Card
            </label>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => setAadhaarFile(e.target.files?.[0] || null)}
              className="w-full border rounded-lg px-4 py-3"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              PAN Number
            </label>
            <input
              value={panNumber}
              onChange={(e) =>
                setPanNumber(e.target.value.toUpperCase().slice(0, 10))
              }
              placeholder="ABCDE1234F"
              className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-red-400"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Upload PAN Card
            </label>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => setPanFile(e.target.files?.[0] || null)}
              className="w-full border rounded-lg px-4 py-3"
            />
          </div>

          <div className="flex gap-3 pt-3">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full bg-gray-800 hover:bg-gray-900 text-white py-3 rounded-lg font-semibold"
            >
              Logout
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white py-3 rounded-lg font-semibold"
            >
              {submitting ? "Submitting..." : "Re-submit KYC"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}