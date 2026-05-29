"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import axios from "@/api/axios"; // jo pehle se kaam kar raha hai, wahi rehne do
import { buildUploadUrl } from "@/api/config";

export default function AdminUserDetailsPage() {
  const { id } = useParams();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUser();
  }, [id]);

  async function fetchUser() {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(`/auth/user/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("ADMIN USER DETAILS:", res.data); // 👀 yahan se check kar sakte ho kya aa raha hai
      setUser(res.data);
    } catch (err) {
      console.log("ERROR FETCHING USER", err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <p className="p-6">Loading...</p>;
  if (!user) return <p className="p-6 text-red-500">User not found</p>;

  // ------- yahan se KYC / BANK images ke URLs bana rahe hain -------
  const aadhaarSrc = buildFileUrl(user.aadhaarUrl);
  const panSrc = buildFileUrl(user.panUrl);
  const photoSrc = buildFileUrl(user.photoUrl);
  const chequeSrc = buildFileUrl(user.chequeUrl);

  const loans = user.loans || [];

  const riskScore = user.riskScore ?? 0;
  const riskLevel = user.riskLevel || "UNKNOWN";
  const flags: string[] = Array.isArray(user.riskFlags)
    ? user.riskFlags
    : [];
  const overdueLoansCount = user.overdueLoansCount || 0;
  const recommendation = user.recommendation || "-";

  console.log("KYC URLS:", {
    aadhaar: user.aadhaarUrl,
    pan: user.panUrl,
    photo: user.photoUrl,
    cheque: user.chequeUrl,
  });

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold">User Details</h1>

      {/* USER BASIC INFO */}
      <section className="bg-white shadow rounded-xl p-6 border">
        <h2 className="text-xl font-semibold mb-4">Basic Information</h2>

        <Grid>
          <Field label="Full Name" value={user.fullname} />
          <Field label="Email" value={user.email} />
          <Field label="Contact" value={user.contact} />
          <Field label="Alternate Contact" value={user.altContact || "-"} />
          <Field label="Father's Name" value={user.fatherName} />
          <Field label="Date of Birth" value={user.dob?.slice(0, 10)} />
          <Field label="Profession" value={user.profession} />
          <Field label="Annual Income" value={user.annualIncome} />
        </Grid>

        <Grid>
          <Field label="Communication Address" value={user.communicationAddress} />
          <Field label="Permanent Address" value={user.permanentAddress} />
        </Grid>
      </section>

      {/* KYC SECTION */}
      <section className="bg-white shadow rounded-xl p-6 border">
        <h2 className="text-xl font-semibold mb-4">KYC Details</h2>

        <Grid>
          <div>
            <Field
              label="Aadhaar Number"
              value={user.aadhaarNumber}
            />

            <div className="mt-2">
              {user.aadhaarVerified ? (
                <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                  ✅ Aadhaar Verified
                </span>
              ) : (
                <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-medium">
                  ❌ Aadhaar Verification Failed
                </span>
              )}
            </div>
          </div>

          <div>
            <Field label="PAN Number" value={user.panNumber} />

            <div className="mt-2">
              {user.panVerified ? (
                <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                  ✅ PAN Verified
                </span>
              ) : (
                <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-medium">
                  ❌ PAN Verification Failed
                </span>
              )}
            </div>
          </div>
        </Grid>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
          {/* Aadhaar */}
          <div>
            <p className="font-medium mb-1">Aadhaar Card</p>
            {aadhaarSrc ? (
              <img
                src={aadhaarSrc}
                alt="Aadhaar Card"
                width={400}
                height={250}
                className="h-40 rounded border object-cover"
              />
            ) : (
              <p className="text-gray-500 text-sm">Not uploaded</p>
            )}
          </div>

          {/* PAN */}
          <div>
            <p className="font-medium mb-1">PAN Card</p>
            {panSrc ? (
              <img
                src={panSrc}
                alt="PAN Card"
                width={400}
                height={250}
                className="h-40 rounded border object-cover"
              />
            ) : (
              <p className="text-gray-500 text-sm">Not uploaded</p>
            )}
          </div>

          {/* Photo */}
          <div>
            <p className="font-medium mb-1">Passport Size Photo</p>
            {photoSrc ? (
              <img
                src={photoSrc}
                alt="Passport Size Photo"
                width={400}
                height={250}
                className="h-40 rounded border object-cover"
              />
            ) : (
              <p className="text-gray-500 text-sm">Not uploaded</p>
            )}
          </div>
        </div>
      </section>

      {/* BANK DETAILS */}
      <section className="bg-white shadow rounded-xl p-6 border">
        <h2 className="text-xl font-semibold mb-4">Bank Details</h2>

        <Grid>
          <Field label="Account Holder Name" value={user.accountHolderName} />
          <Field label="Account Number" value={user.accountNumber} />
          <Field label="IFSC" value={user.ifsc} />
          <Field label="Bank Name" value={user.bankName} />
          <Field label="Branch" value={user.branch} />
          <Field label="City" value={user.city} />
          <Field label="State" value={user.state} />
        </Grid>

        <div className="mt-4">
          <p className="font-medium mb-1">Cancelled Cheque / Passbook</p>
          {chequeSrc ? (
            <img
              src={chequeSrc}
              alt="Cancelled Cheque / Passbook"
              width={400}
              height={250}
              className="h-40 rounded border object-cover"
            />
          ) : (
            <p className="text-gray-500 text-sm">Not uploaded</p>
          )}
        </div>
      </section>

      {/* STATUS */}
      <section className="bg-white shadow rounded-xl p-6 border">
        <h2 className="text-xl font-semibold mb-2">Account Status</h2>

        <p className="font-medium text-lg">
          Current Status:{" "}
          <span
            className={
              user.status === "ACTIVE"
                ? "text-green-600"
                : user.status === "PENDING"
                  ? "text-yellow-600"
                  : "text-red-600"
            }
          >
            {user.status}
          </span>
        </p>
      </section>

      {/* RISK ANALYSIS */}
      <section className="bg-white shadow rounded-xl p-6 border">
        <h2 className="text-xl font-semibold mb-4">
          Risk Analysis
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

          <div className="border rounded-lg p-4">
            <p className="text-sm text-gray-500">
              Risk Score
            </p>

            <p className="text-3xl font-bold text-blue-600">
              {riskScore}/100
            </p>
          </div>

          <div className="border rounded-lg p-4">
            <p className="text-sm text-gray-500">
              Risk Level
            </p>

            <p
              className={`text-xl font-bold ${riskLevel === "LOW"
                ? "text-green-600"
                : riskLevel === "MEDIUM"
                  ? "text-yellow-600"
                  : "text-red-600"
                }`}
            >
              {riskLevel}
            </p>
          </div>

          <div className="border rounded-lg p-4">
            <p className="text-sm text-gray-500">
              Overdue Loans
            </p>

            <p className="text-2xl font-bold text-red-600">
              {overdueLoansCount}
            </p>
          </div>

          <div className="border rounded-lg p-4">
            <p className="text-sm text-gray-500">
              Recommendation
            </p>

            <p className="text-lg font-bold text-gray-800">
              {recommendation}
            </p>
          </div>



        </div>
      </section>

      {/* VERIFICATION FLAGS */}
      <section className="bg-white shadow rounded-xl p-6 border">
        <h2 className="text-xl font-semibold mb-4">
          Verification Flags
        </h2>

        {flags.length === 0 ? (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            ✅ No risk flags detected
          </div>
        ) : (
          <div className="space-y-3">
            {flags.map((flag, index) => (
              <div
                key={index}
                className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg"
              >
                ⚠️ {flag}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* LOAN HISTORY */}
      <section className="bg-white shadow rounded-xl p-6 border">
        <h2 className="text-xl font-semibold mb-4">Loan History</h2>

        {!user.loans || user.loans.length === 0 ? (
          <p className="text-gray-500">No loans found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2 text-left">Principal</th>
                  <th className="p-2 text-left">Outstanding</th>
                  <th className="p-2 text-left">Interest</th>
                  <th className="p-2 text-left">Status</th>
                  <th className="p-2 text-left">Start Date</th>
                </tr>
              </thead>

              <tbody>
                {user.loans.map((loan: any) => (
                  <tr key={loan.id} className="border-t">
                    <td className="p-2">₹ {loan.principal}</td>

                    <td className="p-2 text-blue-600 font-medium">
                      ₹ {loan.outstanding}
                    </td>

                    <td className="p-2 text-green-700">
                      ₹ {loan.interestAccrued || 0}
                    </td>

                    <td className="p-2">
                      <span
                        className={
                          loan.status === "OVERDUE" || loan.status === "DEFAULTED"
                            ? "text-red-600 font-semibold"
                            : "text-green-600 font-semibold"
                        }
                      >
                        {loan.status}
                      </span>
                    </td>

                    <td className="p-2">
                      {loan.startDate?.slice(0, 10)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}



/* ---------------------------------- */
/* SMALL UI HELPERS */
/* ---------------------------------- */

function Grid({ children }: any) {
  return <div className="grid grid-cols-1 md:grid-cols-2 gap-6">{children}</div>;
}

function Field({ label, value }: { label: string; value: any }) {
  return (
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-sm font-medium">{value || "-"}</p>
    </div>
  );
}

/**
 * Helper: backend ne agar sirf filename store kiya hai to configured uploads URL use hoga.
 * Agar full URL store hai (http / https / blob:), to direct wahi use karenge.
 */
function buildFileUrl(path?: string | null): string | null {
  if (!path) return null;

  const val = String(path).trim();
  if (!val) return null;

  if (val.startsWith("http://") || val.startsWith("https://") || val.startsWith("blob:")) {
    return val;
  }

  return buildUploadUrl(val);
}
