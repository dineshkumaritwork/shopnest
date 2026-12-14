import { OnBoardingPrograms } from "../TypesCheck/OnboardingTypesCheck";

export const OnBoardingData: OnBoardingPrograms[] = [
    {
        _id: "onboarding1",
        text: "Khám Phá Bộ Sưu Tập Đẳng Cấp",
        subtitle:
            "Trải nghiệm mua sắm trực tuyến mượt mà với danh mục sản phẩm chính hãng tuyển chọn và ưu đãi độc quyền mỗi ngày.",
        imageUrl: require("../../assets/onboarding/cat404.json"),
        textColor: "#0F172A",
        backgroundColor: "#DBEAFE",
    },
    {
        _id: "onboarding2",
        text: "Thanh Toán Nhanh & Giao Hàng Tận Nơi",
        subtitle:
            "Quản lý giỏ hàng thông minh, đa dạng phương thức thanh toán an toàn và theo dõi trạng thái đơn hàng theo thời gian thực.",
        imageUrl: require("../../assets/onboarding/panda.json"),
        textColor: "#0F172A",
        backgroundColor: "#DCFCE7",
    },
];
