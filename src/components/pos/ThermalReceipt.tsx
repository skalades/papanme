import React from 'react';
import { format } from 'date-fns';

interface ThermalReceiptProps {
  businessName: string;
  businessAddress: string;
  businessPhone: string;
  transactionId: string;
  date: Date;
  cashierName: string;
  customerName: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  subtotal: number;
  taxAmount: number;
  serviceCharge: number;
  discountAmount: number;
  loyaltyPointsUsed: number;
  loyaltyPointsEarned: number;
  paymentMethod: string;
  receivedAmount: number;
  changeAmount: number;
  total: number;
}

const ThermalReceipt: React.FC<ThermalReceiptProps> = ({
  businessName,
  businessAddress,
  businessPhone,
  transactionId,
  date,
  cashierName,
  customerName,
  items,
  subtotal,
  taxAmount,
  serviceCharge,
  discountAmount,
  loyaltyPointsUsed,
  loyaltyPointsEarned,
  paymentMethod,
  receivedAmount,
  changeAmount,
  total,
}) => {
  return (
    <div className="w-[80mm] p-4 bg-white text-black font-mono text-[10px] uppercase leading-tight">
      {/* Header */}
      <div className="text-center mb-4">
        <h1 className="text-sm font-bold">{businessName}</h1>
        <p>{businessAddress}</p>
        <p>Telp: {businessPhone}</p>
      </div>

      {/* Info */}
      <div className="mb-4 border-b border-dashed border-black pb-2">
        <div className="flex justify-between">
          <span>Tgl:</span>
          <span>{format(date, 'dd/MM/yyyy HH:mm')}</span>
        </div>
        <div className="flex justify-between">
          <span>No:</span>
          <span>{transactionId.substring(0, 8)}</span>
        </div>
        <div className="flex justify-between">
          <span>Kasir:</span>
          <span>{cashierName}</span>
        </div>
        <div className="flex justify-between">
          <span>Cust:</span>
          <span>{customerName}</span>
        </div>
      </div>

      {/* Items */}
      <div className="mb-4 border-b border-dashed border-black pb-2">
        <table className="w-full">
          <thead>
            <tr className="text-left">
              <th className="font-normal">Item</th>
              <th className="font-normal text-right">Qty</th>
              <th className="font-normal text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={index}>
                <td className="py-1">{item.name}</td>
                <td className="text-right py-1">{item.quantity}</td>
                <td className="text-right py-1">{(item.price * item.quantity).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Summary */}
      <div className="space-y-1 mb-4 border-b border-dashed border-black pb-2">
        <div className="flex justify-between">
          <span>Subtotal:</span>
          <span>{subtotal.toLocaleString()}</span>
        </div>
        {taxAmount > 0 && (
          <div className="flex justify-between">
            <span>Pajak:</span>
            <span>{taxAmount.toLocaleString()}</span>
          </div>
        )}
        {serviceCharge > 0 && (
          <div className="flex justify-between">
            <span>Svc Charge:</span>
            <span>{serviceCharge.toLocaleString()}</span>
          </div>
        )}
        {(discountAmount > 0 || loyaltyPointsUsed > 0) && (
          <div className="flex justify-between">
            <span>Potongan:</span>
            <span>-{(Number(discountAmount) + Number(loyaltyPointsUsed)).toLocaleString()}</span>
          </div>
        )}
        <div className="flex justify-between font-bold text-sm pt-1 border-t border-dashed border-black mt-1">
          <span>Total:</span>
          <span>{total.toLocaleString()}</span>
        </div>
      </div>

      {/* Payment Details */}
      <div className="mb-4">
        <div className="flex justify-between">
          <span>Bayar ({paymentMethod}):</span>
          <span>{receivedAmount.toLocaleString()}</span>
        </div>
        <div className="flex justify-between">
          <span>Kembali:</span>
          <span>{changeAmount.toLocaleString()}</span>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center mt-6">
        <p>Terima Kasih</p>
        <p>Poin Didapat: {loyaltyPointsEarned}</p>
        <p className="mt-2">Layanan Terbaik Adalah Kebanggaan Kami</p>
      </div>

      {/* Print styles */}
      <style jsx>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .thermal-receipt, .thermal-receipt * {
            visibility: visible;
          }
          .thermal-receipt {
            position: absolute;
            left: 0;
            top: 0;
            width: 80mm;
          }
        }
      `}</style>
    </div>
  );
};

export default ThermalReceipt;
