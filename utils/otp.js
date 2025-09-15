const otpGenerator = require("otp-generator");

function generateOTP() {
  return otpGenerator.generate(6, {
    digits: true,
    upperCaseAlphabets: false,
    specialChars: false,
    lowerCaseAlphabets: false,
  });
}

module.exports = { generateOTP };
