import User from "../models/user.model.js"
import bcrypt, { hash } from "bcryptjs";
import generateToken from "../utils/generateToken.js";

export const registerUser = async (req, res) => {
    const {name, email, password} = req.body

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
        name,
        email,
        password : hashed
    });

    res.json({
        user,
        token : generateToken(user._id)
    })
};

export const loginUser = async(req, res) => {
    const {email, password} = req.body

    const user = await User.findOne({ email })

    if(!user) return res.status(400).json({
        message : "User with this email doesn't exist"
    })

    const match = await bcrypt.compare(password, user.password)

    if(!match) return res.status(400).json({
        message : "Password didn't match"
    })

    res.json({
        user,
        token : generateToken(user._id)
    })
}

export const getMe = async (req, res) => {
    res.json(req.user);
}

import { sendSMS } from "../utils/sms.js";
import { sendEmail } from "../utils/email.js";
const otps = new Map();
const emailOtps = new Map();

export const sendOTP = async (req, res) => {
    try {
        const { phone } = req.body;
        if (!phone) return res.status(400).json({ message: "Phone number is required" });

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        otps.set(phone, otp);

        await sendSMS(phone, `Your SmartCart AI verification code is: ${otp}`);
        
        res.json({ 
            message: "OTP sent successfully",
            otp: otp // Returning OTP for testing; remove in production
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to send OTP" });
    }
};

export const verifyOTP = async (req, res) => {
    try {
        const { phone, otp } = req.body;
        const savedOtp = otps.get(phone);

        if (savedOtp === otp) {
            otps.delete(phone); // Clear OTP after success

            let user = await User.findOne({ phone });
            if (!user) {
                // Auto-register if user doesn't exist
                user = await User.create({
                    phone,
                    name: `User ${phone.slice(-4)}`,
                    email: `${phone}@smartcart.com`, // Placeholder
                    password: "otp-login"
                });
            }

            res.json({
                user,
                token: generateToken(user._id)
            });
        } else {
            res.status(400).json({ message: "Invalid OTP" });
        }
    } catch (error) {
        res.status(500).json({ message: "Verification failed" });
    }
};

export const sendEmailOTP = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ message: "Email is required" });

        const otp = Math.floor(1000 + Math.random() * 9000).toString(); // 4-digit OTP
        const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes expiration
        emailOtps.set(email, { otp, expiresAt });

        const htmlContent = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <h2 style="color: #00FFCC; text-align: center;">Welcome to SmartCart AI!</h2>
                <p style="font-size: 16px; color: #333; text-align: center;">Your verification code is:</p>
                <div style="background: #0A0A0A; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px;">
                    <h1 style="color: #00FFCC; font-size: 36px; margin: 0; letter-spacing: 10px;">${otp}</h1>
                </div>
                <p style="font-size: 14px; color: #666; text-align: center;">This code is valid for 10 minutes only. Do not share it with anyone.</p>
            </div>
        `;

        await sendEmail(email, "Your SmartCart AI Verification Code", htmlContent);
        
        res.json({ 
            message: "OTP sent successfully to your email",
            otp: otp // Returning OTP for testing; remove in production
        });
    } catch (error) {
        console.error("Send Email OTP Error:", error);
        res.status(500).json({ message: "Failed to send OTP to email" });
    }
};

export const verifyEmailOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;
        const savedData = emailOtps.get(email);

        if (!savedData) {
            return res.status(400).json({ message: "OTP not found or expired" });
        }

        if (Date.now() > savedData.expiresAt) {
            emailOtps.delete(email);
            return res.status(400).json({ message: "OTP has expired" });
        }

        if (savedData.otp === otp) {
            // Don't delete OTP yet - keep it for user setup if needed
            let user = await User.findOne({ email });
            
            if (!user) {
                // User doesn't exist - return flag to show details form
                return res.json({
                    needsDetails: true,
                    email
                });
            } else {
                // Existing user - delete OTP and log in
                emailOtps.delete(email);
                res.json({
                    user,
                    token: generateToken(user._id),
                    needsDetails: false
                });
            }
        } else {
            res.status(400).json({ message: "Invalid OTP" });
        }
    } catch (error) {
        console.error("Verify Email OTP Error:", error);
        res.status(500).json({ message: "Verification failed" });
    }
};

export const completeUserSetup = async (req, res) => {
    try {
        const { email, name, otp } = req.body;
        
        // Verify OTP is still valid
        const savedData = emailOtps.get(email);
        if (!savedData || Date.now() > savedData.expiresAt || savedData.otp !== otp) {
            return res.status(400).json({ message: "Invalid or expired OTP" });
        }

        // Check if user already exists (in case they refreshed)
        let user = await User.findOne({ email });
        if (!user) {
            user = await User.create({
                email,
                name: name || `User ${email.split('@')[0]}`,
                password: "email-otp-login"
            });
        }

        // Clear OTP now that user is set up
        emailOtps.delete(email);

        res.json({
            user,
            token: generateToken(user._id)
        });
    } catch (error) {
        console.error("Complete User Setup Error:", error);
        res.status(500).json({ message: "Failed to complete user setup" });
    }
};

// Send OTP for forgot password
export const sendForgotPasswordOTP = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ message: "Email is required" });

        // Check if user exists
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "No user found with this email" });
        }

        // Generate and send OTP
        const otp = Math.floor(1000 + Math.random() * 9000).toString();
        const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes
        emailOtps.set(email, { otp, expiresAt, type: 'forgot-password' });

        const htmlContent = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <h2 style="color: #00FFCC; text-align: center;">Password Reset Request</h2>
                <p style="font-size: 16px; color: #333; text-align: center;">You requested to reset your password. Use the code below:</p>
                <div style="background: #0A0A0A; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px;">
                    <h1 style="color: #00FFCC; font-size: 36px; margin: 0; letter-spacing: 10px;">${otp}</h1>
                </div>
                <p style="font-size: 14px; color: #666; text-align: center;">This code is valid for 10 minutes only. If you didn't request this, ignore this email.</p>
            </div>
        `;

        await sendEmail(email, "SmartCart AI - Password Reset OTP", htmlContent);
        
        res.json({ 
            message: "Password reset OTP sent to your email",
            otp: otp // For testing
        });
    } catch (error) {
        console.error("Send Forgot Password OTP Error:", error);
        res.status(500).json({ message: "Failed to send OTP" });
    }
};

