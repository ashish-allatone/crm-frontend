
import React, {
  useState,
  useRef,
  useLayoutEffect,
  useEffect,
} from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { hasPermission } from "../permissionUtil";
import {
  FaCheckCircle,
  FaTimesCircle,
  FaCalendarAlt,
  FaEdit,
} from "react-icons/fa";

const TodayAppointmentAction = ({
  appointment,
  onDone,
  onNotDone,
  onReschedule,
}) => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  const buttonRef = useRef(null);
  const menuRef = useRef(null);

  const a = appointment;

  const updatePosition = () => {
    if (!buttonRef.current || !menuRef.current) return;

    const button = buttonRef.current.getBoundingClientRect();
    const menu = menuRef.current.getBoundingClientRect();

    const menuWidth = menu.width || 220;
    const menuHeight = menu.height || 180;
    const padding = 8;
    const gap = 6;

    let left = button.left;

    if (left + menuWidth > window.innerWidth - padding) {
      left = window.innerWidth - menuWidth - padding;
    }

    left = Math.max(padding, left);

    let top = button.bottom + gap;

    if (top + menuHeight > window.innerHeight - padding) {
      top = button.top - menuHeight - gap;
    }

    top = Math.max(padding, top);

    setPosition({ top, left });
  };

  useLayoutEffect(() => {
    if (isOpen) updatePosition();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event) => {
      if (
        buttonRef.current?.contains(event.target) ||
        menuRef.current?.contains(event.target)
      ) {
        return;
      }

      setIsOpen(false);
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [isOpen]);

  const runAction = (callback) => {
    setIsOpen(false);
    callback();
  };

  return (
    <td className="today-appointment-action-cell">
      <button
        ref={buttonRef}
        type="button"
        className="btn dropdown-toggle today-appointment-action-btn"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        Action
      </button>

      {isOpen &&
        createPortal(
          <ul
            ref={menuRef}
            className="dropdown-menu show today-appointment-dropdown"
            style={{
              position: "fixed",
              top: `${position.top}px`,
              left: `${position.left}px`,
              zIndex: 99999,
              display: "block",
              minWidth: "220px",
              margin: 0,
            }}
          >
            {hasPermission("Appointment", "EDIT") && (
              <li>
                <button
                  className="dropdown-item"
                  onClick={() =>
                    runAction(() =>
                      navigate(`/edit-appointment/${a.appointmentId}`)
                    )
                  }
                >
                  <FaEdit className="me-2" />
                  Edit Appointment
                </button>
              </li>
            )}

            {hasPermission("Appointment", "EDIT") &&
              a.appointmentOutcome !== "DONE" && (
                <li>
                  <button
                    className="dropdown-item text-success"
                    onClick={() =>
                      runAction(() => onDone(a.appointmentId))
                    }
                  >
                    <FaCheckCircle className="me-2" />
                    Appointment Done
                  </button>
                </li>
              )}

            {hasPermission("Appointment", "EDIT") &&
              a.appointmentOutcome !== "NOT_DONE" && (
                <li>
                  <button
                    className="dropdown-item text-danger"
                    onClick={() =>
                      runAction(() => onNotDone(a.appointmentId))
                    }
                  >
                    <FaTimesCircle className="me-2" />
                    Appointment Not Done
                  </button>
                </li>
              )}

            {hasPermission("Appointment", "EDIT") &&
              a.appointmentOutcome === "NOT_DONE" && (
                <li>
                  <button
                    className="dropdown-item text-primary"
                    onClick={() =>
                      runAction(() => onReschedule(a.appointmentId))
                    }
                  >
                    <FaCalendarAlt className="me-2" />
                    Reschedule Appointment
                  </button>
                </li>
              )}
          </ul>,
          document.body
        )}
    </td>
  );
};

export default TodayAppointmentAction;
