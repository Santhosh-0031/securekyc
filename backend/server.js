require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const twilio = require('twilio');

const app = express();
const PORT = process.env.PORT || 5000;

// Twilio Client
const client = new twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
);

app.use(cors());
app.use(bodyParser.json());

// In-memory store for OTPs
// Structure: { phoneNumber: { otp: string, expires: number } }
const otpStore = {};

/**
 * Endpoint to send OTP
 */
app.post('/send-otp', async (req, res) => {
    const { phoneNumber } = req.body;

    if (!phoneNumber) {
        return res.status(400).json({ success: false, message: 'Phone number is required' });
    }

    // Basic format check (+91 followed by 10 digits)
    if (!/^\+91\d{10}$/.test(phoneNumber)) {
        return res.status(400).json({ success: false, message: 'Invalid phone number format. Use +91XXXXXXXXXX' });
    }

    try {
        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        
        // Expiry time (5 minutes from now)
        const expires = Date.now() + 5 * 60 * 1000;

        // Store in memory
        otpStore[phoneNumber] = { otp, expires };

        console.log(`[Twilio] Sending OTP ${otp} to ${phoneNumber}`);

        // Send SMS via Twilio
        await client.messages.create({
            body: `Your SecureKYC Verification Code is: ${otp}. Valid for 5 minutes.`,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: phoneNumber
        });

        res.status(200).json({ success: true, message: 'OTP sent successfully' });
    } catch (error) {
        console.error('[Twilio Error]', error);
        res.status(500).json({ success: false, message: 'Failed to send SMS', error: error.message });
    }
});

/**
 * Endpoint to verify OTP
 */
app.post('/verify-otp', (req, res) => {
    const { phoneNumber, otp } = req.body;

    if (!phoneNumber || !otp) {
        return res.status(400).json({ success: false, message: 'Phone number and OTP are required' });
    }

    const storedData = otpStore[phoneNumber];

    if (!storedData) {
        return res.status(400).json({ success: false, message: 'No OTP found for this number. Please request a new one.' });
    }

    // Check if expired
    if (Date.now() > storedData.expires) {
        delete otpStore[phoneNumber];
        return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new one.' });
    }

    // Validate OTP
    if (storedData.otp === otp) {
        // Success! Remove from store
        delete otpStore[phoneNumber];
        console.log(`[Auth] Successful verification for ${phoneNumber}`);
        res.status(200).json({ success: true, message: 'OTP verified successfully' });
    } else {
        res.status(400).json({ success: false, message: 'Invalid OTP' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log('Twilio Configured:', !!process.env.TWILIO_ACCOUNT_SID);
});
