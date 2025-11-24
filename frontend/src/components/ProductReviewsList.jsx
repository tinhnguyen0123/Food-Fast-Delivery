import React from "react";
import { Star, User } from "lucide-react";

export default function ProductReviewsList({ reviews, stats, loading }) {
    if (loading) {
        return (
            <div className="bg-white rounded-lg shadow-md p-6">
                <p className="text-gray-500 text-center">Đang tải đánh giá...</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg shadow-md p-6">
            {/* Header with Stats */}
            <div className="mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Đánh giá sản phẩm</h3>

                {stats && stats.totalReviews > 0 ? (
                    <div className="flex items-center gap-6 pb-4 border-b">
                        {/* Average Rating */}
                        <div className="text-center">
                            <div className="text-4xl font-bold text-gray-900">
                                {stats.averageRating.toFixed(1)}
                            </div>
                            <div className="flex items-center justify-center mt-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                        key={star}
                                        className={`w-5 h-5 ${star <= Math.round(stats.averageRating)
                                                ? "fill-yellow-400 text-yellow-400"
                                                : "text-gray-300"
                                            }`}
                                    />
                                ))}
                            </div>
                            <p className="text-sm text-gray-600 mt-1">
                                {stats.totalReviews} đánh giá
                            </p>
                        </div>

                        {/* Rating Distribution */}
                        <div className="flex-1">
                            {[5, 4, 3, 2, 1].map((star) => {
                                const count = stats.ratingDistribution[star] || 0;
                                const percentage = stats.totalReviews > 0
                                    ? (count / stats.totalReviews) * 100
                                    : 0;

                                return (
                                    <div key={star} className="flex items-center gap-2 mb-1">
                                        <span className="text-sm text-gray-600 w-8">{star} ⭐</span>
                                        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-yellow-400 transition-all"
                                                style={{ width: `${percentage}%` }}
                                            />
                                        </div>
                                        <span className="text-sm text-gray-600 w-8 text-right">
                                            {count}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ) : (
                    <p className="text-gray-500 text-center py-4 border-b">
                        Chưa có đánh giá nào
                    </p>
                )}
            </div>

            {/* Reviews List */}
            {reviews && reviews.length > 0 ? (
                <div className="space-y-6">
                    {reviews.map((review) => (
                        <div key={review._id} className="border-b border-gray-200 pb-6 last:border-0">
                            {/* Review Header */}
                            <div className="flex items-start gap-3 mb-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                                    {review.userId?.name?.[0]?.toUpperCase() || <User className="w-5 h-5" />}
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center justify-between">
                                        <h4 className="font-semibold text-gray-900">
                                            {review.userId?.name || "Khách hàng"}
                                        </h4>
                                        <span className="text-sm text-gray-500">
                                            {new Date(review.createdAt).toLocaleDateString("vi-VN")}
                                        </span>
                                    </div>
                                    <div className="flex items-center mt-1">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <Star
                                                key={star}
                                                className={`w-4 h-4 ${star <= review.rating
                                                        ? "fill-yellow-400 text-yellow-400"
                                                        : "text-gray-300"
                                                    }`}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Review Comment */}
                            {review.comment && (
                                <p className="text-gray-700 mb-3 ml-13">{review.comment}</p>
                            )}

                            {/* Restaurant Response */}
                            {review.restaurantResponse && (
                                <div className="ml-13 bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-sm font-semibold text-blue-900">
                                            Phản hồi từ nhà hàng
                                        </span>
                                        {review.restaurantResponse.isAutomatic && (
                                            <span className="text-xs bg-blue-200 text-blue-800 px-2 py-0.5 rounded">
                                                Tự động
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-700">
                                        {review.restaurantResponse.text}
                                    </p>
                                    <p className="text-xs text-gray-500 mt-2">
                                        {new Date(review.restaurantResponse.respondedAt).toLocaleDateString("vi-VN")}
                                    </p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                stats && stats.totalReviews === 0 && (
                    <p className="text-gray-500 text-center py-8">
                        Hãy là người đầu tiên đánh giá sản phẩm này!
                    </p>
                )
            )}
        </div>
    );
}
