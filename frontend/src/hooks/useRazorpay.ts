import { useState } from 'react';
import { paymentService } from '../services/payment.service';
import toast from 'react-hot-toast';

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: any) => void;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme?: {
    color?: string;
  };
  modal?: {
    ondismiss?: () => void;
  };
}

declare global {
  interface Window {
    Razorpay: any;
  }
}

export const useRazorpay = () => {
  const [isProcessing, setIsProcessing] = useState(false);

  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      // Check if already loaded
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const initiatePayment = async (
    bookingId: number,
    userDetails?: {
      name?: string;
      email?: string;
      contact?: string;
    }
  ): Promise<{ success: boolean; bookingId?: number }> => {
    return new Promise(async (resolve) => {
      try {
        setIsProcessing(true);

        // Load Razorpay script
        const scriptLoaded = await loadRazorpayScript();
        if (!scriptLoaded) {
          toast.error('Failed to load payment gateway');
          setIsProcessing(false);
          resolve({ success: false });
          return;
        }

        // Create order
        const orderData = await paymentService.createOrder(bookingId);

        // Razorpay options
        const options: RazorpayOptions = {
          key: orderData.keyId,
          amount: orderData.amount,
          currency: orderData.currency,
          name: 'UrbanRozgar',
          description: `Booking #${bookingId}`,
          order_id: orderData.orderId,
          handler: async (response: any) => {
            try {
              // Verify payment
              const verifyResult = await paymentService.verifyPayment({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });

              if (verifyResult.success) {
                toast.success('Payment successful!');
                setIsProcessing(false);
                resolve({ success: true, bookingId: verifyResult.data.bookingId });
              } else {
                toast.error('Payment verification failed');
                setIsProcessing(false);
                resolve({ success: false });
              }
            } catch (error: any) {
              console.error('Payment verification error:', error);
              toast.error(error.response?.data?.message || 'Payment verification failed');
              setIsProcessing(false);
              resolve({ success: false });
            }
          },
          prefill: userDetails,
          theme: {
            color: '#FF6A3D',
          },
          modal: {
            ondismiss: () => {
              toast.error('Payment cancelled');
              setIsProcessing(false);
              resolve({ success: false });
            },
          },
        };

        // Open Razorpay checkout
        const razorpay = new window.Razorpay(options);
        razorpay.open();
      } catch (error: any) {
        console.error('Payment initiation error:', error);
        toast.error(error.response?.data?.message || 'Failed to initiate payment');
        setIsProcessing(false);
        resolve({ success: false });
      }
    });
  };


  return {
    initiatePayment,
    isProcessing,
  };
};