// Verify OTP for forgot password
export const verifyForgotPasswordOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;
        const savedData = emailOtps.get(email);
        
        if (!savedData || Date.now() > savedData.expiresAt || savedData.otp !== otp || savedData.type !== 'forgot-password') {
            return res.status(400).json({ message: "Invalid or expired OTP" });
        }

        // Don't delete OTP yet - keep it for password reset
        res.json({ 
            message: "OTP verified successfully",
            verified: true
        });
    } catch (error) {
        console.error("Verify Forgot Password OTP Error:", error);
        res.status(500).json({ message: "Verification failed" });
    }
};

// Reset password
export const resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;
        
        // Verify OTP
        const savedData = emailOtps.get(email);
        if (!savedData || Date.now() > savedData.expiresAt || savedData.otp !== otp || savedData.type !== 'forgot-password') {
            return res.status(400).json({ message: "Invalid or expired OTP" });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        
        // Update user
        const user = await User.findOneAndUpdate(
            { email },
            { password: hashedPassword },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Clear OTP
        emailOtps.delete(email);

        res.json({
            message: "Password reset successfully"
        });
    } catch (error) {
        console.error("Reset Password Error:", error);
        res.status(500).json({ message: "Failed to reset password" });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const { name, email, avatar, phone, addresses, paymentMethods, settings, password } = req.body;
        const updateData = {};
        if (name !== undefined) updateData.name = name;
        if (email !== undefined) updateData.email = email;
        if (avatar !== undefined) updateData.avatar = avatar;
        if (phone !== undefined) updateData.phone = phone;
        if (addresses !== undefined) updateData.addresses = addresses;
        if (paymentMethods !== undefined) updateData.paymentMethods = paymentMethods;
        if (settings !== undefined) updateData.settings = settings;

        if (password) {
            const hashed = await bcrypt.hash(password, 10);
            updateData.password = hashed;
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            updateData,
            { returnDocument: 'after' }
        ).select("-password");

        res.json(user);
    } catch (error) {
        console.error("Update Profile Error:", error);
        res.status(500).json({ message: error.message || "Failed to update profile" });
    }
}

import admin from "../config/firebaseAdmin.js";

export const phoneLogin = async (req, res) => {
    try {
        const { token } = req.body;
        const decodedToken = await admin.auth().verifyIdToken(token);
        const { phone_number } = decodedToken;

        if (!phone_number) {
            return res.status(400).json({ message: "Phone number not found in token" });
        }

        let user = await User.findOne({ phone: phone_number });
        if (!user) {
            user = await User.create({
                phone: phone_number,
                name: `User ${phone_number.slice(-4)}`,
                email: `${phone_number.replace('+', '')}@smartcart.com`,
                password: "firebase-login"
            });
        }

        res.json({
            message: "Login success",
            user,
            token: generateToken(user._id)
        });
    } catch (error) {
        console.error("Firebase Login Error:", error);
        res.status(500).json({ message: error.message || "Firebase login failed" });
    }
};

export const toggleWishlist = async (req, res) => {
    try {
        const { productId } = req.params;
        const user = await User.findById(req.user._id);
        
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const index = user.wishlist.findIndex(id => id.toString() === productId);
        if (index === -1) {
            user.wishlist.push(productId);
        } else {
            user.wishlist.splice(index, 1);
        }

        await user.save();
        
        const populatedUser = await User.findById(req.user._id).populate('wishlist');
        res.json(populatedUser.wishlist);
    } catch (error) {
        console.error("Toggle Wishlist Error:", error);
        res.status(500).json({ message: error.message || "Failed to update wishlist" });
    }
};

export const getWishlist = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate('wishlist');
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.json(user.wishlist || []);
    } catch (error) {
        console.error("Get Wishlist Error:", error);
        res.status(500).json({ message: error.message || "Failed to get wishlist" });
    }
};