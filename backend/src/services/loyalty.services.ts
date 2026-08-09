import prisma from '../config/prisma';

export class LoyaltyService {
  /**
   * Get or create loyalty wallet for a consumer
   */
  static async getOrCreateWallet(userId: number) {
    try {
      let wallet = await prisma.loyaltyWallet.findUnique({
        where: { consumerId: userId },
      });

      if (!wallet) {
        wallet = await prisma.loyaltyWallet.create({
          data: {
            consumerId: userId,
            pointsBalance: 0,
          },
        });
      }

      // Calculate equivalent discount value (1 point = ₹1)
      const discountValue = wallet.pointsBalance;

      return {
        id: wallet.id,
        pointsBalance: wallet.pointsBalance,
        discountValue,
        createdAt: wallet.createdAt,
        updatedAt: wallet.updatedAt,
      };
    } catch (error: any) {
      throw new Error(`Failed to get wallet: ${error.message}`);
    }
  }

  /**
   * Get transaction history with pagination
   */
  static async getTransactionHistory(
    userId: number,
    page: number = 1,
    limit: number = 10
  ) {
    try {
      const wallet = await prisma.loyaltyWallet.findUnique({
        where: { consumerId: userId },
      });

      if (!wallet) {
        return {
          transactions: [],
          pagination: {
            total: 0,
            page,
            limit,
            totalPages: 0,
          },
        };
      }

      const skip = (page - 1) * limit;

      const transactions = await prisma.loyaltyTransaction.findMany({
        where: { walletId: wallet.id },
        include: {
          booking: {
            select: {
              id: true,
              service: {
                select: {
                  title: true,
                },
              },
              totalAmount: true,
              createdAt: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limit,
      });

      const total = await prisma.loyaltyTransaction.count({
        where: { walletId: wallet.id },
      });

      // Format transactions
      const formattedTransactions = transactions.map((txn) => ({
        id: txn.id,
        points: txn.points,
        type: txn.type,
        description: this.getTransactionDescription(txn),
        createdAt: txn.createdAt,
        booking: txn.booking
          ? {
              id: txn.booking.id,
              serviceTitle: txn.booking.service.title,
              totalAmount: txn.booking.totalAmount,
            }
          : null,
      }));

      return {
        transactions: formattedTransactions,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error: any) {
      throw new Error(`Failed to get transaction history: ${error.message}`);
    }
  }

  /**
   * Award loyalty points for a booking
   */
  static async awardPoints(userId: number, bookingId: number, points: number) {
    try {
      const wallet = await this.getOrCreateWallet(userId);

      // Create transaction
      const transaction = await prisma.loyaltyTransaction.create({
        data: {
          walletId: wallet.id,
          bookingId,
          points,
          type: 'EARN',
        },
      });

      // Update wallet balance
      await prisma.loyaltyWallet.update({
        where: { id: wallet.id },
        data: {
          pointsBalance: {
            increment: points,
          },
        },
      });

      return transaction;
    } catch (error: any) {
      throw new Error(`Failed to award points: ${error.message}`);
    }
  }

  /**
   * Redeem loyalty points for a booking
   */
  static async redeemPoints(userId: number, bookingId: number, points: number) {
    try {
      const wallet = await this.getOrCreateWallet(userId);

      if (wallet.pointsBalance < points) {
        throw new Error('Insufficient loyalty points');
      }

      // Create transaction
      const transaction = await prisma.loyaltyTransaction.create({
        data: {
          walletId: wallet.id,
          bookingId,
          points: -points, // Negative for redemption
          type: 'REDEEM',
        },
      });

      // Update wallet balance
      await prisma.loyaltyWallet.update({
        where: { id: wallet.id },
        data: {
          pointsBalance: {
            decrement: points,
          },
        },
      });

      return transaction;
    } catch (error: any) {
      throw new Error(`Failed to redeem points: ${error.message}`);
    }
  }

  /**
   * Get transaction description based on type and booking
   */
  private static getTransactionDescription(transaction: any): string {
    if (transaction.type === 'EARN') {
      if (transaction.booking) {
        return `Earned from booking: ${transaction.booking.service.title}`;
      }
      return 'Points earned';
    } else {
      if (transaction.booking) {
        return `Redeemed for booking: ${transaction.booking.service.title}`;
      }
      return 'Points redeemed';
    }
  }
}
