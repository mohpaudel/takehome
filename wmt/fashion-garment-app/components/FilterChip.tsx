interface Props {
  label: string
  active: boolean
  onClick: () => void
}

export default function FilterChip({ label, active, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1 rounded-full text-sm ${
        active ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
      }`}
    >
      {label}
    </button>
  )
}