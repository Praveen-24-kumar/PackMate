
import React, { useEffect, useState } from "react";
import {
  UserRound,
  Camera,
  Mail,
  Phone,
  Building2,
  MapPin,
  CalendarDays,
  BriefcaseBusiness,
  Save,
  RotateCcw,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Upload,
  X,
} from "lucide-react";

const PROFILE_KEY = "packmate_user";
const LEGACY_USER_KEY = "user";

const emptyProfile = {
  name: "",
  email: "",
  phone: "",
  gender: "",
  dob: "",
  companyName: "",
  gstNumber: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  country: "India",
  profileImage: "",
};

const readProfile = () => {
  try {
    const saved =
      localStorage.getItem(PROFILE_KEY) ||
      localStorage.getItem(LEGACY_USER_KEY);

    if (!saved) return emptyProfile;

    const user = JSON.parse(saved);

    return {
      ...emptyProfile,
      ...user,
      name:
        user.name ||
        user.fullName ||
        user.firstName ||
        user.username ||
        user.employeeName ||
        "",
      email: user.email || user.Email || "",
      phone:
        user.phone ||
        user.mobile ||
        user.phoneNumber ||
        user.mobileNumber ||
        "",
      companyName:
        user.companyName ||
        user.company ||
        user.businessName ||
        "",
      profileImage:
        user.profileImage ||
        user.avatar ||
        user.photo ||
        "",
    };
  } catch {
    return emptyProfile;
  }
};

const Field = ({
  label,
  icon: Icon,
  children,
  required = false,
}) => (
  <div>
    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-gray-700">
      {Icon && <Icon size={14} className="text-gray-400" />}
      {label}
      {required && <span className="text-red-500">*</span>}
    </label>
    {children}
  </div>
);

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-xs text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#F0783C] focus:ring-2 focus:ring-orange-100";

