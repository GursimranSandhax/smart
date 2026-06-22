import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Utensils, Coffee, ShoppingBag, Building2, Hotel, Wrench,
  ArrowRight, ArrowLeft, CheckCircle2, Plus, Sparkles
} from "lucide-react";
import api from "../services/api";

const BUSINESS_TYPES = [
  { id: "fast_food", label: "Fast Food Restaurant", icon: Utensils },
  { id: "cafe", label: "Cafe", icon: Coffee },
  { id: "retail", label: "Retail Store", icon: ShoppingBag },
  { id: "office", label: "Office Management", icon: Building2 },
  { id: "hospitality", label: "Hospitality", icon: Hotel },
  { id: "custom", label: "Custom Business", icon: Wrench }
];

const TEMPLATES = {
  fast_food: {
    roles: ["Kitchen Staff", "Crew Member", "Manager"],
    requirements: [
      { shift: "Morning", roles: { "Kitchen Staff": 2, "Crew Member": 2, Manager: 1 } },
      { shift: "Afternoon", roles: { "Kitchen Staff": 2, "Crew Member": 3, Manager: 1 } },
      { shift: "Evening", roles: { "Kitchen Staff": 1, "Crew Member": 2, Manager: 1 } }
    ]
  },
  cafe: {
    roles: ["Barista", "Server", "Kitchen Staff", "Manager"],
    requirements: [
      { shift: "Morning", roles: { Barista: 2, Server: 1, "Kitchen Staff": 1, Manager: 1 } },
      { shift: "Afternoon", roles: { Barista: 1, Server: 2, "Kitchen Staff": 1, Manager: 1 } },
      { shift: "Evening", roles: { Barista: 1, Server: 1, "Kitchen Staff": 0, Manager: 1 } }
    ]
  },
  retail: {
    roles: ["Sales Associate", "Cashier", "Stock Clerk", "Floor Manager"],
    requirements: [
      { shift: "Morning", roles: { "Sales Associate": 2, Cashier: 1, "Stock Clerk": 1, "Floor Manager": 1 } },
      { shift: "Afternoon", roles: { "Sales Associate": 3, Cashier: 2, "Stock Clerk": 1, "Floor Manager": 1 } },
      { shift: "Evening", roles: { "Sales Associate": 1, Cashier: 1, "Stock Clerk": 0, "Floor Manager": 1 } }
    ]
  },
  office: {
    roles: ["Receptionist", "Admin Staff", "IT Support", "Office Manager"],
    requirements: [
      { shift: "Morning", roles: { Receptionist: 1, "Admin Staff": 2, "IT Support": 1, "Office Manager": 1 } },
      { shift: "Afternoon", roles: { Receptionist: 1, "Admin Staff": 2, "IT Support": 1, "Office Manager": 1 } },
      { shift: "Evening", roles: { Receptionist: 0, "Admin Staff": 0, "IT Support": 0, "Office Manager": 0 } }
    ]
  },
  hospitality: {
    roles: ["Front Desk", "Housekeeping", "Concierge", "Duty Manager"],
    requirements: [
      { shift: "Morning", roles: { "Front Desk": 2, Housekeeping: 3, Concierge: 1, "Duty Manager": 1 } },
      { shift: "Afternoon", roles: { "Front Desk": 2, Housekeeping: 2, Concierge: 1, "Duty Manager": 1 } },
      { shift: "Evening", roles: { "Front Desk": 1, Housekeeping: 1, Concierge: 0, "Duty Manager": 1 } }
    ]
  },
  custom: {
    roles: ["Staff Member", "Team Lead", "Manager"],
    requirements: [
      { shift: "Morning", roles: { "Staff Member": 2, "Team Lead": 1, Manager: 1 } },
      { shift: "Afternoon", roles: { "Staff Member": 2, "Team Lead": 1, Manager: 1 } },
      { shift: "Evening", roles: { "Staff Member": 1, "Team Lead": 1, Manager: 1 } }
    ]
  }
};

