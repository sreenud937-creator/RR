const validateRegisterInput = (req, res, next) => {
  const { name, email, mobile, password, confirmPassword } = req.body;

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return res.status(400).json({ success: false, message: 'Full name must be at least 2 characters.' });
  }
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
  }
  if (!mobile || !/^[6-9]\d{9}$/.test(String(mobile).trim())) {
    return res.status(400).json({ success: false, message: 'Please provide a valid 10-digit Indian mobile number.' });
  }
  if (!password || password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    return res.status(400).json({ success: false, message: 'Password and confirm password do not match.' });
  }

  next();
};

const validateBookingInput = (req, res, next) => {
  const { trainId, journeyDate, coachClass, passengers } = req.body;

  if (!trainId) {
    return res.status(400).json({ success: false, message: 'Train selection is required.' });
  }
  if (!journeyDate || Number.isNaN(new Date(journeyDate).getTime())) {
    return res.status(400).json({ success: false, message: 'Valid journey date is required.' });
  }
  const allowedClasses = ['1A', '2A', '3A', 'SL', 'CC', '2S', 'GN'];
  if (!coachClass || !allowedClasses.includes(coachClass)) {
    return res.status(400).json({ success: false, message: 'Valid coach class selection is required.' });
  }
  if (!Array.isArray(passengers) || passengers.length === 0 || passengers.length > 6) {
    return res.status(400).json({ success: false, message: 'Please add between 1 and 6 passengers.' });
  }

  for (let i = 0; i < passengers.length; i += 1) {
    const p = passengers[i];
    if (!p.fullName || p.fullName.trim().length < 2) {
      return res.status(400).json({ success: false, message: `Passenger ${i + 1}: valid full name is required.` });
    }
    const ageNum = Number(p.age);
    if (!Number.isFinite(ageNum) || ageNum < 1 || ageNum > 120) {
      return res.status(400).json({ success: false, message: `Passenger ${i + 1}: age must be between 1 and 120.` });
    }
    if (!['Male', 'Female', 'Other'].includes(p.gender)) {
      return res.status(400).json({ success: false, message: `Passenger ${i + 1}: valid gender is required.` });
    }
  }

  next();
};

module.exports = {
  validateRegisterInput,
  validateBookingInput,
};
