
import {
  getTotalOrders,
  getOrdersToday,
  getBestSellingFlavour,
} from "../models/statisticsModel.js";

export const getDashboardStats = async (req, res, next) => {
  try {
    const totalOrders = await getTotalOrders();
    const ordersToday = await getOrdersToday();
    const bestSellingFlavour = await getBestSellingFlavour();

    return res.status(200).json({
      success: true,
      stats: {
        totalOrders,
        ordersToday,
        bestSellingFlavour: bestSellingFlavour
          ? {
              name: bestSellingFlavour.flavour,
              quantitySold: bestSellingFlavour.totalSold,
            }
          : null,
      },
    });

  } catch (error) {
    next(error);
  }
};
