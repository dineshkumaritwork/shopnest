import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { AddressInfo } from "node:net";
import connectDatabase, { closeDatabase } from "../Services/Database";
import { createServerApp } from "../index";
import User from "../Models/UserModel";

let server: http.Server;
let baseUrl = "";

before(async () => {
    await connectDatabase({ forceMemory: true });
    const app = await createServerApp();
    server = app.listen(0);
    const addr = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;
});

after(async () => {
    if (server) {
        await new Promise<void>((resolve) => server.close(() => resolve()));
    }
    await closeDatabase();
});

const requestJson = async (
    routePath: string,
    options: RequestInit = {}
): Promise<{ status: number; body: any }> => {
    const res = await fetch(`${baseUrl}${routePath}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {}),
        },
    });
    const body = await res.json();
    return { status: res.status, body };
};

test("GET /health returns connected status and auto-seeded dataset", async () => {
    const { status, body } = await requestJson("/health");
    assert.equal(status, 200);
    assert.equal(body.status, "ok");
    assert.equal(body.database, "connected");
    assert.equal(body.mode, "in-memory");

    const cats = await requestJson("/category/getAllCategories");
    assert.equal(cats.status, 200);
    assert.ok(Array.isArray(cats.body) && cats.body.length >= 4);

    const prods = await requestJson("/product/getAllProducts");
    assert.equal(prods.status, 200);
    assert.ok(Array.isArray(prods.body) && prods.body.length >= 6);
});

test("Category CRUD works cleanly including updateCategory without path module shadowing", async () => {
    const created = await requestJson("/category/createCategory", {
        method: "POST",
        body: JSON.stringify({
            name: "Riding Gear",
            images: ["http://localhost:9000/assets/icon.png"],
        }),
    });
    assert.equal(created.status, 201);
    const catId = created.body.category._id;
    assert.ok(catId);

    const fetched = await requestJson(`/category/getCategory/${catId}`);
    assert.equal(fetched.status, 200);
    assert.equal(fetched.body.name, "Riding Gear");

    const updated = await requestJson(`/category/updateCategory/${catId}`, {
        method: "PUT",
        body: JSON.stringify({
            name: "Pro Riding Gear",
            images: ["http://localhost:9000/assets/Motorcycle-1740806979146.png"],
        }),
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.category.name, "Pro Riding Gear");
    assert.ok(!updated.body.category.images[0].includes("[object Object]"));

    const invalidId = await requestJson("/category/getCategory/not-an-objectid");
    assert.equal(invalidId.status, 400);

    const deleted = await requestJson(`/category/deleteCategory/${catId}`, {
        method: "DELETE",
    });
    assert.equal(deleted.status, 200);
});

test("Product featured, trending, category filter, and regex-safe search work", async () => {
    const featured = await requestJson("/product/getFeaturedProducts");
    assert.equal(featured.status, 200);
    assert.ok(featured.body.length > 0);
    assert.ok(featured.body.every((p: any) => p.isFeatured === true));

    const trending = await requestJson("/product/getTrendingProducts");
    assert.equal(trending.status, 200);
    assert.ok(trending.body.length > 0);

    const sampleProduct = featured.body[0];
    const byCat = await requestJson(`/product/getProductByCatID/${sampleProduct.category}`);
    assert.equal(byCat.status, 200);
    assert.ok(byCat.body.some((p: any) => p._id === sampleProduct._id));

    const searchNormal = await requestJson("/product/searchProductsByName?name=Honda");
    assert.equal(searchNormal.status, 200);
    assert.ok(searchNormal.body.length >= 1);

    // Regression test: unescaped regex metacharacters previously caused MongoDB 500 error
    const searchRegexChars = await requestJson(
        `/product/searchProductsByName?name=${encodeURIComponent("[unclosed(regex+*?")}`
    );
    assert.equal(searchRegexChars.status, 200);
    assert.deepEqual(searchRegexChars.body, []);
});

test("User registration hashes password with bcrypt, validates inputs, logs in with JWT, and updates profile/address", async () => {
    const badReg = await requestJson("/user/registerUser", {
        method: "POST",
        body: JSON.stringify({
            firstName: "Test",
            lastName: "User",
            email: "invalid-email",
            mobileNo: "0912345678",
            password: "123",
        }),
    });
    assert.equal(badReg.status, 400);

    const reg = await requestJson("/user/registerUser", {
        method: "POST",
        body: JSON.stringify({
            firstName: "Minh",
            lastName: "Nguyễn",
            email: "Minh.Nguyen@Example.com",
            mobileNo: "0911222333",
            password: "Password123",
        }),
    });
    assert.equal(reg.status, 201);
    assert.ok(reg.body.token);
    assert.equal(reg.body.user.email, "minh.nguyen@example.com");
    assert.equal(reg.body.user.password, undefined);

    // Verify password in DB is bcrypt-hashed, never plaintext
    const dbUser = await User.findById(reg.body._id);
    assert.ok(dbUser);
    assert.notEqual(dbUser.password, "Password123");
    assert.match(dbUser.password, /^\$2[aby]\$\d{2}\$/);

    const loginOk = await requestJson("/user/loginUser", {
        method: "POST",
        body: JSON.stringify({
            email: "minh.nguyen@example.com",
            password: "Password123",
        }),
    });
    assert.equal(loginOk.status, 200);
    assert.ok(loginOk.body.token);
    assert.equal(loginOk.body.user.password, undefined);

    const loginFail = await requestJson("/user/loginUser", {
        method: "POST",
        body: JSON.stringify({
            email: "minh.nguyen@example.com",
            password: "WrongPassword",
        }),
    });
    assert.equal(loginFail.status, 401);

    // Update profile
    const updatedProfile = await requestJson(`/user/profile/${reg.body._id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${loginOk.body.token}` },
        body: JSON.stringify({
            firstName: "Minh Quân",
            mobileNo: "0988777666",
        }),
    });
    assert.equal(updatedProfile.status, 200);
    assert.equal(updatedProfile.body.user.firstName, "Minh Quân");
    assert.equal(updatedProfile.body.user.mobileNo, "0988777666");

    // Add delivery address
    const addedAddr = await requestJson(`/user/address/${reg.body._id}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${loginOk.body.token}` },
        body: JSON.stringify({
            address: "123 Nguyễn Huệ, Quận 1",
            city: "TP. Hồ Chí Minh",
            region: "Quận 1",
            mobileNo: "0988777666",
        }),
    });
    assert.equal(addedAddr.status, 201);
    assert.equal(addedAddr.body.deliveryInfo.length, 1);
});

test("Order creation deducts product stock, lists user order history, and cancellation restores stock", async () => {
    const demoLogin = await requestJson("/user/loginUser", {
        method: "POST",
        body: JSON.stringify({
            email: "demo@ecommerce.dev",
            password: "Demo@123",
        }),
    });
    assert.equal(demoLogin.status, 200);
    const userId = demoLogin.body.user._id;

    const prods = await requestJson("/product/getAllProducts");
    const targetProduct = prods.body.find((p: any) => p.quantity >= 3);
    assert.ok(targetProduct);
    const initialStock = targetProduct.quantity;

    const orderRes = await requestJson("/order/createOrder", {
        method: "POST",
        body: JSON.stringify({
            userId,
            items: [
                {
                    productId: targetProduct._id,
                    name: targetProduct.name,
                    price: targetProduct.price,
                    quantity: 2,
                    image: targetProduct.images[0],
                },
            ],
            shippingAddress: {
                firstName: "Khoa",
                lastName: "Phạm",
                email: "demo@ecommerce.dev",
                mobileNo: "0901234567",
                address: "7/1 Thành Thái, Quận 10",
                city: "TP. Hồ Chí Minh",
                region: "Quận 10",
            },
            paymentMethod: "Tiền mặt khi nhận hàng",
        }),
    });
    assert.equal(orderRes.status, 201);
    assert.equal(orderRes.body.order.totalAmount, targetProduct.price * 2);
    assert.equal(orderRes.body.order.status, "Pending");

    const afterOrderProd = await requestJson(`/product/getProductByID/${targetProduct._id}`);
    assert.equal(afterOrderProd.body.quantity, initialStock - 2);

    const historyRes = await requestJson(`/order/user/${userId}`);
    assert.equal(historyRes.status, 200);
    assert.ok(historyRes.body.some((o: any) => o._id === orderRes.body.order._id));

    // Cancel order and confirm stock is restored
    const cancelRes = await requestJson(`/order/${orderRes.body.order._id}/cancel`, {
        method: "PATCH",
    });
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.body.order.status, "Cancelled");

    const afterCancelProd = await requestJson(`/product/getProductByID/${targetProduct._id}`);
    assert.equal(afterCancelProd.body.quantity, initialStock);
});
