import { Request, Response } from "express";
import mongoose from "mongoose";
import { ORDERS, OrderItemDoc } from "../Models/OrderModel";
import { PRODUCTS } from "../Models/ProductModel";
import { CreateOrderParams } from "../dto/Order";

const generateOrderCode = (): string => {
    const stamp = Date.now().toString(36).toUpperCase();
    const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `ORD-${stamp}-${rand}`;
};

export const createOrder = async (req: Request, res: Response): Promise<void> => {
    const { userId, items, shippingAddress, paymentMethod, note } = req.body as CreateOrderParams;

    if (!Array.isArray(items) || items.length === 0) {
        res.status(400).json({
            error: "Giỏ hàng trống, không thể tạo đơn hàng.",
            message: "Order must contain at least one item.",
        });
        return;
    }

    if (
        !shippingAddress ||
        !shippingAddress.firstName?.trim() ||
        !shippingAddress.lastName?.trim() ||
        !shippingAddress.mobileNo?.trim() ||
        !shippingAddress.address?.trim() ||
        !shippingAddress.city?.trim()
    ) {
        res.status(400).json({
            error: "Vui lòng điền đầy đủ thông tin người nhận và địa chỉ giao hàng.",
            message: "Complete shipping address is required.",
        });
        return;
    }

    if (!paymentMethod || !paymentMethod.trim()) {
        res.status(400).json({
            error: "Vui lòng chọn phương thức thanh toán.",
            message: "Payment method is required.",
        });
        return;
    }

    const deductedItems: { productId: string; quantity: number }[] = [];

    try {
        const normalizedItems: OrderItemDoc[] = [];
        let calculatedTotal = 0;

        for (const rawItem of items) {
            const qty = Number(rawItem.quantity);
            if (!Number.isInteger(qty) || qty <= 0) {
                res.status(400).json({
                    error: `Số lượng không hợp lệ cho sản phẩm "${rawItem.name || ""}".`,
                    message: "Invalid item quantity.",
                });
                return;
            }

            let unitPrice = Number(rawItem.price);
            let productName = String(rawItem.name || "").trim();
            let productImage = rawItem.image || "";

            if (rawItem.productId && mongoose.isValidObjectId(rawItem.productId)) {
                const updatedProduct = await PRODUCTS.findOneAndUpdate(
                    { _id: rawItem.productId, quantity: { $gte: qty } },
                    { $inc: { quantity: -qty } },
                    { new: true }
                );

                if (!updatedProduct) {
                    const existing = await PRODUCTS.findById(rawItem.productId);
                    // Roll back previously deducted stock in this request
                    for (const prev of deductedItems) {
                        await PRODUCTS.findByIdAndUpdate(prev.productId, {
                            $inc: { quantity: prev.quantity },
                            $set: { inStock: true },
                        });
                    }

                    if (!existing) {
                        res.status(404).json({
                            error: `Không tìm thấy sản phẩm "${productName || rawItem.productId}".`,
                            message: "Product not found.",
                        });
                        return;
                    }

                    res.status(400).json({
                        error: `Sản phẩm "${existing.name}" chỉ còn ${existing.quantity} sản phẩm trong kho.`,
                        message: `Insufficient stock for ${existing.name}.`,
                    });
                    return;
                }

                deductedItems.push({ productId: String(updatedProduct._id), quantity: qty });
                if (updatedProduct.quantity <= 0 && updatedProduct.inStock) {
                    updatedProduct.inStock = false;
                    await updatedProduct.save();
                }

                unitPrice = updatedProduct.price;
                productName = updatedProduct.name;
                productImage = productImage || updatedProduct.images[0] || "";
            }

            if (Number.isNaN(unitPrice) || unitPrice < 0 || !productName) {
                for (const prev of deductedItems) {
                    await PRODUCTS.findByIdAndUpdate(prev.productId, {
                        $inc: { quantity: prev.quantity },
                        $set: { inStock: true },
                    });
                }
                res.status(400).json({
                    error: "Thông tin sản phẩm trong đơn hàng không hợp lệ.",
                    message: "Invalid order item payload.",
                });
                return;
            }

            calculatedTotal += unitPrice * qty;
            normalizedItems.push({
                productId: rawItem.productId,
                name: productName,
                price: unitPrice,
                quantity: qty,
                image: productImage,
                color: rawItem.color || "",
                size: rawItem.size || "",
            });
        }

        const isCashOnDelivery =
            paymentMethod.toLowerCase().includes("tiền mặt") ||
            paymentMethod.toLowerCase().includes("cod");

        const order = new ORDERS({
            orderCode: generateOrderCode(),
            userId: userId && mongoose.isValidObjectId(userId) ? new mongoose.Types.ObjectId(userId) : undefined,
            items: normalizedItems,
            shippingAddress: {
                firstName: shippingAddress.firstName.trim(),
                lastName: shippingAddress.lastName.trim(),
                email: (shippingAddress.email || "").trim(),
                mobileNo: shippingAddress.mobileNo.trim(),
                address: shippingAddress.address.trim(),
                city: shippingAddress.city.trim(),
                region: (shippingAddress.region || "").trim(),
            },
            paymentMethod: paymentMethod.trim(),
            paymentStatus: isCashOnDelivery ? "Pending" : "Paid",
            status: isCashOnDelivery ? "Pending" : "Confirmed",
            totalAmount: Math.round(calculatedTotal * 100) / 100,
            note: (note || "").trim(),
        });

        await order.save();

        res.status(201).json({
            message: "Đặt hàng thành công!",
            order,
        });
    } catch (error: unknown) {
        for (const prev of deductedItems) {
            await PRODUCTS.findByIdAndUpdate(prev.productId, {
                $inc: { quantity: prev.quantity },
                $set: { inStock: true },
            });
        }
        const err = error as Error;
        res.status(500).json({ error: err.message, message: err.message });
    }
};

