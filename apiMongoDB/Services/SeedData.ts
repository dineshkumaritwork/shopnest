import bcrypt from "bcrypt";
import { CATEGORIES } from "../Models/CategoryModel";
import { PRODUCTS } from "../Models/ProductModel";
import User from "../Models/UserModel";
import { ORDERS } from "../Models/OrderModel";
import { BASE_URL } from "../config";

export const seedInitialDataIfEmpty = async (force = false): Promise<{
    seeded: boolean;
    categoriesCount: number;
    productsCount: number;
}> => {
    const existingCategories = await CATEGORIES.countDocuments();
    const existingProducts = await PRODUCTS.countDocuments();

    if (!force && (existingCategories > 0 || existingProducts > 0)) {
        return {
            seeded: false,
            categoriesCount: existingCategories,
            productsCount: existingProducts,
        };
    }

    if (force) {
        await Promise.all([
            CATEGORIES.deleteMany({}),
            PRODUCTS.deleteMany({}),
            ORDERS.deleteMany({}),
        ]);
    }

    const asset = (filename: string) => `${BASE_URL}/assets/${filename}`;

    const createdCategories = await CATEGORIES.insertMany([
        {
            name: "Sport Motorcycles",
            images: [asset("Motorcycle-1740806979146.png")],
        },
        {
            name: "Fine Spirits & Cocktails",
            images: [asset("Liquor-1740806533435.png")],
        },
        {
            name: "Touring & Heritage",
            images: [asset("VFR800-1740807144839.png")],
        },
        {
            name: "Signature Mixology",
            images: [asset("Martini-1740806687757.png")],
        },
    ]);

    const [motoCat, spiritsCat, touringCat, mixologyCat] = createdCategories;

    const createdProducts = await PRODUCTS.insertMany([
        {
            name: "Honda CBR600RR ABS Track Edition",
            images: [
                asset("CBR600RR-1740807097218.jpg"),
                asset("Motorcycle-1740806979146.png"),
            ],
            price: 12199,
            oldPrice: 13499,
            description:
                "Supersport 599cc inline-four với hệ thống IMU 6 trục, Quickshifter hai chiều, phanh ABS trong cua và thiết kế khí động học MotoGP.",
            quantity: 8,
            inStock: true,
            isFeatured: true,
            category: motoCat._id,
            color: "Grand Prix Red",
            size: "600cc",
            view: 245,
        },
        {
            name: "Yamaha XSR900 Neo-Retro",
            images: [
                asset("XSR900-1740807050400.jpg"),
                asset("Motorcycle-1740806979146.png"),
            ],
            price: 10299,
            oldPrice: 11200,
            description:
                "Động cơ CP3 890cc mạnh mẽ kết hợp khung sườn Deltabox nhôm đúc, phong cách Sport Heritage lấy cảm hứng từ xe đua thập niên 80.",
            quantity: 12,
            inStock: true,
            isFeatured: true,
            category: motoCat._id,
            color: "Legend Blue",
            size: "890cc",
            view: 198,
        },
        {
            name: "Honda VFR800F Interceptor V4",
            images: [
                asset("VFR800-1740807144839.png"),
                asset("CBR600RR-1740807097218.jpg"),
            ],
            price: 11490,
            oldPrice: 12750,
            description:
                "Sport-touring huyền thoại trang bị khối động cơ V4-VTEC 782cc mượt mà, gắp đơn Pro-Arm và hệ thống kiểm soát lực kéo HSTC.",
            quantity: 6,
            inStock: true,
            isFeatured: true,
            category: touringCat._id,
            color: "Pearl Glare White",
            size: "782cc",
            view: 176,
        },
        {
            name: "Negroni Artisanal Reserve 750ml",
            images: [
                asset("Liquor-1740806533435.png"),
                asset("Martini-1740806687757.png"),
            ],
            price: 68,
            oldPrice: 85,
            description:
                "Phối trộn thủ công theo tỷ lệ chuẩn Ý giữa London Dry Gin, Vermouth Rosso ủ thùng gỗ sồi và thảo mộc đắng cam đỏ vùng Sicily.",
            quantity: 35,
            inStock: true,
            isFeatured: true,
            category: mixologyCat._id,
            color: "Ruby Amber",
            size: "750ml",
            view: 154,
        },
        {
            name: "Classic Dry Martini Botanical Set",
            images: [
                asset("Martini-1740806687757.png"),
                asset("Liquor-1740806533435.png"),
            ],
            price: 79,
            oldPrice: 95,
            description:
                "Bộ sưu tập Martini thượng hạng với thảo mộc chưng cất lạnh, hương vỏ chanh vàng Amalfi và bạch đậu khấu tinh tế.",
            quantity: 24,
            inStock: true,
            isFeatured: false,
            category: mixologyCat._id,
            color: "Crystal Clear",
            size: "700ml",
            view: 112,
        },
        {
            name: "Single Malt Oak Cask Reserve 18Y",
            images: [
                asset("Liquor-1740806533435.png"),
                asset("Martini-1740806687757.png"),
            ],
            price: 185,
            oldPrice: 220,
            description:
                "Ủ 18 năm trong thùng gỗ sồi Sherry Oloroso tuyển chọn, hậu vị sâu lắng với hương mật ong rừng, vani khói nhẹ và trái cây khô.",
            quantity: 15,
            inStock: true,
            isFeatured: true,
            category: spiritsCat._id,
            color: "Deep Gold",
            size: "700ml",
            view: 210,
        },
    ]);

    const demoEmail = "demo@ecommerce.dev";
    const existingDemo = await User.findOne({ email: demoEmail });
    if (!existingDemo) {
        const hashedPassword = await bcrypt.hash("Demo@123", 10);
        const demoUser = await User.create({
            firstName: "Khoa",
            lastName: "Phạm",
            email: demoEmail,
            mobileNo: "0901234567",
            password: hashedPassword,
            deliveryInfo: [
                {
                    firstName: "Khoa",
                    lastName: "Phạm",
                    email: demoEmail,
                    mobileNo: "0901234567",
                    address: "7/1 Thành Thái, Phường 14",
                    deliveryInfo: "7/1 Thành Thái, Phường 14",
                    region: "Quận 10",
                    city: "TP. Hồ Chí Minh",
                    isDefault: true,
                },
            ],
        });

        await ORDERS.create({
            orderCode: "ORD-DEMO-001",
            userId: demoUser._id,
            items: [
                {
                    productId: String(createdProducts[3]._id),
                    name: createdProducts[3].name,
                    price: createdProducts[3].price,
                    quantity: 2,
                    image: createdProducts[3].images[0],
                    color: createdProducts[3].color,
                    size: createdProducts[3].size,
                },
            ],
            shippingAddress: {
                firstName: "Khoa",
                lastName: "Phạm",
                email: demoEmail,
                mobileNo: "0901234567",
                address: "7/1 Thành Thái, Phường 14",
                city: "TP. Hồ Chí Minh",
                region: "Quận 10",
            },
            paymentMethod: "Ví điện tử",
            paymentStatus: "Paid",
            status: "Delivered",
            totalAmount: createdProducts[3].price * 2,
            note: "Giao giờ hành chính",
        });
    }

    return {
        seeded: true,
        categoriesCount: createdCategories.length,
        productsCount: createdProducts.length,
    };
};
