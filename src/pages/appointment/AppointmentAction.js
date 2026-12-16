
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
  FaEdit,
  FaCheckCircle,
  FaTimesCircle,
  FaCalendarAlt,
  FaTrash,
} from "react-icons/fa";

const AppointmentAction = ({
  appointment,
  onDone,
  onNotDone,
  onReschedule,
  onDelete,
}) => {
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({
    top: 0,
    left: 0,
  });

  const buttonRef = useRef(null);
  const menuRef = useRef(null);

  const a = appointment;

  const updateMenuPosition = () => {
    if (!buttonRef.current || !menuRef.current) return;

    const buttonRect = buttonRef.current.getBoundingClientRect();
    const menuRect = menuRef.current.getBoundingClientRect();

    const menuWidth = menuRect.width || 205;
    const menuHeight = menuRect.height || 180;
    const gap = 6;
    const padding = 8;

    // Horizontal position: keep menu inside viewport
    let left = buttonRect.left;

    if (left + menuWidth > window.innerWidth - padding) {
      left = window.innerWidth - menuWidth - padding;
    }

    left = Math.max(padding, left);

    // Vertical position: open below, or above if space is insufficient
    let top = buttonRect.bottom + gap;

    if (top + menuHeight > window.innerHeight - padding) {
      top = buttonRect.top - menuHeight - gap;
    }

    top = Math.max(padding, top);

    setMenuPosition({ top, left });
  };

  useLayoutEffect(() => {
    if (!isOpen) return;

    updateMenuPosition();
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

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    // Capture scroll events from the table's scroll container too
    const handleScroll = () => {
      updateMenuPosition();
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleScroll);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleScroll);
    };
  }, [isOpen]);

  const closeMenu = () => {
    setIsOpen(false);
  };

  const runAction = (callback) => {
    closeMenu();
    callback();
  };

  return (
    <td className="all-appointment-action-cell">
      <button
        ref={buttonRef}
        className="btn dropdown-toggle all-appointment-action-btn"
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        Action
      </button>

      {isOpen &&
        createPortal(
          <ul
            ref={menuRef}
            className="dropdown-menu show all-appointment-dropdown appointment-action-portal"
            style={{
              position: "fixed",
              top: `${menuPosition.top}px`,
              left: `${menuPosition.left}px`,
              zIndex: 99999,
              display: "block",
              minWidth: "205px",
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
        className="dropdown-item text-warning"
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

{hasPermission("Appointment", "EDIT") && (
  <li>
    <button
      className="dropdown-item text-danger"
      onClick={() =>
        runAction(() => onDelete(a.appointmentId))
      }
    >
      <FaTrash className="me-2" />
      Delete Appointment
    </button>
  </li>
)}
          </ul>,
          document.body
        )}
    </td>
  );
};

export default AppointmentAction;