export const getOrdersByUser = async (req: Request, res: Response): Promise<void> => {
    const { userId } = req.params;
    if (!mongoose.isValidObjectId(userId)) {
        res.status(400).json({ error: "ID người dùng không hợp lệ.", message: "Invalid user ID." });
        return;
    }

    try {
        const orders = await ORDERS.find({ userId }).sort({ createdAt: -1 });
        res.status(200).json(orders);
    } catch (error: unknown) {
        const err = error as Error;
        res.status(500).json({ error: err.message, message: err.message });
    }
};

export const getOrderById = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        res.status(400).json({ error: "ID đơn hàng không hợp lệ.", message: "Invalid order ID." });
        return;
    }

    try {
        const order = await ORDERS.findById(id);
        if (!order) {
            res.status(404).json({ error: "Không tìm thấy đơn hàng.", message: "Order not found." });
            return;
        }
        res.status(200).json(order);
    } catch (error: unknown) {
        const err = error as Error;
        res.status(500).json({ error: err.message, message: err.message });
    }
};

export const cancelOrder = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        res.status(400).json({ error: "ID đơn hàng không hợp lệ.", message: "Invalid order ID." });
        return;
    }

    try {
        const order = await ORDERS.findById(id);
        if (!order) {
            res.status(404).json({ error: "Không tìm thấy đơn hàng.", message: "Order not found." });
            return;
        }

        if (order.status === "Cancelled") {
            res.status(400).json({ error: "Đơn hàng này đã được hủy trước đó.", message: "Order already cancelled." });
            return;
        }

        if (order.status === "Shipped" || order.status === "Delivered") {
            res.status(400).json({
                error: "Không thể hủy đơn hàng đang giao hoặc đã giao thành công.",
                message: "Cannot cancel shipped or delivered order.",
            });
            return;
        }

        // Restore product stock
        for (const item of order.items) {
            if (item.productId && mongoose.isValidObjectId(String(item.productId))) {
                await PRODUCTS.findByIdAndUpdate(String(item.productId), {
                    $inc: { quantity: item.quantity },
                    $set: { inStock: true },
                });
            }
        }

        order.status = "Cancelled";
        if (order.paymentStatus === "Paid") {
            order.paymentStatus = "Refunded";
        }
        await order.save();

        res.status(200).json({
            message: "Đã hủy đơn hàng và hoàn lại tồn kho thành công!",
            order,
        });
    } catch (error: unknown) {
        const err = error as Error;
        res.status(500).json({ error: err.message, message: err.message });
    }
};
