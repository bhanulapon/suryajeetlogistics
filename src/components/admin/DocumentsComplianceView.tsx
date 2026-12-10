import { useState, useRef } from 'react';
import {
  FileText,
  Upload,
  Eye,
  Printer,
  Download,
  Plus,
  X,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import {
  ComplianceDocument,
  DocumentCategory,
  ShipmentOrder,
} from '../../data/adminDashboardData';

interface DocumentsComplianceViewProps {
  orders: ShipmentOrder[];
  documents: ComplianceDocument[];
  onAddDocument: (doc: ComplianceDocument) => void;
  onVerifyDocument: (docId: string) => void;
}

const DOC_CATEGORIES: DocumentCategory[] = [
  'Shipping Invoice',
  'Packing List',
  'Bill of Lading',
  'E-Way Bill',
];

export default function DocumentsComplianceView({
  orders,
  documents,
  onAddDocument,
  onVerifyDocument,
}: DocumentsComplianceViewProps) {
  const [selectedOrderId, setSelectedOrderId] = useState<string>('ALL');
  const [previewDoc, setPreviewDoc] = useState<ComplianceDocument | null>(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadOrderId, setUploadOrderId] = useState(orders[0]?.id ?? '');
  const [uploadType, setUploadType] = useState<DocumentCategory>('E-Way Bill');
  const [uploadFileName, setUploadFileName] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredDocs =
    selectedOrderId === 'ALL'
      ? documents
      : documents.filter((d) => d.orderId === selectedOrderId);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const handleGenerateDocument = (order: ShipmentOrder, type: DocumentCategory) => {
    const prefixMap: Record<DocumentCategory, string> = {
      'Shipping Invoice': 'INV',
      'Packing List': 'PKL',
      'Bill of Lading': 'BOL',
      'E-Way Bill': 'EWB',
    };
    const docNum = `${prefixMap[type]}-2026-${Math.floor(100000 + Math.random() * 899999)}`;
    const newDoc: ComplianceDocument = {
      id: `DOC-${Math.floor(920 + Math.random() * 800)}`,
      orderId: order.id,
      trackingNumber: order.trackingNumber,
      customer: order.customer,
      type,
      documentNumber: docNum,
      status: 'Generated',
      updatedAt: 'Just now',
      fileSize: '164 KB',
      origin: order.origin,
      destination: order.destination,
      amountInr: order.valueInr,
    };
    onAddDocument(newDoc);
    setPreviewDoc(newDoc);
    showToast(`${type} (${docNum}) generated for ${order.id}.`);
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const order = orders.find((o) => o.id === uploadOrderId) ?? orders[0];
    if (!order) return;

    const docNum = `${uploadType.slice(0, 3).toUpperCase()}-UPL-${Math.floor(
      10000 + Math.random() * 89999
    )}`;
    const newDoc: ComplianceDocument = {
      id: `DOC-${Math.floor(950 + Math.random() * 800)}`,
      orderId: order.id,
      trackingNumber: order.trackingNumber,
      customer: order.customer,
      type: uploadType,
      documentNumber: uploadFileName.trim() || docNum,
      status: 'Verified',
      updatedAt: 'Just now',
      fileSize: '242 KB',
      origin: order.origin,
      destination: order.destination,
      amountInr: order.valueInr,
    };

    onAddDocument(newDoc);
    setUploadModalOpen(false);
    setUploadFileName('');
    showToast(`Uploaded ${uploadType} for ${order.id}.`);
  };

  const handleDownloadPrintableDocument = (doc: ComplianceDocument) => {
    const htmlContent = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${doc.type} - ${doc.documentNumber}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 40px; line-height: 1.5; }
    .header { display: flex; justify-content: space-between; border-bottom: 2px solid #0f172a; padding-bottom: 16px; margin-bottom: 24px; }
    .brand { font-size: 20px; font-weight: 800; }
    .badge { font-family: monospace; font-size: 13px; color: #1d4ed8; font-weight: 700; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    th, td { border: 1px solid #cbd5e1; padding: 10px 12px; text-align: left; font-size: 13px; }
    th { background: #f8fafc; }
    .footer { margin-top: 40px; font-size: 11px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 12px; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">SURYAJEET LOGISTICS PVT. LTD.</div>
      <div style="font-size:12px;color:#475569;">ISO 9001:2015 Certified · CIN U63090HR2019PTC084211</div>
    </div>
    <div style="text-align:right;">
      <div class="badge">${doc.type.toUpperCase()}</div>
      <div style="font-family:monospace;font-size:13px;">${doc.documentNumber}</div>
    </div>
  </div>
  <table>
    <tr><th>Order ID</th><td>${doc.orderId}</td><th>Tracking Number</th><td>${doc.trackingNumber}</td></tr>
    <tr><th>Consignee / Client</th><td>${doc.customer}</td><th>Compliance Status</th><td>${doc.status}</td></tr>
    <tr><th>Origin Hub</th><td>${doc.origin}</td><th>Destination Hub</th><td>${doc.destination}</td></tr>
    <tr><th>Declared Value</th><td>INR ${doc.amountInr.toLocaleString('en-IN')}</td><th>Issued / Updated</th><td>${doc.updatedAt}</td></tr>
  </table>
  <div class="footer">
    Generated electronically by Suryajeet Logistics Admin Compliance Portal. Valid without physical signature.
  </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${doc.documentNumber.replace(/[^a-zA-Z0-9-_]/g, '_')}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Downloaded printable copy of ${doc.documentNumber}.`);
  };

  const activeOrderForQuickGen =
    selectedOrderId !== 'ALL'
      ? orders.find((o) => o.id === selectedOrderId) ?? orders[0]
      : orders[0];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0F172A] tracking-tight">
            Documentation & Compliance
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Upload, generate, verify, and export shipping invoices, packing lists, bills of lading,
            and E-Way bills.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setUploadOrderId(
              selectedOrderId !== 'ALL' ? selectedOrderId : orders[0]?.id ?? ''
            );
            setUploadModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap cursor-pointer shrink-0"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Upload Document</span>
        </button>
      </div>

      {toastMsg && (
        <div className="px-4 py-2.5 bg-blue-50 border border-blue-200 text-blue-900 rounded-lg text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#1D4ED8] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Order Selector + Instant Document Generator Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="doc-order-filter" className="text-xs font-semibold text-[#0F172A]">
            Filter by Order:
          </label>
          <select
            id="doc-order-filter"
            value={selectedOrderId}
            onChange={(e) => setSelectedOrderId(e.target.value)}
            className="h-9 px-3 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-[#1D4ED8]"
          >
            <option value="ALL">All Shipment Orders ({documents.length} docs)</option>
            {orders.map((o) => (
              <option key={o.id} value={o.id}>
                {o.id} — {o.customer}
              </option>
            ))}
          </select>
        </div>

        {activeOrderForQuickGen && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500">
              Quick Generate ({activeOrderForQuickGen.id}):
            </span>
            {DOC_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleGenerateDocument(activeOrderForQuickGen, cat)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#0F172A] bg-slate-100 hover:bg-blue-50 hover:text-[#1D4ED8] rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3 h-3" />
                <span>{cat}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Document Repository Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Document Type & Ref</th>
                <th className="py-3 px-4">Order / Client</th>
                <th className="py-3 px-4">Corridor</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Updated</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {filteredDocs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    No compliance documents attached to this order yet. Use Quick Generate or Upload
                    above.
                  </td>
                </tr>
              ) : (
                filteredDocs.map((doc) => {
                  const statusTone =
                    doc.status === 'Verified'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : doc.status === 'Generated'
                        ? 'bg-blue-50 text-blue-800 border-blue-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200';

                  return (
                    <tr key={doc.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4 text-[#1D4ED8]" />
                          </div>
                          <div>
                            <div className="font-semibold text-[#0F172A]">{doc.type}</div>
                            <div className="font-mono text-[11px] text-slate-500">
                              {doc.documentNumber} · {doc.fileSize}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-mono font-semibold text-[#0F172A]">{doc.orderId}</div>
                        <div className="text-[11px] text-slate-600">{doc.customer}</div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                        {doc.origin} → {doc.destination}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 text-[11px] font-semibold rounded border ${statusTone}`}
                        >
                          {doc.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-500 whitespace-nowrap tabular-nums">
                        {doc.updatedAt}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {doc.status !== 'Verified' && (
                            <button
                              type="button"
                              onClick={() => {
                                onVerifyDocument(doc.id);
                                showToast(`${doc.documentNumber} marked as verified.`);
                              }}
                              className="px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-md cursor-pointer"
                            >
                              Verify
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setPreviewDoc(doc)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#0F172A] border border-slate-200 hover:bg-slate-50 rounded-md cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadPrintableDocument(doc)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#1D4ED8] bg-blue-50 hover:bg-blue-100 rounded-md cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>PDF / Print</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Document Viewer & Print Modal */}
      {previewDoc && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/65"
          onClick={() => setPreviewDoc(null)}
        >
          <div
            className="w-full max-w-2xl bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-[#0F172A] text-white flex items-center justify-between">
              <div>
                <p className="text-[11px] text-blue-300 font-mono">{previewDoc.documentNumber}</p>
                <h2 className="font-display text-lg font-bold">{previewDoc.type}</h2>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="w-8 h-8 rounded-md inline-flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Simulated Official Printable Sheet */}
            <div className="p-6 space-y-5">
              <div className="border border-slate-200 rounded-lg p-5 bg-slate-50/50 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
                  <div>
                    <div className="font-display text-base font-extrabold text-[#0F172A]">
                      SURYAJEET LOGISTICS PVT. LTD.
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Plot 14, Logistics Park Sector 18, Gurugram, Haryana 122015
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-[#1D4ED8] uppercase">
                      {previewDoc.type}
                    </div>
                    <div className="font-mono text-xs text-[#0F172A] mt-0.5">
                      {previewDoc.documentNumber}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-500 block">Consignee / Client</span>
                    <span className="font-semibold text-[#0F172A]">{previewDoc.customer}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Order & AWB Reference</span>
                    <span className="font-mono font-semibold text-[#0F172A]">
                      {previewDoc.orderId} · {previewDoc.trackingNumber}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Origin → Destination</span>
                    <span className="font-semibold text-[#0F172A]">
                      {previewDoc.origin} → {previewDoc.destination}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Declared Invoice Value</span>
                    <span className="font-mono font-bold text-[#0F172A] tabular-nums">
                      ₹{previewDoc.amountInr.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    GST & E-Way Compliant Manifest
                  </span>
                  <span className="font-mono">Updated: {previewDoc.updatedAt}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0F172A] border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Document</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadPrintableDocument(previewDoc)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Printable Copy</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upload Document Modal */}
      {uploadModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60"
          onClick={() => setUploadModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#0F172A] text-white flex items-center justify-between">
              <h2 className="font-display text-base font-bold">Upload Compliance Document</h2>
              <button
                type="button"
                onClick={() => setUploadModalOpen(false)}
                className="w-8 h-8 rounded-md inline-flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleUploadSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Target Shipment Order
                </label>
                <select
                  value={uploadOrderId}
                  onChange={(e) => setUploadOrderId(e.target.value)}
                  className="w-full h-10 px-3 text-xs rounded-lg border border-slate-300 bg-white"
                >
                  {orders.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.id} — {o.customer}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Document Category
                </label>
                <select
                  value={uploadType}
                  onChange={(e) => setUploadType(e.target.value as DocumentCategory)}
                  className="w-full h-10 px-3 text-xs rounded-lg border border-slate-300 bg-white"
                >
                  {DOC_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Select File (PDF, PNG, JPG)
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) setUploadFileName(file.name);
                  }}
                  className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-[#1D4ED8] hover:file:bg-blue-100 cursor-pointer"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setUploadModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
                >
                  Attach to Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
