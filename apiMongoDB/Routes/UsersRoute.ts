import express from "express";
import multer from "multer";
import { body } from "express-validator";
import {
    addUserAddress,
    deleteUserAddress,
    getUserProfile,
    updateUserProfile,
    userLogin,
    userRegistration,
} from "../Controllers/UsersControllers";
import { optionalAuth } from "../Middlewares/AuthMiddleware";

const router = express.Router();
const parseFormFields = multer().none();

const validateRegistration = [
    body("firstName").trim().notEmpty().withMessage("Họ không được để trống."),
    body("lastName").trim().notEmpty().withMessage("Tên không được để trống."),
    body("email").trim().isEmail().withMessage("Địa chỉ email không hợp lệ."),
    body("mobileNo").trim().notEmpty().withMessage("Số điện thoại không được để trống."),
    body("password")
        .isLength({ min: 6 })
        .withMessage("Mật khẩu phải có ít nhất 6 ký tự."),
];

const validateLogin = [
    body("email").trim().isEmail().withMessage("Địa chỉ email không hợp lệ."),
    body("password").notEmpty().withMessage("Vui lòng nhập mật khẩu."),
];

// Note: parseFormFields runs BEFORE express-validator so both multipart/form-data and application/json work
router.post("/registerUser", parseFormFields, validateRegistration, userRegistration);
router.post("/loginUser", parseFormFields, validateLogin, userLogin);

router.get("/profile/:id", optionalAuth, getUserProfile);
router.put("/profile/:id", optionalAuth, parseFormFields, updateUserProfile);
router.post("/address/:id", optionalAuth, parseFormFields, addUserAddress);
router.delete("/address/:id/:addressId", optionalAuth, deleteUserAddress);

export { router as UserRoute };
