import { useMemo, useState } from "react"
import { clinics, doctors } from "../data/mock"
import { useAppointments } from "../context/AppointmentContext"
import { useNavigate } from "react-router-dom"

const clinicById = Object.fromEntries(clinics.map((c) => [c.id, c]))
const doctorById = Object.fromEntries(doctors.map((d) => [d.id, d]))

export default function Dashboard() {
  const { appointments, deleteAppointment } = useAppointments()
  const [deleting, setDeleting] = useState(null)
  const [error, setError] = useState("")
  const navigate = useNavigate()

  const onEdit = (id) => {
    navigate(`/appointment?editId=${id}`)
  }

  const onDelete = async (id) => {
    if (!confirm("Delete this appointment?")) return
    setError("")
    setDeleting(id)
    try {
      const res = await deleteAppointment(id)
      if (!res?.success) setError(res?.message || "Failed to delete appointment")
    } catch (err) {
      setError(err?.message || "Failed to delete appointment")
    } finally {
      setDeleting(null)
    }
  }

  return (
    <section className="mx-auto max-w-4xl">
      <h2 className="mb-6 text-2xl font-semibold">Dashboard — Appointments</h2>
      <div className="mb-4">
        <button className="btn" onClick={() => navigate("/appointment")}>New Appointment</button>
      </div>

      {appointments.length === 0 ? (
        <p className="text-foreground/70">No appointments yet.</p>
      ) : (
        <ul className="grid gap-4">
          {appointments
            .slice()
            .reverse()
            .map((a) => {
              const clinic = clinicById[a.clinicId]
              const doctor = doctorById[a.doctorId]
              const dt = new Date(a.slot)
              return (
                <li key={a.id} className="card p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">
                        {doctor?.name} • {doctor?.specialization}
                      </p>
                      <p className="text-sm text-foreground/70">{clinic?.name} — {clinic?.location}</p>
                      <p className="mt-2 text-sm text-foreground/60">Booked by {a.patientName}</p>
                    </div>

                    <div className="text-right flex flex-col items-end gap-2">
                      <p className="font-medium">
                        {dt.toLocaleDateString()} {dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                      <p className="text-sm text-foreground/70">{a.reason}</p>
                      <div className="mt-2 flex gap-2">
                        <button className="btn-outline text-sm" onClick={() => onEdit(a.id)}>Edit</button>
                        <button className="btn-danger text-sm" onClick={() => onDelete(a.id)} disabled={deleting === a.id}>
                          {deleting === a.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
        </ul>
      )}
    </section>
  )
}
