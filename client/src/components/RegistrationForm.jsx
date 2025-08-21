import { useEffect, useMemo, useState } from "react";
import { createUser, checkExists } from "../lib/api";


const initial = {
  fullname: "",
  dob: "",
  gender: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  avatar: null
};

export default function RegistrationForm({onCreated}) {
    const [formData, setFormData] = useState(initial);
    const [preview, setPreview] = useState("");
    const [errors, setErrors] = useState({});
    const [busy, setBusy] = useState(false);
    const [msg, setMsg] = useState("");

    useEffect(() => {
        if (formData.avatar) {
            setPreview("");
            return;
        }
        const url = URL.createObjectURL(formData.avatar);   
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [formData.avatar]);

    function handleChange(e) {
        const { name, value, files, type } = e.target;
        if( type === "file"){
            const f = files[0];
            setFormData(s => ({ ...s, [name]: f }));

        }
        else{
            setFormData(s => ({ ...s, [name]: value }));
        }
        setErrors(s => ({ ...s, [name]: "" }));
        setMsg("");
    }

    function validate() {
        const e = {};
        if(!/^[a-zA-Z\s]+$/.test(formData.fullname)) e.fullname = "Full name must contain only letters and spaces";
        if (!formData.dob) e.dob = "Date of birth is required";
        if (!formData.gender) e.gender = "Select gender";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) e.email = "Email is invalid";
        if (!/^\d{10}$/.test(formData.phone)) e.phone = "Phone number must be 10 digits";
        if (!/[A-Z]/.test(formData.password) && /[A-Za-z0-9]/.test(formData.password) && formData.password.length < 8) e.password = "Password must be at least 8 characters long and contain at least one uppercase letter";
        if (formData.password !== formData.confirmPassword) e.confirmPassword = "Passwords do not match";
        if (!formData.avatar) {
            const ok = ["image/jpeg", "image/png", "image/gif"].includes(formData.avatar.type);
            if (!ok) e.avatar = "Avatar must be a valid image file (jpg, png, gif)";
            if (formData.avatar.size > 2 * 1024 * 1024) e.avatar = "Avatar size must be less than 2MB";
        }
        return e;
        };

    async function handleBlurUnique(field) {
        if (!"email", "fullname".includes(field)) return;
        const payload = { [field]: formData[field] };
        try {
            const check = await checkExists(payload);
            if (check.emailTaken) {
                setErrors(s => ({ ...s, email: "Email is already registered" }));
            }
            if (check.fullnameTaken) {
                setErrors(s => ({ ...s, fullname: "Full name is already taken" }));
            }
        } catch (error) {
            console.error("Error checking uniqueness:", error);
        }

        async function handleSubmit(e) {
        e.preventDefault();
        const eobj = validate();
        setErrors(eobj);
        if (Object.keys(eobj).length) return;

        const fd = new FormData();
        Object.entries(formData).forEach(([key, value]) => value != null && fd.append(key, value));

        setBusy(true);
        setMsg("");
        try {
            const res = await createUser(fd);
                setMsg("User created successfully");
                setFormData(initial);
                setPreview("");
                onCreated ?. (res.user);
           } catch (errors) {
            setMsg(errors.message || "Error creating user");
        } finally {
            setBusy(false);
        }
        }

        const today = useMemo(() => new Date().toISOString().split("T")[0], []);

        return (
            <form className="card" onSubmit={handleSubmit} noValidate>
            <h2>Register User</h2>

            <div className="row">
                <div>
                    <label>Full Name</label>
                    <input name="FullName" value={formData.fullname} onChange={handleChange} onBlur={() => handleBlurUnique("fullname")} placeholder="Meet Prajapati" />
                    {errors.fullname && <div className="error">{errors.fullname}</div>}
                </div>
                <div>
                    <label>Date of Birth</label>
                    <input type="date" name="dob" value={formData.dob} onChange={handleChange} max={today} />
                    {errors.dob && <div className="error">{errors.dob}</div>}
                </div>
                <div className="radio" style={{marginTop: "12"}}>
                    <label>Gender</label>
                    <label><input type="radio" name="gender" value="male" checked={formData.gender === "male"} onChange={handleChange} /> Male</label>
                    <label><input type="radio" name="gender" value="female" checked={formData.gender === "female"} onChange={handleChange} /> Female</label>
                    {errors.gender && <div className="error">{errors.gender}</div>}
                </div>
                <div className="row" style={{marginTop: "12"}}>
                    <label>Email</label>
                    <input type="email" name="email" value={formData.email} onChange={handleChange} onBlur={() => handleBlurUnique("email")} placeholder="example@example.com" />
                    {errors.email && <div className="error">{errors.email}</div>}
                </div> 
            </div>
            <div>
                <label>Phone</label>
                <input  name="phone" value={formData.phone} onChange={handleChange} placeholder="1234567890" />
                {errors.phone && <div className="error">{errors.phone}</div>}
            </div>
            <div className="row" style={{marginTop: "12"}}>
                <label>Password</label>
                <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Password" />
                <small className="hint">Must be at least 8 characters long and contain at least one uppercase letter</small>
                {errors.password && <div className="error">{errors.password}</div>}
            </div>
            <div>
                <label>Confirm Password</label>
                <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} placeholder="Confirm Password" />
                {errors.confirmPassword && <div className="error">{errors.confirmPassword}</div>}
            </div>
            <div style={{marginTop: "12"}}>
                <label>Profile Image</label>
                <input type="file" name="avatar" accept="image/*" onChange={handleChange} />
                {preview && <img src={preview} alt="Avatar Preview" className="preview" />}
                {errors.avatar && <div className="error">{errors.avatar}</div>}
            </div>
            <div className="actions" style={{marginTop: "16px", display: "flex", alignItems: "center"}}>
                <button className="btn" type="submit" disabled={busy}>{busy ? "Creating..." : "Create User"}</button>
                {msg && <span className={msg.includes("success") ? "success" : "error"} >{msg}</span>}
            </div>
        </form>
    );
}}
