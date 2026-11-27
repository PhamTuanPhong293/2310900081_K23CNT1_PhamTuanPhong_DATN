export function getDemoPaymentInstructions(order) {
  if (!order) return null;
  const reference = `SN-DEMO-${order.orderCode}`;
  const amount = Number(order.totalAmount) || 0;
  return {
    amount,
    reference,
    qrPayload: `SACH NHA - THANH TOAN DEMO\nMa don: ${order.orderCode}\nSo tien: ${amount} VND\nNoi dung: ${reference}\nKhong chuyen tien that`,
  };
}
