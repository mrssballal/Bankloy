function validateAllFields(data, ignoreFields = []) {
    const isEmpty = (value) => {
        if (value === null || value === undefined) return true;
        if (typeof value === 'string' && value.trim() === '') return true;
        if (typeof value === 'number' && isNaN(value)) return true;
        return false;
    };

    const checkObject = (obj, ignoredFields, currentPath = '') => {
        for (const [key, value] of Object.entries(obj)) {
            const fieldPath = currentPath ? `${currentPath}.${key}` : key;
            
            if (ignoredFields.includes(key) || ignoredFields.includes(fieldPath)) {
                continue;
            }

            if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
                if (!checkObject(value, ignoredFields, fieldPath)) {
                    return false;
                }
            } else {
                if (isEmpty(value)) {
                    return false;
                }
            }
        }
        return true;
    };

    return checkObject(data, ignoreFields);
}


const json = {
        "id": 16,
        "role": "user",
        "email": "demo@gmail.com",
        "phone": "85593264901",
        "password": "123456",
        "referralCode": "7",
        "country_code": "855",
        "email_otp": 773388,
        "phone_otp": 124425,
        "email_otp_used": true,
        "phone_otp_used": true,
        "phone_otp_attempts": 0,
        "email_otp_attempts": 0,
        "email_otp_expiry": "2025-07-16T08:10:12.000Z",
        "phone_otp_expiry": "2025-06-26T10:30:13.000Z",
        "phone_verified": true,
        "email_verified": true,
        "email_otp_cooldown": "2000-01-01T00:00:00.000Z",
        "phone_otp_cooldown": "2000-01-01T00:00:00.000Z",
        "kyc": {
            "id": 3,
            "full_name": "Demo User",
            "date_of_birth": "2025-06-17",
            "gender": "Male",
            "nationality": "Indian",
            "residential_address": "demo",
            "national_id_number": "NAT001",
            "upload_id_proof_front": "1750933616923-766573908.png",
            "upload_id_proof_back": "1750933616936-423438330.png",
            "upload_selfie_with_id": "1750933616944-68996158.png",
            "employment_status": "software",
            "monthly_income_range": "15000",
            "purpose_of_account": "Enquiry",
            "preferred_language": "English",
            "status": "pending",
            "rejection_reason": null,
            "submitted_at": "2025-06-26T10:25:33.609Z",
            "updated_at": "2025-06-26T10:26:56.000Z"
        },
        "submitted_at": "2025-06-26T10:22:09.578Z",
        "updated_at": "2025-07-25T05:37:52.000Z"
    }

let ignoreFields = ["email_otp","phone_otp","email_otp_used","phone_otp_used", "phone_otp_attempts","email_otp_attempts","rejection_reason"]

console.log("finalStatus "+ validateAllFields(json,ignoreFields))