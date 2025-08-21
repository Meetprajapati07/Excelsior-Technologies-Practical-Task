import validator from 'validator';

export function isValidFullName(name="") {
    return /^[a-zA-Z\s]+$/.test(name.trim());
}

export function isAdult(dobStr="") {
    const dob = new Date(dobStr);
    if (Number.isNaN(dob.getTime())) return false; // Invalid date
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
        age--;
    }
    return age > 18;
}

export function isValidEmail(email="") {
    return validator.isEmail(String(email));
}

export function isValidPhoneNumber(phone="") {
    return /^\d{10}$/.test(String(phone));
}

export function isValidPassword(password="") {
    return /[A-Z]/.test(password) && /\d/.test(password) && /[A-Za-z0-9!@#$%^&*()_+]{8,}/.test(password) && password.length >= 8;
}