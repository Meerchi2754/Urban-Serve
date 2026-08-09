import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Clock,
  User,
  CreditCard,
  Loader2,
  CheckCircle,
  Home,
  Wallet,
  Sparkles,
  Gift,
  Info,
  Minus,
  Plus,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { bookingService } from '../services/booking.service';
import { loyaltyService, type LoyaltyWallet } from '../services/loyalty.service';
import PaymentModal from '../components/payment/PaymentModal';
import { useSelector } from 'react-redux';
import type { RootState } from '../store/store';

const BookingConfirmationPage: React.FC = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.auth.user);

  const [booking, setBooking] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // Loyalty state
  const [wallet, setWallet] = useState<LoyaltyWallet | null>(null);
  const [walletLoading, setWalletLoading] = useState(true);
  const [pointsToRedeem, setPointsToRedeem] = useState(0);
  const [isApplyingPoints, setIsApplyingPoints] = useState(false);
  const [pointsApplied, setPointsApplied] = useState(false);

  useEffect(() => {
    fetchBooking();
    fetchWallet();
  }, [bookingId]);

  const fetchBooking = async () => {
    try {
      const data = await bookingService.getBookingById(Number(bookingId));
      setBooking(data);
      // If booking already has loyalty points applied, reflect that
      if (data.loyaltyPointsUsed > 0) {
        setPointsToRedeem(data.loyaltyPointsUsed);
        setPointsApplied(true);
      }
    } catch (error: any) {
      toast.error('Failed to load booking details');
      navigate('/consumer/dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchWallet = async () => {
    try {
      const data = await loyaltyService.getWallet();
      setWallet(data);
    } catch (error) {
      // Wallet may not exist yet — that's okay
      setWallet(null);
    } finally {
      setWalletLoading(false);
    }
  };

  // Computed values
  const totalAmount = booking?.totalAmount || 0;
  const availablePoints = (wallet?.pointsBalance || 0) + (pointsApplied ? (booking?.loyaltyPointsUsed || 0) : 0);
  const maxRedeemablePoints = Math.min(availablePoints, Math.floor(totalAmount * 10));
  const discountAmount = Math.round((pointsToRedeem / 10) * 100) / 100;


  const handlePointsChange = useCallback((value: number) => {
    const clamped = Math.max(0, Math.min(value, maxRedeemablePoints));
    setPointsToRedeem(clamped);
    if (pointsApplied) setPointsApplied(false);
  }, [maxRedeemablePoints, pointsApplied]);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handlePointsChange(parseInt(e.target.value) || 0);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value) || 0;
    handlePointsChange(val);
  };

  const handleApplyPoints = async () => {
    if (!booking) return;
    try {
      setIsApplyingPoints(true);
      const updated = await bookingService.applyLoyaltyPoints(booking.id, pointsToRedeem);
      setBooking(updated);
      setPointsApplied(true);
      // Refresh wallet balance
      await fetchWallet();
      toast.success(
        pointsToRedeem > 0
          ? `${pointsToRedeem} loyalty points applied! You save ₹${discountAmount}`
          : 'Loyalty points removed',
        { icon: '🎉' }
      );
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to apply loyalty points');
    } finally {
      setIsApplyingPoints(false);
    }
  };

  const handleRemovePoints = async () => {
    if (!booking) return;
    try {
      setIsApplyingPoints(true);
      const updated = await bookingService.applyLoyaltyPoints(booking.id, 0);
      setBooking(updated);
      setPointsToRedeem(0);
      setPointsApplied(false);
      await fetchWallet();
      toast.success('Loyalty points removed');
    } catch (error: any) {
      toast.error('Failed to remove loyalty points');
    } finally {
      setIsApplyingPoints(false);
    }
  };

  const handlePaymentSuccess = (bookingId: number) => {
    setBooking((prev: any) => ({ ...prev, paymentStatus: 'PAID' }));
    toast.success('Payment successful!', { icon: '✅', duration: 2000 });
  };


  const incrementPoints = () => handlePointsChange(Math.min(pointsToRedeem + 10, maxRedeemablePoints));
  const decrementPoints = () => handlePointsChange(Math.max(pointsToRedeem - 10, 0));
  const setMaxPoints = () => handlePointsChange(maxRedeemablePoints);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0E0F12] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#FF6A3D] animate-spin" />
      </div>
    );
  }

  if (!booking) return null;

  const smartBrief = booking.smartBriefData;
  const displayFinalAmount = booking.finalPayableAmount ?? booking.totalAmount;
  const displayDiscount = booking.loyaltyDiscountAmount || 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0E0F12] py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Success Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex justify-center mb-4">
            <div className="relative">
              <div className="absolute inset-0 bg-[#2EE6A6] blur-2xl opacity-30 rounded-full" />
              <CheckCircle className="w-16 h-16 text-[#2EE6A6] relative" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            {booking.paymentStatus === 'PAID' ? 'Booking Confirmed!' : 'Booking Created!'}
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            Booking ID: <span className="text-[#FF6A3D] font-semibold">#{booking.id}</span>
          </p>
        </motion.div>

        {/* Booking Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 mb-6"
        >
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Booking Details</h2>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Home className="w-5 h-5 text-[#FF6A3D] mt-0.5" />
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Service</p>
                <p className="text-base font-semibold text-gray-900 dark:text-white">{booking.service.title}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <User className="w-5 h-5 text-[#FF6A3D] mt-0.5" />
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Provider</p>
                <p className="text-base font-semibold text-gray-900 dark:text-white">{booking.provider.user.name}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-[#FF6A3D] mt-0.5" />
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Scheduled Date</p>
                <p className="text-base font-semibold text-gray-900 dark:text-white">
                  {new Date(booking.scheduledDate).toLocaleDateString('en-US', {
                    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                  })}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#FF6A3D] mt-0.5" />
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Time Slot</p>
                <p className="text-base font-semibold text-gray-900 dark:text-white">{booking.scheduledTime}</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Smart Brief Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 mb-6"
        >
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Service Requirements</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Space Size</p>
              <p className="text-base font-semibold text-gray-900 dark:text-white capitalize">
                {smartBrief.spaceSize.replace('-', ' ')}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Desired Outcome</p>
              <p className="text-base font-semibold text-gray-900 dark:text-white capitalize">
                {smartBrief.desiredOutcome.replace('-', ' ')}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Service History</p>
              <p className="text-base font-semibold text-gray-900 dark:text-white capitalize">
                {smartBrief.serviceHistory.replace('-', ' ')}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Special Requirements</p>
              <p className="text-base font-semibold text-gray-900 dark:text-white">
                {smartBrief.requirements.length > 0
                  ? `${smartBrief.requirements.length} selected`
                  : 'None'}
              </p>
            </div>
          </div>
        </motion.div>

        {/* ============================================ */}
        {/* LOYALTY POINTS SECTION */}
        {/* ============================================ */}
        {booking.paymentStatus !== 'PAID' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="bg-gradient-to-br from-[#151821] to-[#1A1D2B] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 mb-6 relative overflow-hidden"
          >
            {/* Decorative glow */}
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-[#2EE6A6]/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-[#FF6A3D]/10 rounded-full blur-3xl" />

            <div className="relative">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#2EE6A6]/20 to-[#2EE6A6]/5 flex items-center justify-center">
                  <Gift className="w-5 h-5 text-[#2EE6A6]" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">Redeem Loyalty Points</h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Platform discount • 10 points = ₹1</p>
                </div>
              </div>

              {walletLoading ? (
                <div className="flex items-center justify-center py-6">
                  <Loader2 className="w-5 h-5 text-[#2EE6A6] animate-spin" />
                  <span className="text-gray-500 dark:text-gray-400 text-sm ml-2">Loading wallet...</span>
                </div>
              ) : !wallet || availablePoints === 0 ? (
                <div className="bg-gray-100 dark:bg-[#1E2029] rounded-lg p-4 border border-gray-200 dark:border-[#2A2D3A]">
                  <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                    <Wallet className="w-4 h-4" />
                    <span className="text-sm">
                      {!wallet
                        ? 'No loyalty wallet found. Complete bookings to earn points!'
                        : 'You have 0 points available. Complete more bookings to earn!'}
                    </span>
                  </div>
                </div>
              ) : (
                <>
                  {/* Available Points Badge */}
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-3">
                      <div className="bg-[#2EE6A6]/10 border border-[#2EE6A6]/30 rounded-lg px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-[#2EE6A6]" />
                          <span className="text-2xl font-bold text-[#2EE6A6]">{availablePoints}</span>
                          <span className="text-xs text-[#2EE6A6]/70">pts available</span>
                        </div>
                        <p className="text-[10px] text-gray-500 mt-0.5">
                          Worth ₹{(availablePoints / 10).toFixed(0)} in discount
                        </p>
                      </div>
                    </div>

                    {maxRedeemablePoints > 0 && (
                      <button
                        onClick={setMaxPoints}
                        className="text-xs text-[#2EE6A6] hover:text-[#2EE6A6]/80 font-medium px-3 py-1.5 bg-[#2EE6A6]/10 rounded-md transition-colors border border-[#2EE6A6]/20 hover:border-[#2EE6A6]/40"
                      >
                        Use Max ({maxRedeemablePoints})
                      </button>
                    )}
                  </div>

                  {/* Points Input & Slider */}
                  <div className="space-y-4">
                    {/* Number Input with +/- buttons */}
                    <div className="flex items-center gap-3">
                      <button
                        onClick={decrementPoints}
                        disabled={pointsToRedeem <= 0}
                        className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:border-[#FF6A3D] transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <Minus className="w-4 h-4" />
                      </button>

                      <div className="flex-1 relative">
                        <input
                          type="number"
                          value={pointsToRedeem}
                          onChange={handleInputChange}
                          min={0}
                          max={maxRedeemablePoints}
                          className="w-full text-center text-xl font-bold bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#2EE6A6] transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          style={{ maxWidth: '100%' }}
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500">
                          points
                        </span>
                      </div>

                      <button
                        onClick={incrementPoints}
                        disabled={pointsToRedeem >= maxRedeemablePoints}
                        className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:border-[#2EE6A6] transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Slider */}
                    <div className="px-1">
                      <input
                        type="range"
                        min={0}
                        max={maxRedeemablePoints}
                        step={10}
                        value={pointsToRedeem}
                        onChange={handleSliderChange}
                        className="w-full h-2 rounded-lg appearance-none cursor-pointer"
                        style={{
                          background: `linear-gradient(to right, #2EE6A6 0%, #2EE6A6 ${(pointsToRedeem / maxRedeemablePoints) * 100}%, #1E2029 ${(pointsToRedeem / maxRedeemablePoints) * 100}%, #1E2029 100%)`,
                        }}
                      />
                      <div className="flex justify-between text-[10px] text-gray-600 mt-1">
                        <span>0</span>
                        <span>{maxRedeemablePoints} pts</span>
                      </div>
                    </div>

                    {/* Live Discount Preview */}
                    <AnimatePresence mode="wait">
                      {pointsToRedeem > 0 && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="bg-[#2EE6A6]/5 border border-[#2EE6A6]/20 rounded-lg p-3"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Sparkles className="w-3.5 h-3.5 text-[#2EE6A6]" />
                              <span className="text-sm text-[#2EE6A6]">
                                {pointsToRedeem} points = ₹{discountAmount.toFixed(2)} discount
                              </span>
                            </div>
                            <span className="text-xs text-gray-500">
                              {pointsApplied ? '✓ Applied' : 'Preview'}
                            </span>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Apply / Remove Buttons */}
                    <div className="flex gap-3">
                      <button
                        onClick={handleApplyPoints}
                        disabled={
                          isApplyingPoints ||
                          (pointsApplied && pointsToRedeem === booking.loyaltyPointsUsed) ||
                          pointsToRedeem === 0
                        }
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-[#2EE6A6] to-[#26D399] text-[#0E0F12] font-semibold rounded-lg hover:shadow-lg hover:shadow-[#2EE6A6]/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none"
                      >
                        {isApplyingPoints ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Gift className="w-4 h-4" />
                        )}
                        {isApplyingPoints
                          ? 'Applying...'
                          : pointsApplied
                          ? 'Update Points'
                          : 'Apply Points'}
                      </button>

                      {pointsApplied && (
                        <button
                          onClick={handleRemovePoints}
                          disabled={isApplyingPoints}
                          className="px-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] text-gray-500 dark:text-gray-400 hover:text-red-400 hover:border-red-500/30 font-medium rounded-lg transition-all disabled:opacity-50"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Info Notice */}
                  <div className="flex items-start gap-2 mt-4 p-3 bg-gray-100 dark:bg-[#1E2029]/50 rounded-lg">
                    <Info className="w-3.5 h-3.5 text-gray-500 mt-0.5 flex-shrink-0" />
                    <p className="text-[11px] text-gray-500 leading-relaxed">
                      Loyalty discount is funded by Urban Rozgar — your provider receives full payment. Points are deducted on apply and restored if booking is cancelled.
                    </p>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}

        {/* ============================================ */}
        {/*  ORDER SUMMARY & PAYMENT */}
        {/* ============================================ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 mb-6"
        >
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Order Summary</h2>

          <div className="space-y-3 mb-5">
            {/* Service Amount */}
            <div className="flex justify-between items-center">
              <span className="text-gray-500 dark:text-gray-400 text-sm">Service Amount</span>
              <span className="text-gray-900 dark:text-white font-semibold">
                ₹{totalAmount.toLocaleString('en-IN')}
              </span>
            </div>

            {/* Loyalty Discount */}
            <AnimatePresence>
              {displayDiscount > 0 && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="flex justify-between items-center"
                >
                  <div className="flex items-center gap-2">
                    <Gift className="w-3.5 h-3.5 text-[#2EE6A6]" />
                    <span className="text-[#2EE6A6] text-sm">
                      Loyalty Discount
                      <span className="text-[#2EE6A6]/60 text-xs ml-1">
                        ({booking.loyaltyPointsUsed || 0} pts)
                      </span>
                    </span>
                  </div>
                  <span className="text-[#2EE6A6] font-semibold">
                    -₹{displayDiscount.toFixed(2)}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Divider */}
            <div className="border-t border-gray-200 dark:border-[#2A2D3A] pt-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-900 dark:text-white font-bold">Total Payable</span>
                <div className="text-right">
                  {displayDiscount > 0 && (
                    <span className="text-gray-500 text-sm line-through mr-2">
                      ₹{totalAmount.toLocaleString('en-IN')}
                    </span>
                  )}
                  <span className="text-2xl font-bold text-[#FF6A3D]">
                    ₹{displayFinalAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
              {displayDiscount > 0 && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-right text-xs text-[#2EE6A6] mt-1"
                >
                  You save ₹{displayDiscount.toFixed(2)} with loyalty points! 🎉
                </motion.p>
              )}
            </div>

            {/* Payment Status */}
            {booking.paymentStatus === 'PAID' && (
              <div className="flex items-center justify-center gap-2 py-2 bg-[#2EE6A6]/10 rounded-lg border border-[#2EE6A6]/30">
                <CheckCircle className="w-4 h-4 text-[#2EE6A6]" />
                <span className="text-sm font-bold text-[#2EE6A6]">PAID</span>
              </div>
            )}
          </div>

          {/* Action Button */}
          {booking.paymentStatus === 'PAID' ? (
            <button
              onClick={() => navigate('/consumer/bookings')}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-[#2EE6A6] hover:bg-[#26D399] text-[#0E0F12] font-semibold rounded-lg transition-all shadow-lg shadow-[#2EE6A6]/20"
            >
              <CheckCircle className="w-5 h-5" />
              Go to My Bookings
            </button>
          ) : (
            <button
              onClick={() => setShowPaymentModal(true)}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-[#FF6A3D] to-[#FF8C42] text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-[#FF6A3D]/20 transition-all"
            >
              <CreditCard className="w-5 h-5" />
              Proceed to Payment — ₹{displayFinalAmount.toLocaleString('en-IN')}
            </button>
          )}
        </motion.div>

        {/* Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className={`${
            booking.paymentStatus === 'PAID'
              ? 'bg-[#2EE6A6]/10 border-[#2EE6A6]/30'
              : 'bg-[#FF6A3D]/10 border-[#FF6A3D]/30'
          } border rounded-xl p-4`}
        >
          <p className="text-sm text-gray-300">
            {booking.paymentStatus === 'PAID' ? (
              <>
                <span className="font-semibold text-[#2EE6A6]">Payment Confirmed:</span> The
                provider has been notified. They will review your booking and accept it shortly. You
                can track progress in My Bookings.
              </>
            ) : (
              <>
                <span className="font-semibold text-[#FF6A3D]">Next Steps:</span> After payment,
                the provider will review and accept your booking. You'll receive a confirmation
                email once accepted.
              </>
            )}
          </p>
        </motion.div>
      </div>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        bookingId={booking.id}
        amount={booking.finalPayableAmount ?? booking.totalAmount}
        originalAmount={booking.totalAmount}
        discountAmount={booking.loyaltyDiscountAmount || 0}
        onSuccess={handlePaymentSuccess}
        userDetails={{
          name: user?.name,
          email: user?.email,
          contact: user?.phoneNumber,
        }}
      />
    </div>
  );
};

export default BookingConfirmationPage;
