const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const users = require("../models/userModel");
const v = require("../utils/authValidation");

const register = async (req, res) => {
    try {
        if (!v.validRegister(req.body)) {
            return res.status(400).json(
                {
                    success: false,
                    message: "Kiểm tra họ tên, email, điện thoại và mật khấu"
                }
            )
        }
        const data = {
            full_name: req.body.full_name.trim(),
            email: req.body.email.trim().toLowerCase(),
            phone: req.body.phone.trim()
        }
        const hash = await bcrypt.hash(req.body.password, 12);
        const user = await users.createCustomer(data, hash);
        return res.status(201).json(
            {
                success: true,
                data: user
            }
        )
    } catch (error) {
        console.log(error);
        
        res.status(500).json({message: 'Internal server error'})
    }
}
const login = async (req, res) => {
    try {
        if (!v.validLogin(req.body)) {
            return res.status(400).json(
                {
                    success: false,
                    message: "Email hoặc mật khẩu không đúng định dạng"
                }
            )
        }
        const user = await users.findForlogin(req.body.email.trim().toLowerCase());
        const matches = user && await bcrypt.compare(req.body.password, user.password_hash);
        if (!matches) {
            return res.status(401).json(
                {
                    success: false,
                    message: "Email hoặc mật khẩu không đúng"
                }
            )
        }
        const secret = process.env.JWT_SECRET;
        if (!secret || Buffer.byteLength(secret) < 32) {
            throw new Error("JWT_SECRET must contain at least 32 bytes");
        }
        const accessToken = jwt.sign(
            {
            id: user.id,
                email: user.email,
                role: user.role
            }
            , secret, 
            {
                algorithm: "HS256",
                expiresIn: "1h"
            }
        )
        res.json(
            {
                message: 'Đăng nhập thành công',
                accessToken,
                user: {
                    id: user.id,
                    full_name: user.full_name,
                    email: user.email,
                    role: user.role
                }
            }
        )
    } catch (error) {
        res.status(500).json({message: 'Internal server error'})
    }
}

module.exports = {register, login}