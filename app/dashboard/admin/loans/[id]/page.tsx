"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import API from "@/api/axios";

export default function LoanDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const loanId = params.id as string;

    const [loan, setLoan] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    async function fetchLoanDetails() {
        try {
            const res = await API.get(`/loan/details/${loanId}`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
            });
            console.log("LOAN DETAILS:", res.data);

            setLoan(res.data);
        } catch (err) {
            console.log("Loan details error:", err);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (loanId) fetchLoanDetails();
    }, [loanId]);

    if (loading) return <p className="p-6">Loading loan details...</p>;

    if (!loan) {
        return (
            <div className="p-6">
                <p className="text-red-600">Loan not found.</p>
                <button
                    onClick={() => router.push("/dashboard/admin/loans")}
                    className="mt-3 bg-gray-800 text-white px-4 py-2 rounded"
                >
                    Back
                </button>
            </div>
        );
    }

    const user = loan.user;

    return (
        <div className="p-6 space-y-6">
            <button
                onClick={() => router.push("/dashboard/admin/loans")}
                className="bg-gray-800 text-white px-4 py-2 rounded"
            >
                ← Back to Loans
            </button>

            <h1 className="text-3xl font-bold">Loan Details</h1>

            {/* Borrower */}
            <div className="bg-white rounded-xl shadow p-5">
                <h2 className="text-xl font-semibold mb-4">Borrower Details</h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <Info label="Name" value={user?.fullname} />
                    <Info label="Email" value={user?.email} />
                    <Info label="Contact" value={user?.contact} />
                    <Info label="PAN" value={user?.panNumber} />
                    <Info label="Aadhaar" value={user?.aadhaarNumber} />
                    <Info label="Profession" value={user?.profession} />
                    <Info
                        label="Annual Income"
                        value={`₹ ${Number(user?.annualIncome || 0).toLocaleString("en-IN")}`}
                    />
                    <Info label="KYC Remark" value={user?.kycRemark || "-"} />
                    <Info label="User Status" value={user?.status} />
                </div>
            </div>

            {/* Loan Summary */}
            <div className="bg-white rounded-xl shadow p-5">
                <h2 className="text-xl font-semibold mb-4">Loan Summary</h2>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                    <Info
                        label="Principal"
                        value={`₹ ${Number(loan.principal || 0).toLocaleString("en-IN")}`}
                    />
                    <Info
                        label="Outstanding"
                        value={`₹ ${Number(loan.outstanding || 0).toLocaleString("en-IN")}`}
                    />
                    <Info
                        label="Interest Accrued"
                        value={`₹ ${Number(loan.interestAccrued || 0).toLocaleString("en-IN")}`}
                    />
                    <Info label="Annual Rate" value={`${loan.annualRatePct}%`} />
                    <Info label="Term Days" value={loan.termDays} />
                    <Info label="Status" value={loan.status} />
                    <Info label="Payment Frequency" value={loan.paymentFrequency} />
                    <Info
                        label="Start Date"
                        value={loan.startDate ? new Date(loan.startDate).toDateString() : "-"}
                    />
                    <Info
                        label="Due Date"
                        value={loan.dueDate ? new Date(loan.dueDate).toDateString() : "-"}
                    />
                    <Info
                        label="Next Payment"
                        value={
                            loan.nextPaymentDate
                                ? new Date(loan.nextPaymentDate).toDateString()
                                : "-"
                        }
                    />
                </div>
            </div>

            {/* Payment History */}
            <div className="bg-white rounded-xl shadow p-5">
                <h2 className="text-xl font-semibold mb-4">Payment History</h2>

                {loan.payments && loan.payments.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full border text-sm">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className="p-2 text-left">Date</th>
                                    <th className="p-2 text-right">Amount</th>
                                    <th className="p-2 text-right">Interest Paid</th>
                                    <th className="p-2 text-right">Principal Paid</th>
                                </tr>
                            </thead>

                            <tbody>
                                {loan.payments.map((p: any) => (
                                    <tr key={p.id} className="border-t">
                                        <td className="p-2">
                                            {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "-"}
                                        </td>
                                        <td className="p-2 text-right">
                                            ₹ {Number(p.amount || 0).toLocaleString("en-IN")}
                                        </td>
                                        <td className="p-2 text-right text-orange-600">
                                            ₹ {Number(p.interestPaid || 0).toLocaleString("en-IN")}
                                        </td>
                                        <td className="p-2 text-right text-green-600">
                                            ₹ {Number(p.principalPaid || 0).toLocaleString("en-IN")}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p className="text-gray-500 text-sm">No payments recorded yet.</p>
                )}
            </div>

            {/* Risk */}
            <div className="bg-white rounded-xl shadow p-5">
                <h2 className="text-xl font-semibold mb-4">Risk Snapshot</h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <Info label="PAN Verified" value={user?.panVerified ? "Yes" : "No"} />
                    <Info label="Aadhaar Verified" value={user?.aadhaarVerified ? "Yes" : "No"} />
                    <Info
                        label="KYC Status"
                        value={
                            user?.panVerified && user?.aadhaarVerified
                                ? "Verified"
                                : "Failed"
                        }
                    />
                </div>
            </div>
        </div>
    );
}

function Info({ label, value }: { label: string; value: any }) {
    return (
        <div className="border rounded-lg p-3 bg-gray-50">
            <p className="text-gray-500 text-xs">{label}</p>
            <p className="font-semibold text-gray-900 mt-1">{value || "-"}</p>
        </div>
    );
}