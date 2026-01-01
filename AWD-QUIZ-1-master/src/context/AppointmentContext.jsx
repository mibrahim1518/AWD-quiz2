"use client"

import { createContext, useContext, useEffect, useMemo, useState } from "react"
import { useAuth } from "./AuthContext"

const AppointmentContext = createContext(null)

const STORAGE_KEY = "clinicconnect.appointments.v0"
const API_URL = import.meta.env.VITE_API_URL || null

function mapServer(appt) {
  return {
    id: appt._id || appt.id,
    patientName: appt.patientName,
    doctorId: appt.doctorId,
    clinicId: appt.clinicId,
    slot: appt.slot,
    reason: appt.reason,
    createdAt: appt.createdAt,
  }
}

export function AppointmentProvider({ children }) {
  const [appointments, setAppointments] = useState([])
  const { getToken } = useAuth()

  useEffect(() => {
    if (API_URL) {
      const token = getToken()
      if (!token) return
      fetch(`${API_URL}/appointments`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((r) => r.json())
        .then((data) => {
          if (Array.isArray(data)) setAppointments(data.map(mapServer))
        })
        .catch(() => {})
      return
    }

    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) setAppointments(JSON.parse(raw))
    } catch {}
  }, [])

  useEffect(() => {
    if (API_URL) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments))
    } catch {}
  }, [appointments])

  const addAppointment = async (appt) => {
    if (API_URL) {
      const token = getToken()
      const res = await fetch(`${API_URL}/appointments`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(appt),
      })
      const data = await res.json()
      if (res.ok) {
        setAppointments((prev) => [...prev, mapServer(data)])
        return { success: true }
      }
      return { success: false, message: data.message }
    }

    const newAppt = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...appt }
    setAppointments((prev) => [...prev, newAppt])
    return { success: true }
  }

  const updateAppointment = async (id, updates) => {
    if (API_URL) {
      const token = getToken()
      const res = await fetch(`${API_URL}/appointments/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(updates),
      })
      const data = await res.json()
      if (res.ok) {
        setAppointments((prev) => prev.map((a) => (a.id === id ? mapServer(data) : a)))
        return { success: true }
      }
      return { success: false, message: data.message }
    }

    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, ...updates } : a)))
    return { success: true }
  }

  const deleteAppointment = async (id) => {
    if (API_URL) {
      const token = getToken()
      const res = await fetch(`${API_URL}/appointments/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        setAppointments((prev) => prev.filter((a) => a.id !== id))
        return { success: true }
      }
      const data = await res.json().catch(() => ({}))
      return { success: false, message: data.message }
    }

    setAppointments((prev) => prev.filter((a) => a.id !== id))
    return { success: true }
  }

  const value = useMemo(
    () => ({ appointments, addAppointment, updateAppointment, deleteAppointment }),
    [appointments],
  )

  return <AppointmentContext.Provider value={value}>{children}</AppointmentContext.Provider>
}

export function useAppointments() {
  const ctx = useContext(AppointmentContext)
  if (!ctx) throw new Error("useAppointments must be used within AppointmentProvider")
  return ctx
}
