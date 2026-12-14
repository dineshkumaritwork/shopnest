import React, { useState, useCallback, useContext } from "react";
import {
    View,
    SafeAreaView,
    KeyboardAvoidingView,
    StyleSheet,
    ScrollView,
    Platform,
    Pressable,
} from "react-native";
import { TextInput, Button, Text, HelperText } from "react-native-paper";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { RootStackScreenProps } from "../Navigation/RootNavigator";
import { UserType } from "../Components/LoginRegisterComponents/UserContext";
import { API_BASE_URL } from "../config/api";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const UserAuth = ({
    navigation,
    route,
}: RootStackScreenProps<"UserLogin">) => {
    const { login } = useContext(UserType);

    const [form, setForm] = useState({
        firstName: route.params?.firstName ?? "",
        lastName: route.params?.lastName ?? "",
        email: route.params?.email ?? "",
        mobileNo: route.params?.mobileNo ?? "",
        password: "",
    });
    const [loading, setLoading] = useState(false);
    const [isRegisterMode, setIsRegisterMode] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [feedbackError, setFeedbackError] = useState<string | null>(null);

    const totalAmount = route.params?.totalAmount ?? 0;
    const redirectTo = route.params?.redirectTo;
    const previousScreen = route.params?.previousScreen ?? "";

    const handleChange = (key: keyof typeof form, value: string) => {
        setFeedbackError(null);
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    const getFieldError = (field: keyof typeof form): string | null => {
        if (!submitted) return null;
        const val = form[field].trim();
        if (field === "firstName" && isRegisterMode && !val) {
            return "Vui lòng nhập họ của bạn.";
        }
        if (field === "lastName" && isRegisterMode && !val) {
            return "Vui lòng nhập tên của bạn.";
        }
        if (field === "mobileNo" && isRegisterMode && val.length < 8) {
            return "Số điện thoại phải từ 8 chữ số trở lên.";
        }
        if (field === "email" && !EMAIL_REGEX.test(val)) {
            return "Địa chỉ email không hợp lệ.";
        }
        if (field === "password") {
            if (!form.password) return "Vui lòng nhập mật khẩu.";
            if (isRegisterMode && form.password.length < 6) {
                return "Mật khẩu đăng ký phải từ 6 ký tự trở lên.";
            }
        }
        return null;
    };

    const toggleAuthMode = useCallback(() => {
        setIsRegisterMode((prev) => !prev);
        setSubmitted(false);
        setFeedbackError(null);
    }, []);

    const fillDemoCredentials = () => {
        setIsRegisterMode(false);
        setSubmitted(false);
        setFeedbackError(null);
        setForm((prev) => ({
            ...prev,
            email: "demo@ecommerce.dev",
            password: "Demo@123",
        }));
    };

    const completeAuthRedirect = async (payload: any) => {
        const userObj = payload?.user || payload;
        const authToken = payload?.token || null;

        await login(userObj, authToken);

        if (redirectTo === "Payment" || previousScreen === "CartScreen") {
            navigation.replace("Payment", { totalAmount });
        } else {
            navigation.replace("TabsStack", { screen: "Home" });
        }
    };

    const extractErrorMessage = (error: unknown): string => {
        if (axios.isAxiosError(error)) {
            return (
                error.response?.data?.error ||
                error.response?.data?.message ||
                "Không thể kết nối đến máy chủ. Vui lòng thử lại."
            );
        }
        return "Đã xảy ra lỗi không xác định.";
    };

    const handleLogin = async () => {
        setSubmitted(true);
        setFeedbackError(null);

        if (!EMAIL_REGEX.test(form.email.trim()) || !form.password) {
            return;
        }

        setLoading(true);
        try {
            const { data } = await axios.post(
                `${API_BASE_URL}/user/loginUser`,
                {
                    email: form.email.trim(),
                    password: form.password,
                }
            );
            await completeAuthRedirect(data);
        } catch (error) {
            setFeedbackError(extractErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async () => {
        setSubmitted(true);
        setFeedbackError(null);

        if (
            !form.firstName.trim() ||
            !form.lastName.trim() ||
            form.mobileNo.trim().length < 8 ||
            !EMAIL_REGEX.test(form.email.trim()) ||
            form.password.length < 6
        ) {
            return;
        }

        setLoading(true);
        try {
            const { data } = await axios.post(
                `${API_BASE_URL}/user/registerUser`,
                {
                    firstName: form.firstName.trim(),
                    lastName: form.lastName.trim(),
                    email: form.email.trim(),
                    mobileNo: form.mobileNo.trim(),
                    password: form.password,
                }
            );
            await completeAuthRedirect(data);
        } catch (error) {
            setFeedbackError(extractErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    const handleGoBack = () => {
        if (navigation.canGoBack()) {
            navigation.goBack();
        } else {
            navigation.replace("TabsStack", { screen: "Home" });
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.headerRow}>
                <Pressable onPress={handleGoBack} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={22} color="#0F172A" />
                </Pressable>
                <Text style={styles.headerTitle}>
                    {isRegisterMode ? "Tạo tài khoản mới" : "Đăng nhập tài khoản"}
                </Text>
                <View style={{ width: 38 }} />
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                style={styles.innerContainer}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.card}>
                        <View style={styles.brandIcon}>
                            <Ionicons
                                name="bag-check"
                                size={30}
                                color="#2563EB"
                            />
                        </View>
                        <Text style={styles.title}>
                            {isRegisterMode
                                ? "Tham gia mua sắm ngay"
                                : "Chào mừng quay trở lại"}
                        </Text>
                        <Text style={styles.subtitle}>
                            {isRegisterMode
                                ? "Điền thông tin bên dưới để đặt hàng và theo dõi lịch sử mua sắm."
                                : "Đăng nhập để đồng bộ giỏ hàng, địa chỉ giao nhận và đơn hàng của bạn."}
                        </Text>

                        {!isRegisterMode ? (
                            <Pressable
                                onPress={fillDemoCredentials}
                                style={styles.demoBanner}
                            >
                                <Ionicons
                                    name="sparkles-outline"
                                    size={16}
                                    color="#1D4ED8"
                                />
                                <Text style={styles.demoBannerText}>
                                    Điền nhanh tài khoản Demo (demo@ecommerce.dev)
                                </Text>
                            </Pressable>
                        ) : null}

                        {feedbackError ? (
                            <View style={styles.errorAlert}>
                                <Ionicons
                                    name="alert-circle"
                                    size={18}
                                    color="#DC2626"
                                />
                                <Text style={styles.errorAlertText}>
                                    {feedbackError}
                                </Text>
                            </View>
                        ) : null}

                        {isRegisterMode ? (
                            <>
                                <TextInput
                                    mode="outlined"
                                    label="Họ"
                                    value={form.firstName}
                                    onChangeText={(v) =>
                                        handleChange("firstName", v)
                                    }
                                    style={styles.input}
                                    outlineColor="#CBD5E1"
                                    activeOutlineColor="#2563EB"
                                    error={Boolean(getFieldError("firstName"))}
                                />
                                {getFieldError("firstName") ? (
                                    <HelperText type="error" visible>
                                        {getFieldError("firstName")}
                                    </HelperText>
                                ) : null}

                                <TextInput
                                    mode="outlined"
                                    label="Tên"
                                    value={form.lastName}
                                    onChangeText={(v) =>
                                        handleChange("lastName", v)
                                    }
                                    style={styles.input}
                                    outlineColor="#CBD5E1"
                                    activeOutlineColor="#2563EB"
                                    error={Boolean(getFieldError("lastName"))}
                                />
                                {getFieldError("lastName") ? (
                                    <HelperText type="error" visible>
                                        {getFieldError("lastName")}
                                    </HelperText>
                                ) : null}

                                <TextInput
                                    mode="outlined"
                                    label="Số điện thoại"
                                    value={form.mobileNo}
                                    onChangeText={(v) =>
                                        handleChange("mobileNo", v)
                                    }
                                    keyboardType="phone-pad"
                                    style={styles.input}
                                    outlineColor="#CBD5E1"
                                    activeOutlineColor="#2563EB"
                                    error={Boolean(getFieldError("mobileNo"))}
                                />
                                {getFieldError("mobileNo") ? (
                                    <HelperText type="error" visible>
                                        {getFieldError("mobileNo")}
                                    </HelperText>
                                ) : null}
                            </>
                        ) : null}

                        <TextInput
                            mode="outlined"
                            label="Email"
                            value={form.email}
                            onChangeText={(v) => handleChange("email", v)}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            style={styles.input}
                            outlineColor="#CBD5E1"
                            activeOutlineColor="#2563EB"
                            error={Boolean(getFieldError("email"))}
                        />
                        {getFieldError("email") ? (
                            <HelperText type="error" visible>
                                {getFieldError("email")}
                            </HelperText>
                        ) : null}

                        <TextInput
                            mode="outlined"
                            label="Mật khẩu"
                            value={form.password}
                            onChangeText={(v) => handleChange("password", v)}
                            secureTextEntry={!showPassword}
                            style={styles.input}
                            outlineColor="#CBD5E1"
                            activeOutlineColor="#2563EB"
                            error={Boolean(getFieldError("password"))}
                            right={
                                <TextInput.Icon
                                    icon={showPassword ? "eye-off" : "eye"}
                                    onPress={() =>
                                        setShowPassword((prev) => !prev)
                                    }
                                />
                            }
                        />
                        {getFieldError("password") ? (
                            <HelperText type="error" visible>
                                {getFieldError("password")}
                            </HelperText>
                        ) : null}

                        <Button
                            mode="contained"
                            buttonColor="#2563EB"
                            textColor="#FFFFFF"
                            onPress={
                                isRegisterMode ? handleRegister : handleLogin
                            }
                            loading={loading}
                            disabled={loading}
                            style={styles.submitBtn}
                            contentStyle={{ paddingVertical: 6 }}
                        >
                            {loading
                                ? "Đang xử lý..."
                                : isRegisterMode
                                ? "Đăng Ký & Tiếp Tục"
                                : "Đăng Nhập"}
                        </Button>

                        <Button
                            onPress={toggleAuthMode}
                            mode="text"
                            textColor="#2563EB"
                        >
                            {isRegisterMode
                                ? "Đã có tài khoản? Đăng nhập"
                                : "Chưa có tài khoản? Đăng ký ngay"}
                        </Button>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },
    headerRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    backBtn: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E2E8F0",
        alignItems: "center",
        justifyContent: "center",
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#0F172A",
    },
    innerContainer: {
        flex: 1,
    },
    scrollContent: {
        padding: 16,
        alignItems: "center",
    },
    card: {
        width: "100%",
        maxWidth: 460,
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 22,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    brandIcon: {
        width: 56,
        height: 56,
        borderRadius: 16,
        backgroundColor: "#EFF6FF",
        alignItems: "center",
        justifyContent: "center",
        alignSelf: "center",
        marginBottom: 14,
    },
    title: {
        fontSize: 22,
        fontWeight: "800",
        color: "#0F172A",
        textAlign: "center",
    },
    subtitle: {
        fontSize: 13,
        color: "#64748B",
        textAlign: "center",
        marginTop: 6,
        marginBottom: 16,
        lineHeight: 19,
    },
    demoBanner: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        backgroundColor: "#EFF6FF",
        borderWidth: 1,
        borderColor: "#BFDBFE",
        borderRadius: 10,
        paddingVertical: 9,
        paddingHorizontal: 12,
        marginBottom: 14,
    },
    demoBannerText: {
        fontSize: 12,
        fontWeight: "700",
        color: "#1D4ED8",
    },
    errorAlert: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: "#FEF2F2",
        borderWidth: 1,
        borderColor: "#FECACA",
        borderRadius: 10,
        padding: 11,
        marginBottom: 12,
    },
    errorAlertText: {
        flex: 1,
        fontSize: 13,
        color: "#DC2626",
        fontWeight: "600",
    },
    input: {
        marginTop: 8,
        backgroundColor: "#FFFFFF",
    },
    submitBtn: {
        marginTop: 18,
        marginBottom: 6,
        borderRadius: 12,
    },
});

export default UserAuth;
