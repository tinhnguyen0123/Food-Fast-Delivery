import ReviewRepository from "../repositories/review.repositories.js";
import Order from "../models/order.models.js";

class ReviewService {
    // Submit review mới
    async submitReview(userId, reviewData) {
        const { orderId, productId, rating, comment } = reviewData;

        // 1. Kiểm tra order tồn tại và thuộc về user
        const order = await Order.findById(orderId).populate("restaurantId");
        if (!order) {
            throw new Error("Không tìm thấy đơn hàng");
        }

        if (order.userId.toString() !== userId) {
            throw new Error("Bạn không có quyền đánh giá đơn hàng này");
        }

        // 2. Kiểm tra order đã hoàn thành
        if (order.status !== "completed") {
            throw new Error("Chỉ có thể đánh giá đơn hàng đã hoàn thành");
        }

        // 3. Kiểm tra product có trong order không
        const productInOrder = order.items.find(
            item => item.productId.toString() === productId
        );
        if (!productInOrder) {
            throw new Error("Sản phẩm không có trong đơn hàng này");
        }

        // 4. Kiểm tra đã review chưa
        const existingReview = await ReviewRepository.findReviewByOrderAndProduct(
            orderId,
            productId,
            userId
        );
        if (existingReview) {
            throw new Error("Bạn đã đánh giá sản phẩm này rồi");
        }

        // 5. Validate rating
        if (!rating || rating < 1 || rating > 5 || !Number.isInteger(rating)) {
            throw new Error("Đánh giá phải từ 1 đến 5 sao");
        }

        // 6. Tạo review
        const review = await ReviewRepository.createReview({
            orderId,
            userId,
            productId,
            restaurantId: order.restaurantId._id,
            rating,
            comment: comment || "",
        });

        return review;
    }

    // Lấy reviews của product
    async getProductReviews(productId, options = {}) {
        return await ReviewRepository.findReviewsByProduct(productId, options);
    }

    // Lấy reviews của restaurant
    async getRestaurantReviews(restaurantId, userId, userRole, options = {}) {
        // Kiểm tra quyền: chỉ owner hoặc admin mới xem được
        if (userRole !== "admin") {
            const Restaurant = (await import("../models/restaurant.models.js")).default;
            const restaurant = await Restaurant.findById(restaurantId);
            if (!restaurant) {
                throw new Error("Không tìm thấy nhà hàng");
            }
            if (restaurant.ownerId.toString() !== userId) {
                throw new Error("Bạn không có quyền xem đánh giá của nhà hàng này");
            }
        }

        return await ReviewRepository.findReviewsByRestaurant(restaurantId, options);
    }

    // Phản hồi review
    async respondToReview(reviewId, userId, userRole, responseData) {
        const { text, isAutomatic = false } = responseData;

        // 1. Tìm review
        const review = await ReviewRepository.findReviewById(reviewId);
        if (!review) {
            throw new Error("Không tìm thấy đánh giá");
        }

        // 2. Kiểm tra quyền
        if (userRole !== "admin") {
            const Restaurant = (await import("../models/restaurant.models.js")).default;
            const restaurant = await Restaurant.findById(review.restaurantId);
            if (!restaurant || restaurant.ownerId.toString() !== userId) {
                throw new Error("Bạn không có quyền phản hồi đánh giá này");
            }
        }

        // 3. Tạo response data
        const response = {
            text: isAutomatic ? "Cảm ơn bạn đã góp ý cho nhà hàng" : text,
            isAutomatic,
            respondedAt: new Date(),
            respondedBy: isAutomatic ? null : userId,
        };

        // 4. Cập nhật review
        const updatedReview = await ReviewRepository.updateRestaurantResponse(
            reviewId,
            response
        );

        return updatedReview;
    }

    // Lấy thống kê product
    async getProductStats(productId) {
        return await ReviewRepository.getProductStats(productId);
    }

    // Lấy thống kê restaurant
    async getRestaurantStats(restaurantId) {
        return await ReviewRepository.getRestaurantStats(restaurantId);
    }

    // Lấy reviews của user cho một order cụ thể
    async getUserReviewsForOrder(userId, orderId) {
        const order = await Order.findById(orderId);
        if (!order) {
            throw new Error("Không tìm thấy đơn hàng");
        }

        if (order.userId.toString() !== userId) {
            throw new Error("Bạn không có quyền xem đánh giá của đơn hàng này");
        }

        const Review = (await import("../models/review.models.js")).default;
        const reviews = await Review.find({ orderId, userId })
            .populate("productId", "name image");

        return reviews;
    }
}

export default new ReviewService();
