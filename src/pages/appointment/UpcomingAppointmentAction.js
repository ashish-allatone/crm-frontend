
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

const UpcomingAppointmentAction = ({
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

    const buttonRect = buttonRef.current.getBoundingClientRect();
    const menuRect = menuRef.current.getBoundingClientRect();

    const menuWidth = menuRect.width || 205;
    const menuHeight = menuRect.height || 180;
    const padding = 8;
    const gap = 6;

    let left = buttonRect.left;

    if (left + menuWidth > window.innerWidth - padding) {
      left = window.innerWidth - menuWidth - padding;
    }

    left = Math.max(padding, left);

    let top = buttonRect.bottom + gap;

    // Space below button is insufficient, open above
    if (top + menuHeight > window.innerHeight - padding) {
      top = buttonRect.top - menuHeight - gap;
    }

    top = Math.max(padding, top);

    setPosition({ top, left });
  };

  useLayoutEffect(() => {
    if (isOpen) {
      updatePosition();
    }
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
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    const handleScroll = () => {
      updatePosition();
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);

    // Captures scroll from table wrapper as well
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleScroll);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleScroll);
    };
  }, [isOpen]);

  const runAction = (callback) => {
    setIsOpen(false);
    callback();
  };

  return (
    <td className="upcoming-action-cell">
      <button
        ref={buttonRef}
        type="button"
        className="upcoming-action-btn dropdown-toggle"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        Action
      </button>

      {isOpen &&
        createPortal(
          <ul
            ref={menuRef}
            className="dropdown-menu show upcoming-action-portal"
            style={{
              position: "fixed",
              top: `${position.top}px`,
              left: `${position.left}px`,
              zIndex: 99999,
              display: "block",
              minWidth: "205px",
              margin: 0,
            }}
          >
            {hasPermission("Appointment", "EDIT") && (
              <li>
                <button
                  type="button"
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
                    type="button"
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
                    type="button"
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
                    type="button"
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

export default UpcomingAppointmentAction;
