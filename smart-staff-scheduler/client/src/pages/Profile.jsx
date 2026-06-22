import React, { useEffect, useState } from "react";
import {
  User,
  Building2,
  Mail,
  Shield,
  Save,
  CheckCircle2
} from "lucide-react";

function Profile() {
  const [user, setUser] = useState(null);
  const [businessName, setBusinessName] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedBusiness = localStorage.getItem("businessName");

    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    if (storedBusiness) {
      setBusinessName(storedBusiness);
    }
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem("businessName", businessName);
    setSaved(true);

    setTimeout(() => {
      setSaved(false);
    }, 2000);
  };

  return (
    <div className="container mt-4" style={{ maxWidth: "760px" }}>
      <div className="mb-4">
        <h1 className="fw-bold">Profile</h1>
        <p className="text-muted">Manage your account settings</p>
      </div>

      <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: "18px" }}>
        <div className="card-body p-4">
          <div className="d-flex align-items-center gap-3 mb-4">
            <div
              className="bg-primary-subtle text-primary rounded-4 d-flex align-items-center justify-content-center"
              style={{ width: "70px", height: "70px" }}
            >
              <User size={34} />
            </div>

            <div>
              <h4 className="fw-bold mb-1">{user?.name || "User"}</h4>
              <p className="text-muted mb-0">{user?.email || "No email available"}</p>
            </div>
          </div>

          <div className="row g-3 bg-light rounded-4 p-3">
            <div className="col-md-4">
              <div className="d-flex align-items-center gap-2">
                <Mail size={18} className="text-muted" />
                <div>
                  <small className="text-muted">Email</small>
                  <p className="fw-semibold mb-0">{user?.email || "Not available"}</p>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="d-flex align-items-center gap-2">
                <Shield size={18} className="text-muted" />
                <div>
                  <small className="text-muted">Role</small>
                  <p className="fw-semibold mb-0">Manager</p>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="d-flex align-items-center gap-2">
                <Building2 size={18} className="text-muted" />
                <div>
                  <small className="text-muted">Business</small>
                  <p className="fw-semibold mb-0">
                    {businessName || "Not set"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm" style={{ borderRadius: "18px" }}>
        <div className="card-header bg-white border-0 pt-4 px-4">
          <h5 className="fw-bold">Business Information</h5>
        </div>

        <div className="card-body p-4">
          <form onSubmit={handleSave}>
            <div className="mb-3">
              <label className="form-label">Business Name</label>
              <input
                className="form-control"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Your business name"
              />
            </div>

            <button className="btn btn-primary" type="submit">
              {saved ? (
                <>
                  <CheckCircle2 size={18} className="me-2" />
                  Saved
                </>
              ) : (
                <>
                  <Save size={18} className="me-2" />
                  Save Changes
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Profile;