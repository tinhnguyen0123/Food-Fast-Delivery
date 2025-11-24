import Review from "../models/review.models.js";

class ReviewRepository {
    // Tạo review mới
    async createReview(reviewData) {
        const review = new Review(reviewData);
        return await review.save();
    }

    // Tìm review theo order và product (để kiểm tra duplicate)
    async findReviewByOrderAndProduct(orderId, productId, userId) {
        return await Review.findOne({ orderId, productId, userId });
    }

    // Lấy tất cả reviews của một product
    async findReviewsByProduct(productId, options = {}) {
        const { page = 1, limit = 10, sort = { createdAt: -1 } } = options;
        const skip = (page - 1) * limit;

        const reviews = await Review.find({ productId })
            .populate("userId", "name email")
            .populate("restaurantResponse.respondedBy", "name")
            .sort(sort)
            .skip(skip)
            .limit(limit);

        const total = await Review.countDocuments({ productId });

        return {
            reviews,
            total,
            page,
            totalPages: Math.ceil(total / limit),
        };
    }

    // Lấy tất cả reviews của một restaurant
    async findReviewsByRestaurant(restaurantId, options = {}) {
        const { page = 1, limit = 20, sort = { createdAt: -1 }, hasResponse } = options;
        const skip = (page - 1) * limit;

        const query = { restaurantId };

        // Filter theo trạng thái phản hồi
        if (hasResponse === true) {
            query.restaurantResponse = { $ne: null };
        } else if (hasResponse === false) {
            query.restaurantResponse = null;
        }

        const reviews = await Review.find(query)
            .populate("userId", "name email")
            .populate("productId", "name image")
            .populate("restaurantResponse.respondedBy", "name")
            .sort(sort)
            .skip(skip)
            .limit(limit);

        const total = await Review.countDocuments(query);

        return {
            reviews,
            total,
            page,
            totalPages: Math.ceil(total / limit),
        };
    }

    // Cập nhật phản hồi của nhà hàng
    async updateRestaurantResponse(reviewId, responseData) {
        return await Review.findByIdAndUpdate(
            reviewId,
            { restaurantResponse: responseData },
            { new: true }
        ).populate("userId", "name email")
            .populate("productId", "name image");
    }

    // Lấy thống kê rating cho product
    async getProductStats(productId) {
        const stats = await Review.aggregate([
            { $match: { productId: new mongoose.Types.ObjectId(productId) } },
            {
                $group: {
                    _id: null,
                    averageRating: { $avg: "$rating" },
                    totalReviews: { $sum: 1 },
                    ratingDistribution: {
                        $push: "$rating"
                    }
                }
            }
        ]);

        if (stats.length === 0) {
            return {
                averageRating: 0,
                totalReviews: 0,
                ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
            };
        }

        // Tính phân bổ rating
        const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        stats[0].ratingDistribution.forEach(rating => {
            distribution[rating] = (distribution[rating] || 0) + 1;
        });

        return {
            averageRating: Math.round(stats[0].averageRating * 10) / 10,
            totalReviews: stats[0].totalReviews,
            ratingDistribution: distribution
        };
    }

    // Lấy thống kê rating cho restaurant
    async getRestaurantStats(restaurantId) {
        const stats = await Review.aggregate([
            { $match: { restaurantId: new mongoose.Types.ObjectId(restaurantId) } },
            {
                $group: {
                    _id: null,
                    averageRating: { $avg: "$rating" },
                    totalReviews: { $sum: 1 },
                    ratingDistribution: {
                        $push: "$rating"
                    }
                }
            }
        ]);

        if (stats.length === 0) {
            return {
                averageRating: 0,
                totalReviews: 0,
                ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
            };
        }

        const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        stats[0].ratingDistribution.forEach(rating => {
            distribution[rating] = (distribution[rating] || 0) + 1;
        });

        return {
            averageRating: Math.round(stats[0].averageRating * 10) / 10,
            totalReviews: stats[0].totalReviews,
            ratingDistribution: distribution
        };
    }

    // Tìm review theo ID
    async findReviewById(reviewId) {
        return await Review.findById(reviewId)
            .populate("userId", "name email")
            .populate("productId", "name image")
            .populate("restaurantId", "name");
    }
}

export default new ReviewRepository();
