import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Calendar,
  Users,
  Clock,
  Zap,
  Shield,
  BarChart3,
  ArrowRight,
  CheckCircle2,
  Star,
  ChevronRight
} from "lucide-react";

const features = [
  {
    icon: Zap,
    title: "Auto-Generate Schedules",
    desc: "One click to create optimized rosters based on availability, roles, and hours."
  },
  {
    icon: Users,
    title: "Employee Management",
    desc: "Track roles, skills, availability, and preferred shifts for your entire team."
  },
  {
    icon: Clock,
    title: "Shift Coverage",
    desc: "Instantly detect unfilled shifts and staffing shortages before they become problems."
  },
  {
    icon: BarChart3,
    title: "Analytics & Reports",
    desc: "Visualize staff utilization, shift distribution, and workforce trends."
  },
  {
    icon: Shield,
    title: "Smart Constraints",
    desc: "Respect max hours, skill levels, and preferences automatically."
  },
  {
    icon: Calendar,
    title: "Export & Share",
    desc: "Download schedules as CSV and share with your team instantly."
  }
];

const testimonials = [
  {
    name: "Sarah M.",
    role: "Restaurant Manager",
    text: "Cut our scheduling time from 4 hours to 10 minutes. Game changer.",
    stars: 5
  },
  {
    name: "James K.",
    role: "Retail Store Owner",
    text: "Finally a tool that actually understands shift-based businesses.",
    stars: 5
  },
  {
    name: "Priya R.",
    role: "Cafe Owner",
    text: "The auto-generation is incredibly smart. My staff love the consistency.",
    stars: 5
  }
];

function Landing() {
  return (
    <div style={{ background: "#f8fafc", minHeight: "100vh" }}>
      <nav className="navbar navbar-expand-lg bg-white shadow-sm fixed-top">
        <div className="container">
          <Link className="navbar-brand fw-bold d-flex align-items-center gap-2" to="/">
            <span className="bg-primary text-white rounded-3 p-2 d-flex align-items-center">
              <Calendar size={20} />
            </span>
            ShiftSmart
          </Link>

          <div className="d-flex gap-2">
            <Link to="/login" className="btn btn-outline-primary">
              Login
            </Link>
            <Link to="/register" className="btn btn-primary">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      <section className="py-5" style={{ paddingTop: "130px" }}>
        <div className="container text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="badge bg-primary-subtle text-primary px-3 py-2 mb-4">
              <Zap size={16} /> Smart Workforce Scheduling
            </div>

            <h1 className="display-3 fw-bold">
              Smart Staff Scheduling
              <span className="text-primary d-block">Made Easy</span>
            </h1>

            <p className="lead text-muted mt-4 mx-auto" style={{ maxWidth: "720px" }}>
              Automatically generate staff rosters, manage employee availability,
              and optimize workforce scheduling with one click.
            </p>

            <div className="mt-4 d-flex justify-content-center gap-3 flex-wrap">
              <Link to="/register" className="btn btn-primary btn-lg">
                Get Started Free <ArrowRight size={20} />
              </Link>

              <Link to="/login" className="btn btn-outline-primary btn-lg">
                Login
              </Link>
            </div>

            <div className="mt-4 d-flex justify-content-center gap-4 flex-wrap text-muted">
              {["No credit card required", "Free forever plan", "Setup in 2 minutes"].map((item) => (
                <span key={item}>
                  <CheckCircle2 size={16} className="text-primary me-1" />
                  {item}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-5 bg-white">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="fw-bold">Everything you need to manage shifts</h2>
            <p className="text-muted">
              Powerful features designed for restaurants, cafes, retail, and offices.
            </p>
          </div>

          <div className="row g-4">
            {features.map((feature, index) => (
              <div className="col-md-6 col-lg-4" key={feature.title}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="card h-100 border-0 shadow-sm"
                >
                  <div className="card-body p-4">
                    <div
                      className="rounded-3 bg-primary-subtle text-primary d-flex align-items-center justify-content-center mb-3"
                      style={{ width: "50px", height: "50px" }}
                    >
                      <feature.icon size={26} />
                    </div>

                    <h5 className="fw-bold">{feature.title}</h5>
                    <p className="text-muted">{feature.desc}</p>
                  </div>
                </motion.div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-5">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="fw-bold">How it works</h2>
            <p className="text-muted">Three simple steps to automated scheduling</p>
          </div>

          <div className="row g-4 text-center">
            {[
              {
                step: "01",
                title: "Add Your Team",
                desc: "Input employee details, roles, availability, and preferred shifts."
              },
              {
                step: "02",
                title: "Set Requirements",
                desc: "Define how many staff you need per shift, per day, per role."
              },
              {
                step: "03",
                title: "Generate & Export",
                desc: "Click generate to create optimized schedules and export them."
              }
            ].map((item) => (
              <div className="col-md-4" key={item.step}>
                <div
                  className="mx-auto bg-primary text-white rounded-4 d-flex align-items-center justify-content-center fs-3 fw-bold mb-3"
                  style={{ width: "70px", height: "70px" }}
                >
                  {item.step}
                </div>
                <h5 className="fw-bold">{item.title}</h5>
                <p className="text-muted">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-5 bg-white">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="fw-bold">Loved by managers everywhere</h2>
          </div>

          <div className="row g-4">
            {testimonials.map((item) => (
              <div className="col-md-4" key={item.name}>
                <div className="card h-100 border-0 shadow-sm">
                  <div className="card-body p-4">
                    <div className="mb-3">
                      {Array(item.stars)
                        .fill(0)
                        .map((_, index) => (
                          <Star
                            key={index}
                            size={18}
                            className="text-warning"
                            fill="currentColor"
                          />
                        ))}
                    </div>

                    <p className="fst-italic">"{item.text}"</p>
                    <h6 className="fw-bold mb-0">{item.name}</h6>
                    <small className="text-muted">{item.role}</small>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-5">
        <div className="container">
          <div className="bg-primary text-white text-center rounded-5 p-5">
            <h2 className="fw-bold">Ready to simplify scheduling?</h2>
            <p className="text-white-50">
              Save hours every week with smart staff scheduling.
            </p>

            <Link to="/register" className="btn btn-light btn-lg">
              Get Started Free <ChevronRight size={20} />
            </Link>
          </div>
        </div>
      </section>

      <footer className="py-4 bg-white border-top">
        <div className="container d-flex justify-content-between align-items-center flex-wrap">
          <div className="fw-bold d-flex align-items-center gap-2">
            <Calendar size={20} className="text-primary" />
            ShiftSmart
          </div>
          <small className="text-muted">
            © 2026 ShiftSmart. All rights reserved.
          </small>
        </div>
      </footer>
    </div>
  );
}

export default Landing;