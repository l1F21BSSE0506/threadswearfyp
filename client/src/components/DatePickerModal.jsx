import Modal from './Modal.jsx'

export default function DatePickerModal({ open, date, setDate, slot, setSlot, note, setNote, onConfirm, onClose }) {
  return (
    <Modal
      open={open}
      title="Select a custom delivery date"
      onClose={onClose}
      actions={(
        <>
          <button className="px-3 py-1 border rounded" onClick={onClose}>Cancel</button>
          <button className="px-3 py-1 bg-green-600 text-white rounded" onClick={onConfirm}>Confirm</button>
        </>
      )}
    >
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <label className="text-sm w-28">Delivery Date</label>
          <input
            type="date"
            className="border rounded px-3 py-2 flex-1"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm w-28">Time Slot</label>
          <select className="border rounded px-3 py-2 flex-1" value={slot} onChange={(e) => setSlot(e.target.value)}>
            <option value="">No preference</option>
            <option value="morning">Morning (9am–12pm)</option>
            <option value="afternoon">Afternoon (12pm–5pm)</option>
            <option value="evening">Evening (5pm–9pm)</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm w-28">Note</label>
          <input
            type="text"
            placeholder="Optional instructions (gate code, contact, etc.)"
            className="border rounded px-3 py-2 flex-1"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
      </div>
    </Modal>
  )
}