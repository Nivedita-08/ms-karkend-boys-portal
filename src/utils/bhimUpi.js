export const BHIM_MERCHANT_CONFIG = {
  merchantId: 'MSKARKEND001',
  merchantName: 'M S KARKEND BOYS',
  vpa: 'mskarkendboys@sbi',
  mcc: '8220', // Educational Services MCC
  currency: 'INR',
  callbackEndpoint: 'https://api.mskarkendboys.in/webhooks/bhim-upi',
};

/**
 * Build a compliant NPCI BHIM UPI payment intent URI (upi://pay?...).
 */
export function buildBhimUpiUri({
  amount,
  txnRef,
  note,
  vpa = BHIM_MERCHANT_CONFIG.vpa,
  payeeName = BHIM_MERCHANT_CONFIG.merchantName,
}) {
  const params = new URLSearchParams({
    pa: vpa,
    pn: payeeName,
    tr: txnRef,
    tn: note,
    am: Number(amount).toFixed(2),
    cu: BHIM_MERCHANT_CONFIG.currency,
    mc: BHIM_MERCHANT_CONFIG.mcc,
  });
  return `upi://pay?${params.toString()}`;
}

/**
 * Validate standard UPI VPA format (e.g. rajesh@okicici, 9876543210@ybl).
 */
export function isValidUpiVpa(vpa) {
  return /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/.test(vpa.trim());
}

/**
 * Generate a 12-digit simulated NPCI RRN / UTR reference.
 */
export function generateUtrNumber() {
  return '4348' + Math.floor(10000000 + Math.random() * 89999999);
}

/**
 * Create a structured BHIM UPI webhook payload for audit logs.
 */
export function buildBhimWebhookPayload(fee, txId, utr, payerVpa) {
  return {
    event: 'upi.payment.captured',
    gateway: 'BHIM_UPI_NPCI_API_v2',
    merchantId: BHIM_MERCHANT_CONFIG.merchantId,
    merchantVpa: BHIM_MERCHANT_CONFIG.vpa,
    payerVpa: payerVpa || 'qr-scan@upi',
    txnId: txId,
    utr,
    feeId: fee.id,
    student: fee.student,
    amount: fee.amount,
    currency: 'INR',
    status: 'SUCCESS',
    timestamp: new Date().toISOString(),
  };
}