function Setup() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [selectedType, setSelectedType] = useState("");
  const [template, setTemplate] = useState(null);
  const [customRoles, setCustomRoles] = useState([]);
  const [newRole, setNewRole] = useState("");
  const [saving, setSaving] = useState(false);

  const selectType = (typeId) => {
    const selectedTemplate = JSON.parse(JSON.stringify(TEMPLATES[typeId]));
    setSelectedType(typeId);
    setTemplate(selectedTemplate);
    setCustomRoles(selectedTemplate.roles);
  };

  const addRole = () => {
    if (!newRole.trim()) return;

    const role = newRole.trim();

    if (customRoles.includes(role)) return;

    setCustomRoles([...customRoles, role]);

    setTemplate((prev) => ({
      ...prev,
      roles: [...prev.roles, role],
      requirements: prev.requirements.map((req) => ({
        ...req,
        roles: {
          ...req.roles,
          [role]: 0
        }
      }))
    }));

    setNewRole("");
  };

  const changeCount = (shiftIndex, role, value) => {
    setTemplate((prev) => {
      const updated = JSON.parse(JSON.stringify(prev));
      updated.requirements[shiftIndex].roles[role] = Math.max(
        0,
        Number(value || 0)
      );
      return updated;
    });
  };

  const completeSetup = async () => {
    setSaving(true);

    const days = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday"
    ];

    try {
      for (const day of days) {
        for (const req of template.requirements) {
          for (const [role, count] of Object.entries(req.roles)) {
            if (count > 0) {
              await api.post("/requirements", {
                day,
                shift: req.shift,
                role,
                requiredStaff: Number(count),
                shiftHours: 8
              });
            }
          }
        }
      }

      navigate("/dashboard");
    } catch (error) {
      console.log(error);
      alert("Setup failed. Please check backend connection.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center p-4" style={{ background: "#f8fafc" }}>
      <div className="container" style={{ maxWidth: "900px" }}>
        <div className="d-flex justify-content-center align-items-center gap-3 mb-4">
          {[1, 2, 3].map((item) => (
            <div key={item} className="d-flex align-items-center gap-2">
              <div
                className={`rounded-circle d-flex align-items-center justify-content-center fw-bold ${
                  step >= item ? "bg-primary text-white" : "bg-light text-muted"
                }`}
                style={{ width: "42px", height: "42px" }}
              >
                {step > item ? <CheckCircle2 size={20} /> : item}
              </div>
              {item < 3 && <div style={{ width: "60px", height: "4px" }} className={step > item ? "bg-primary" : "bg-light"} />}
            </div>
          ))}
        </div>

        {step === 1 && (
          <>
            <div className="text-center mb-4">
              <h1 className="fw-bold">Choose Your Business Type</h1>
              <p className="text-muted">We will customize staffing templates for you.</p>
            </div>

            <div className="row g-3">
              {BUSINESS_TYPES.map((type) => (
                <div className="col-md-4" key={type.id}>
                  <div
                    onClick={() => selectType(type.id)}
                    className={`card h-100 shadow-sm border-2 ${
                      selectedType === type.id ? "border-primary" : "border-0"
                    }`}
                    style={{ cursor: "pointer", borderRadius: "18px" }}
                  >
                    <div className="card-body text-center p-4">
                      <div className="bg-primary-subtle text-primary rounded-4 d-inline-flex align-items-center justify-content-center mb-3" style={{ width: "60px", height: "60px" }}>
                        <type.icon size={30} />
                      </div>
                      <h6 className="fw-bold">{type.label}</h6>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="d-flex justify-content-end mt-4">
              <button className="btn btn-primary btn-lg" disabled={!selectedType} onClick={() => setStep(2)}>
                Continue <ArrowRight size={18} />
              </button>
            </div>
          </>
        )}

        {step === 2 && template && (
          <>
            <div className="text-center mb-4">
              <h1 className="fw-bold">Customize Staffing Template</h1>
              <p className="text-muted">Adjust roles and shift requirements.</p>
            </div>

            <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: "18px" }}>
              <div className="card-body p-4">
                <h5 className="fw-bold">Roles</h5>

                <div className="d-flex flex-wrap gap-2 mb-3">
                  {customRoles.map((role) => (
                    <span className="badge bg-primary-subtle text-primary px-3 py-2" key={role}>
                      {role}
                    </span>
                  ))}
                </div>

                <div className="input-group">
                  <input
                    className="form-control"
                    placeholder="Add custom role"
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                  />
                  <button className="btn btn-outline-primary" onClick={addRole}>
                    <Plus size={18} />
                  </button>
                </div>
              </div>
            </div>

            <div className="card border-0 shadow-sm" style={{ borderRadius: "18px" }}>
              <div className="card-body p-4">
                <h5 className="fw-bold">Shift Requirements Per Day</h5>

                {template.requirements.map((req, shiftIndex) => (
                  <div key={req.shift} className="mb-4">
                    <h6 className="fw-bold text-primary">{req.shift} Shift</h6>

                    <div className="row g-3">
                      {Object.entries(req.roles).map(([role, count]) => (
                        <div className="col-md-4" key={role}>
                          <label className="form-label small text-muted">{role}</label>
                          <input
                            type="number"
                            min="0"
                            className="form-control"
                            value={count}
                            onChange={(e) =>
                              changeCount(shiftIndex, role, e.target.value)
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="d-flex justify-content-between mt-4">
              <button className="btn btn-outline-primary btn-lg" onClick={() => setStep(1)}>
                <ArrowLeft size={18} /> Back
              </button>

              <button className="btn btn-primary btn-lg" onClick={() => setStep(3)}>
                Continue <ArrowRight size={18} />
              </button>
            </div>
          </>
        )}

        {step === 3 && template && (
          <>
            <div className="text-center mb-4">
              <Sparkles size={48} className="text-primary mb-3" />
              <h1 className="fw-bold">Ready to Go!</h1>
              <p className="text-muted">
                Your staffing template will be applied to all 7 days.
              </p>
            </div>

            <div className="card border-0 shadow-sm" style={{ borderRadius: "18px" }}>
              <div className="card-body p-4">
                <h5 className="fw-bold">Selected Business</h5>
                <p className="text-capitalize">{selectedType.replace("_", " ")}</p>

                <h5 className="fw-bold mt-4">Roles</h5>
                <div className="d-flex flex-wrap gap-2 mb-4">
                  {template.roles.map((role) => (
                    <span className="badge bg-primary-subtle text-primary px-3 py-2" key={role}>
                      {role}
                    </span>
                  ))}
                </div>

                <h5 className="fw-bold">Requirements</h5>
                {template.requirements.map((req) => (
                  <div className="bg-light rounded-4 p-3 mb-3" key={req.shift}>
                    <h6>{req.shift} Shift</h6>
                    <div className="d-flex flex-wrap gap-3">
                      {Object.entries(req.roles)
                        .filter(([, count]) => count > 0)
                        .map(([role, count]) => (
                          <span className="text-muted" key={role}>
                            {count}x {role}
                          </span>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="d-flex justify-content-between mt-4">
              <button className="btn btn-outline-primary btn-lg" onClick={() => setStep(2)}>
                <ArrowLeft size={18} /> Back
              </button>

              <button className="btn btn-success btn-lg" onClick={completeSetup} disabled={saving}>
                {saving ? "Saving..." : "Complete Setup"} <CheckCircle2 size={18} />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Setup;