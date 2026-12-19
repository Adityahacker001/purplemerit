import jwt from "jsonwebtoken";
import { findUserById } from "../models/userModel.js";
import {
    isResetSessionRevoked
} from "../utils/checkResetSession.js";

const authMiddleware = async (req, res, next) => {
    try {
        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Please login first"
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );

        if (await isResetSessionRevoked(decoded)) {
    return res.status(401).json({
        success: false,
        message: "Please sign in again."
    });
}
        const user = await findUserById(decoded.id);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found"
            });
        }

        req.user = user;

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

export default authMiddleware;