export default function MyProfile() {
  const [profile, setProfile] = useState(readProfile);
  const [originalProfile, setOriginalProfile] = useState(readProfile);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  useEffect(() => {
    const latest = readProfile();
    setProfile(latest);
    setOriginalProfile(latest);
  }, []);

  const updateField = (field, value) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
    setMessage("");
  };

  const handleImageUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessageType("error");
      setMessage("Please select a valid image file.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setMessageType("error");
      setMessage("Profile image must be smaller than 2MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setProfile((previous) => ({
        ...previous,
        profileImage: reader.result,
      }));
      setMessage("");
    };

    reader.onerror = () => {
      setMessageType("error");
      setMessage("Unable to read this image. Please try again.");
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const handleRemoveImage = () => {
    setProfile((previous) => ({
      ...previous,
      profileImage: "",
    }));
  };

  const handleSave = (event) => {
    event.preventDefault();

    if (!profile.name.trim()) {
      setMessageType("error");
      setMessage("Please enter your full name.");
      return;
    }

    if (!profile.email.trim()) {
      setMessageType("error");
      setMessage("Please enter your email address.");
      return;
    }

    if (
      profile.phone &&
      !/^[0-9+\-\s()]{7,15}$/.test(profile.phone.trim())
    ) {
      setMessageType("error");
      setMessage("Please enter a valid phone number.");
      return;
    }

    if (
      profile.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim())
    ) {
      setMessageType("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    setSaving(true);

    try {
      const existing = readProfile();

      const updatedProfile = {
        ...existing,
        ...profile,
        name: profile.name.trim(),
        email: profile.email.trim(),
        phone: profile.phone.trim(),
      };

      localStorage.setItem(
        PROFILE_KEY,
        JSON.stringify(updatedProfile)
      );

      // Keep the legacy user record in sync if it already exists.
      if (localStorage.getItem(LEGACY_USER_KEY)) {
        localStorage.setItem(
          LEGACY_USER_KEY,
          JSON.stringify({
            ...JSON.parse(
              localStorage.getItem(LEGACY_USER_KEY) || "{}"
            ),
            ...updatedProfile,
          })
        );
      }

      setProfile(updatedProfile);
      setOriginalProfile(updatedProfile);
      setMessageType("success");
      setMessage("Your profile has been updated successfully.");
    } catch (error) {
      console.error("Profile save error:", error);
      setMessageType("error");
      setMessage(
        "Unable to save your profile. Your browser storage may be full."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    const latest = readProfile();
    setProfile(latest);
    setOriginalProfile(latest);
    setMessage("");
  };

  const hasChanges =
    JSON.stringify(profile) !== JSON.stringify(originalProfile);

  return (
    <div className="min-h-screen bg-[#f6f7fb] ">
      <div className="mx-auto max-w-8xl">
        

        {/* MESSAGE */}
        {message && (
          <div
            className={`mb-4 flex items-start gap-2 rounded-lg border p-3 text-xs ${
              messageType === "success"
                ? "border-green-200 bg-green-50 text-green-700"
                : "border-red-200 bg-red-50 text-red-600"
            }`}
          >
            {messageType === "success" ? (
              <CheckCircle2 size={16} className="shrink-0" />
            ) : (
              <AlertCircle size={16} className="shrink-0" />
            )}
            {message}
          </div>
        )}

        <form onSubmit={handleSave}>
          {/* PROFILE PHOTO */}
          <div className="mb-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-4">
              <h2 className="text-sm font-bold text-gray-900">
                Profile Photo
              </h2>
              <p className="mt-1 text-[11px] text-gray-500">
                Upload a profile picture to personalize your account.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-orange-100 bg-orange-50">
                {profile.profileImage ? (
                  <img
                    src={profile.profileImage}
                    alt="Profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound size={34} className="text-[#F0783C]" />
                )}

                <label
                  htmlFor="profileImage"
                  className="absolute bottom-0 right-0 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-[#F0783C] text-white"
                >
                  <Camera size={13} />
                </label>
              </div>

              <div>
                <p className="text-sm font-bold text-gray-900">
                  {profile.name || "Your Name"}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {profile.email || "Your email address"}
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  <label
                    htmlFor="profileImage"
                    className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-orange-50 px-3 py-2 text-[11px] font-semibold text-[#E66A30] hover:bg-orange-100"
                  >
                    <Upload size={13} />
                    Upload Photo
                  </label>

                  {profile.profileImage && (
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-[11px] font-semibold text-gray-600 hover:bg-gray-50"
                    >
                      <X size={13} />
                      Remove
                    </button>
                  )}
                </div>

                <p className="mt-2 text-[10px] text-gray-400">
                  JPG, PNG or WEBP. Maximum size 2MB.
                </p>
              </div>

              <input
                id="profileImage"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>
          </div>

          {/* PERSONAL INFORMATION */}
          <div className="mb-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-5 flex items-center gap-2 border-b border-gray-100 pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-[#F0783C]">
                <UserRound size={17} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-gray-900">
                  Personal Information
                </h2>
                <p className="text-[10px] text-gray-500">
                  Your basic personal details
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Full Name" icon={UserRound} required>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) =>
                    updateField("name", e.target.value)
                  }
                  placeholder="Enter your full name"
                  className={inputClass}
                />
              </Field>

              <Field label="Email Address" icon={Mail} required>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) =>
                    updateField("email", e.target.value)
                  }
                  placeholder="Enter email address"
                  className={inputClass}
                />
              </Field>

              <Field label="Mobile Number" icon={Phone}>
                <input
                  type="tel"
                  value={profile.phone}
                  onChange={(e) =>
                    updateField("phone", e.target.value)
                  }
                  placeholder="Enter mobile number"
                  className={inputClass}
                />
              </Field>

              <Field label="Gender" icon={UserRound}>
                <select
                  value={profile.gender}
                  onChange={(e) =>
                    updateField("gender", e.target.value)
                  }
                  className={inputClass}
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">
                    Prefer not to say
                  </option>
                </select>
              </Field>

              <Field label="Date of Birth" icon={CalendarDays}>
                <input
                  type="date"
                  value={profile.dob}
                  onChange={(e) =>
                    updateField("dob", e.target.value)
                  }
                  className={inputClass}
                />
              </Field>
            </div>
          </div>

          {/* BUSINESS INFORMATION */}
          <div className="mb-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-5 flex items-center gap-2 border-b border-gray-100 pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-[#F0783C]">
                <BriefcaseBusiness size={17} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-gray-900">
                  Business Information
                </h2>
                <p className="text-[10px] text-gray-500">
                  Company details for business customers
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Company Name" icon={Building2}>
                <input
                  type="text"
                  value={profile.companyName}
                  onChange={(e) =>
                    updateField("companyName", e.target.value)
                  }
                  placeholder="Enter company name"
                  className={inputClass}
                />
              </Field>

              <Field label="GST Number" icon={ShieldCheck}>
                <input
                  type="text"
                  value={profile.gstNumber}
                  onChange={(e) =>
                    updateField(
                      "gstNumber",
                      e.target.value.toUpperCase()
                    )
                  }
                  placeholder="Enter GST number"
                  maxLength={15}
                  className={inputClass}
                />
              </Field>
            </div>
          </div>

          {/* ADDRESS INFORMATION */}
          <div className="mb-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-5 flex items-center gap-2 border-b border-gray-100 pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-[#F0783C]">
                <MapPin size={17} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-gray-900">
                  Address Information
                </h2>
                <p className="text-[10px] text-gray-500">
                  Your default contact address
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="sm:col-span-2 lg:col-span-3">
                <Field label="Full Address" icon={MapPin}>
                  <textarea
                    rows={3}
                    value={profile.address}
                    onChange={(e) =>
                      updateField("address", e.target.value)
                    }
                    placeholder="House number, street, area, landmark..."
                    className={inputClass}
                  />
                </Field>
              </div>

              <Field label="City">
                <input
                  type="text"
                  value={profile.city}
                  onChange={(e) =>
                    updateField("city", e.target.value)
                  }
                  placeholder="Enter city"
                  className={inputClass}
                />
              </Field>

              <Field label="State">
                <input
                  type="text"
                  value={profile.state}
                  onChange={(e) =>
                    updateField("state", e.target.value)
                  }
                  placeholder="Enter state"
                  className={inputClass}
                />
              </Field>

              <Field label="PIN Code">
                <input
                  type="text"
                  value={profile.pincode}
                  onChange={(e) =>
                    updateField("pincode", e.target.value)
                  }
                  placeholder="Enter PIN code"
                  maxLength={6}
                  className={inputClass}
                />
              </Field>

              <Field label="Country">
                <input
                  type="text"
                  value={profile.country}
                  onChange={(e) =>
                    updateField("country", e.target.value)
                  }
                  placeholder="Enter country"
                  className={inputClass}
                />
              </Field>
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <p className="text-[11px] text-gray-500">
              Your profile changes are saved to this browser.
            </p>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleReset}
                disabled={!hasChanges || saving}
                className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RotateCcw size={14} />
                Reset
              </button>

              <button
                type="submit"
                disabled={saving || !hasChanges}
                className="flex items-center gap-2 rounded-lg bg-[#F0783C] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#e5672c] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Save size={15} />
                {saving ? "Saving..." : "Save Profile"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
